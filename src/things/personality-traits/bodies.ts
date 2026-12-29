// What each resident near the player can notice, and whether their body is
// free for a gesture. The schedule asks only about people whose turn it is.
import type {Resident} from '../../crowd.ts'
import {random} from '../../geo.ts'
import type {Person} from '../../people.ts'
import {serviceNotice} from '../../shifts.ts'
import {owns} from '../character-animation/layers.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {links} from '../game-clock/live.ts'
import {cabins} from '../perception/cabins.ts'
import {liveScene} from '../perception/scene.ts'
import {worlds} from '../resident-model/bodies.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {forests} from '../surface-weather-layer/render.ts'
import {catalogue,type Trait} from './index.ts'
import {schedule,type Start,type Trigger} from './schedule.ts'
import {draw,motions,slim,type Motion} from './tells.ts'

const sitting=new Set(['seated','study','dining']),atTable=new Set(['study','dining'])
const byId=new Map(catalogue.map(t=>[t.id,t]))
const chest=1.2
const firstDraw=(id:string,n:number)=>random(seed(JSON.stringify(['personality-traits',1,id,'tell',n])))()
type Near={x:number,y:number,z:number}

export function bodies(ctx:Context,r:Residents,traits:(id:string)=>readonly string[]){
  const {people:crowd,player,plan,physics,city}=ctx,env=ctx.get<EnvironmentState>('environment-state')
  const names=new WeakMap<Resident,string>(),selected=new Map<string,Resident>()
  const bumps=new Map<string,{near:boolean,time:number}>()
  const holds=new Map<string,{motion:Motion,seconds:number}>(),log:Start[]=[]
  let last=NaN,from={x:NaN,z:NaN},instant=NaN,total=0,list:Resident[]|undefined,order:string[]=[]
  function name(s:Resident){
    let id=names.get(s)
    if(id===undefined){
      id=r.resolve('city',s.id)
      if(id!==undefined)names.set(s,id)
    }
    return id
  }
  const desk=(s:Resident)=>s.terrace!==undefined
  const seated=(s:Resident)=>desk(s)||!!s.seat||sitting.has(s.action)
  const situation=(s:Resident)=>({seated:seated(s),table:desk(s)||atTable.has(s.action)})
  const indoors=(s:Resident)=>!!s.seat||s.id>=200000&&s.id<800000||!!plan.at(s.x,s.z)
  /** Somebody or something else moves this body now. */
  function busy(s:Resident){
    const {id}=s,now=player.elapsed,guide=crowd.guidance.get(id),greeting=crowd.greeting
    return crowd.encounters.active.has(id)||!!crowd.encounters.unavailable?.(id)||!!s.evacuating||!!s.actor?.person.body?.controlled||
      crowd.hold===id||(crowd.flee.get(id)??0)>now||!!guide?.inLift||!!guide?.gesture||
      greeting?.id===id&&now-greeting.time<1.72||desk(s)&&(s.action==='reading'||s.action==='typing')
  }
  /** Another owner has an arm this gesture needs, such as a bag, a lead or a door. */
  const taken=(s:Resident,motion:Motion)=>motions[motion].arms.some(side=>owns(s.actor?.person.body,'Arm'+side))
  const others=(s:Resident,range:number)=>{
    let n=0
    for(const o of selected.values())if(o!==s&&apart(s,o)<range)n++
    for(const a of links.get(city)?.homes.actors??[])if(a.group.visible&&apart(s,a.group.position)<range)n++
    return n
  }
  /** Horizontal metres between two people or things on the same level. */
  const apart=(s:Near,o:Near)=>Math.abs(o.y-s.y)<2?Math.hypot(o.x-s.x,o.z-s.z):Infinity
  /** Nothing solid stands between them. `reach` metres before the target are its own. */
  function clear(s:Near,o:Near,reach=0,own=''){
    const dx=o.x-s.x,dz=o.z-s.z,d=Math.hypot(dx,dz),f=d>reach?1-reach/d:0
    if(!f)return true
    const a={x:s.x,y:s.y+chest,z:s.z},b={x:s.x+dx*f,y:s.y+(o.y-s.y)*f+chest,z:s.z+dz*f}
    // A lamp post or a stem hides nothing. Glass and an open door are not in the way.
    return liveScene(ctx,ctx.clock.current(),cabins).hits(a,b).every(h=>
      h.kind==='clear'||h.kind==='open'||h.kind==='post'||!!own&&h.id.startsWith(own))
  }
  const within=(s:Resident,range:number,things:Iterable<Near>,reach=0)=>{
    for(const o of things)if(apart(s,o)<=range&&clear(s,o,reach))return true
    return false
  }
  const ground=(s:Resident,x:number,z:number)=>({x,z,y:indoors(s)?s.y:plan.floor(x,z)})
  function* dogs(s:Resident){
    const own=crowd.encounters.companion?.(s.id),bodies=physics.bodies?.states('animals')
    if(bodies){
      for(const b of bodies)if(b.owner==='animals'&&b.id!==own){
        const [x,y,z]=b.position
        yield {x,y:y-.4,z}
      }
    }else for(const [id,p] of crowd.dogs.visible)if(id!==s.id)yield p
  }
  function* counters(s:Resident){
    for(const o of selected.values())if(o!==s&&o.action==='counter')yield o
    for(const f of plan.data.foods)if(Math.hypot(f.p[0]-s.x,f.p[1]-s.z)<=3)yield ground(s,...f.p)
  }
  function* doors(s:Resident){
    const minute=ctx.clock.current().minute
    for(const l of new Set(plan.blocks.around(s.x,s.z,6))){
      // The shawarma shop posts its hours. No other shop in the game closes.
      if(!l.b.shop||l.b.shop==='Lazeez Shawarma'&&serviceNotice(undefined,minute))continue
      for(const d of l.doors)yield {x:d.x,z:d.z,y:l.b.base+(d.rise??0)}
    }
  }
  function* bins(s:Resident){
    for(const [x,z,kind] of plan.data.props)if(kind==='bin'&&Math.hypot(x-s.x,z-s.z)<=3)yield ground(s,x,z)
  }
  function traffic(s:Resident){
    const cars=worlds.get(crowd)?.traffic.cars??[]
    for(const d of cars)if(d.velocity>=3&&apart(s,d)<=8&&clear(s,d,0,'car/'+d.id+'/'))return true
    const own=city.drive?.car
    return !!own&&Math.abs(city.drive.speed)>=3&&apart(s,own)<=8&&clear(s,own,2.5)
  }
  const conditions:Record<Trigger,(s:Resident,id:string)=>boolean>={
    bump:(s,id)=>player.elapsed-(bumps.get(id)?.time??-Infinity)<=1,
    dog:s=>within(s,6,dogs(s)),
    meet:s=>within(s,2.5,[player]),
    traffic,
    food:s=>s.action==='dining'||s.action==='counter'||within(s,3,counters(s),.8),
    shop:s=>within(s,5,doors(s),.45),
    mess:s=>within(s,3,bins(s),.6),
    sit:seated,
    wet:s=>env.current().precipitation!=='none'&&!indoors(s),
    crowd:s=>others(s,6)>=4,
    alone:s=>others(s,12)===0,
    green(s){
      if(indoors(s))return false
      for(const t of forests.get(city)?.grid.around(s.x,s.z,5)??[])if(apart(s,t)<=5)return true
      return false
    },
    early(){const {minute}=ctx.clock.current();return minute>=300&&minute<540},
    late(){const {minute}=ctx.clock.current();return minute>=1260||minute<240},
    idle:s=>!seated(s)&&(s.route&&!crowd.guidance.has(s.id)?s.route.moving<.05:['talk','standing'].includes(s.action))
  }
  /** A wall this close to the chest leaves no room for the hands. */
  function walled(s:Resident){
    const c=Math.cos(s.a),n=Math.sin(s.a)
    return [-.3,0,.3].some(u=>!clear({x:s.x+u*c,y:s.y,z:s.z-u*n},{x:s.x+u*c-.57*n,y:s.y,z:s.z-u*n-.57*c}))
  }
  const plays=schedule(firstDraw,id=>traits(id).map(t=>byId.get(t) as Trait),{
    free(id){
      const s=selected.get(id)
      if(!s||busy(s))return
      const sat=seated(s)
      let wall:boolean|undefined
      return motion=>(!sat||motions[motion].seated)&&!taken(s,motion)&&(slim.has(motion)||!(wall??=walled(s)))
    },
    sees(id,trigger){const s=selected.get(id);return !!s&&conditions[trigger](s,id)},
    at:id=>selected.get(id)!
  })
  function pose(s:Resident,npc:Person,elapsed:number){
    const start=self.measure?performance.now():0,id=name(s)
    if(id){
      const held=holds.get(id),tell=plays.now(id,elapsed)
      if(held)draw(npc,held.motion,held.seconds,situation(s))
      else if(tell){
        if(tell.share===1&&(busy(s)||taken(s,tell.motion)))plays.interrupt(id,elapsed)
        draw(npc,tell.motion,tell.elapsed,situation(s),tell.share)
      }
    }
    if(self.measure)total+=performance.now()-start
  }
  function bump(now:number){
    for(const [id,s] of selected){
      const near=Math.hypot(player.x-s.x,player.z-s.z)<.75&&Math.abs(player.y-s.y)<.6,b=bumps.get(id)
      if(near&&!b?.near&&now-(b?.time??-Infinity)>=10)bumps.set(id,{near,time:now})
      else if(b)b.near=near
    }
    for(const id of bumps.keys())if(!selected.has(id))bumps.delete(id)
  }
  const started=(s:Start)=>{if(self.measure){log.push(s);if(log.length>2000)log.shift()}}
  crowd.tell=pose
  const self={
    measure:false,holds,log,
    cost:()=>total,
    update(){
      const start=self.measure?performance.now():0,now=player.elapsed,{x,z}=player,time=env.current().instant
      // A load, a sleep or a journey is not time anyone spent waiting.
      if(!(now-last>=0&&now-last<2)||Math.hypot(x-from.x,z-from.z)>20||Math.abs(time-instant)>600000)plays.restart(now)
      last=now;from={x,z};instant=time
      if(list!==crowd.selected){
        list=crowd.selected
        selected.clear()
        for(const s of list){const id=name(s);if(id)selected.set(id,s)}
        order=[...selected.keys()]
      }
      bump(now)
      for(const id of plays.running()){
        const s=selected.get(id),tell=plays.now(id,now)
        if(s&&tell?.share===1&&(busy(s)||taken(s,tell.motion)))plays.interrupt(id,now)
      }
      plays.step(now,order,started)
      if(self.measure)total+=performance.now()-start
    },
    /** The running gesture, for barks and gaze to follow. */
    tell(id:string){
      const tell=plays.now(id,player.elapsed)
      return tell&&{motion:tell.motion,elapsed:tell.elapsed,trait:tell.trait}
    },
    reset(){plays.forced.clear();holds.clear();log.length=0;total=0;bumps.clear();plays.restart(player.elapsed,true)},
    clock(seconds:number){log.length=0;total=0;plays.restart(seconds,true)},
    force(id:string,trigger:Trigger|null){trigger===null?plays.forced.delete(id):plays.forced.set(id,trigger)},
    sees:plays.sees,due:plays.due,
    stop(){
      if(crowd.tell===pose)crowd.tell=undefined
      plays.clear();holds.clear();selected.clear();list=undefined;order=[]
    }
  }
  return self
}
