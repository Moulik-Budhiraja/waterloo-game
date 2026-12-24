import * as T from 'three'
import {firstName} from '../../city-state.ts'
import {random} from '../../geo.ts'
import {basketball} from '../../park-plan.ts'
import {crew} from '../../picnic.ts'
import {basketballMesh,practiceAt} from '../../park-games.ts'
import {character} from '../../encounters.ts'
import type {Guidance} from '../../crowd.ts'
import {movement} from '../character-animation/rig.ts'
import type {Context} from '../feature-modules/index.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {createField,type Entry,type Field} from './field.ts'
import {over,type Kind,type Side} from './families.ts'
import type {Match,Place,SportsRules} from './index.ts'
import {playPose} from './pose.ts'
import {skillOf} from './skills.ts'

const world='waterloo'
/** Body numbers of players who have no walker of their own, and of guests from elsewhere. */
export const drawn=9_200_000_000,guests=9_300_000_000
export const parkPlace=(ctx:Pick<Context,'ground'>):Place=>({world,x:basketball.x,y:ctx.ground.at(basketball.x,basketball.z),z:basketball.z,
  yaw:basketball.yaw,length:basketball.length,width:basketball.width})

export function numberOf(id:string,name?:string){
  try{
    const [kind,n]=JSON.parse(id)
    if((kind==='walk'||kind==='city')&&Number.isSafeInteger(n)&&n>=0)return n as number
  }catch{/* A town resident's plain ID. */}
  const base=(id.startsWith('guest/')?guests:drawn)+seed(id)%90000*1000
  // Conversations name a body from its number, so look for one that says the resident's own first name.
  const first=name?.split(' ')[0]
  if(first)for(let i=0;i<832;i++)if(firstName(base+i).startsWith(first+' '))return base+i
  return base
}

export type Player={id:string,side:Side,name?:string,pace?:number,basketball?:number,stamina?:number}
/** One match drawn on a court: bodies for its players, the ball, and the events their play makes. */
export function createCourt(ctx:Context,residents:Residents,match:Match,players:readonly Player[],dice:number,from?:Field){
  const {place}=match.snapshot(),c=Math.cos(place.yaw),s=Math.sin(place.yaw),{people:crowd,physics,ground}=ctx
  const out=(u:number,v:number)=>[place.x+u*c+v*s,place.z-u*s+v*c] as const
  const into=(x:number,z:number)=>({u:(x-place.x)*c-(z-place.z)*s,v:(x-place.x)*s+(z-place.z)*c})
  const numbers=new Map<string,number>(),mine=new Map<number,Guidance>()
  const source='court'
  let serial=match.snapshot().serials[source]??0
  const rules=()=>{const {phase,ball,ready,instant}=match.snapshot();return {phase,ball,ready,at:instant}}
  let state=rules()
  const entries:Entry[]=players.map(p=>{
    const n=numberOf(p.id,p.name)
    numbers.set(p.id,n)
    const role=crowd.outfit({id:n,x:0,y:0,z:0,a:0,action:'play',rank:0})
    return {id:p.id,side:p.side,pace:p.pace??skillOf(residents,p.id,'sport/pace'),basketball:p.basketball??skillOf(residents,p.id,'sport/basketball'),
      stamina:p.stamina??character(n).stamina,scale:crowd.appearance(role,n).scale}
  })
  const field=createField({seed:dice,entries,from,rules:()=>state,
    emit(kind:Kind,actor,data){
      const status=match.event({source,serial:serial+1,instant:match.snapshot().instant,kind,actor,...(data?{data}:{})})
      if(status==='committed'||status==='late'||status==='invalid')serial++
      state=rules()
      return status==='committed'
    },
    walk(u,v,du,dv){
      const [x,z]=out(u,v),[tx,tz]=out(u+du,v+dv)
      const [px,pz]=physics.move(x,z,ground.at(x,z),tx-x,tz-z)
      // Turning there and back costs a few parts in 1e16. A free step is taken exactly.
      if(Math.hypot(px-tx,pz-tz)<1e-9)return [u+du,v+dv]
      const p=into(px,pz)
      return [p.u,p.v]
    },
    clear(u,v){const [x,z]=out(u,v);return !physics.blocked(x,ground.at(x,z)+.14,z,.3,1.56)}})
  const ball=basketballMesh()
  ctx.scene.add(ball)
  const practice=practiceAt(place)
  practice(false)
  for(const b of field.bodies){
    const id=numbers.get(b.id)!,g:Guidance={x:0,y:0,z:0,a:0,phase:0,moving:0,running:0,action:'play',
      gesture:npc=>playPose(npc,b,field.ball,state.phase==='live')}
    mine.set(id,g)
    if(id>=drawn&&id<guests)residents.alias(id,b.id)
    crowd.guidance.set(id,g)
  }
  /** Bodies are drawn from the last step, before features update, so the ball is shown where that step left it. */
  function show(){
    const [x,z]=out(field.ball.u,field.ball.v)
    ball.position.set(x,ground.at(x,z)+field.ball.h,z)
    ball.rotation.set(field.ball.spin,place.yaw+.17,field.ball.spin*.23,'YXZ')
  }
  function guide(){
    for(const b of field.bodies){
      const id=numbers.get(b.id)!,g=mine.get(id)!,[x,z]=out(b.u,b.v)
      const {moving,running}=movement(b.speed)
      const cu=Math.cos(b.heading),cv=Math.sin(b.heading)
      g.x=x;g.z=z;g.y=ground.at(x,z);g.a=Math.atan2(-(cu*c+cv*s),-(cv*c-cu*s))
      g.phase=b.phase;g.moving=moving;g.running=running
    }
  }
  guide();show()
  let stopped=false,free=false
  return {field,numbers,ball,match,out,into,
    get state(){return state},
    update(dt:number){
      if(stopped||!(dt>0))return
      show()
      state=rules()
      const p=ctx.player,me=into(p.x,p.z),here=Math.hypot(me.u,me.v)<40&&Math.abs(p.y-place.y)<1.5
      const talking:string[]=[]
      for(const [person,n] of numbers){
        const fight=crowd.encounters.active.get(n)
        if(crowd.hold===n)talking.push(person)
        else if(fight){
          // A fight moves the body itself. Play picks it up where the fight leaves it.
          const q=into(fight.x,fight.z)
          field.place(person,q.u,q.v,field.bodies.find(b=>b.id===person)!.heading);talking.push(person)
          if(fight.mode==='down'&&!over(state.phase))match.leave(person,'hurt')
        }
      }
      field.step(dt,here?me:null,talking)
      state=rules()
      // Between games anybody can practise again.
      if(over(state.phase)&&!free){free=true;practice(true)}
      guide()
    },
    stop(){
      if(stopped)return
      stopped=true
      // Navigation or another feature may have taken a number since, so only this court's entries go.
      for(const [id,g] of mine)if(crowd.guidance.get(id)===g)crowd.guidance.delete(id)
      ball.removeFromParent()
      practice(true)
    }}
}
export type Court=ReturnType<typeof createCourt>

type Worker={id:string,name:string,household:string,shift?:readonly number[]|null}
/** People with a part of their own elsewhere in the city, who would be in two places at once. */
const cast=new Set(['p0001','p0002','p0003','p0018','p0021','p0026','p0054','p0161','p0269',...crew])
/** Bring in a few residents from anywhere in town. Only the streets around the player are loaded otherwise. */
export async function roster(residents:Residents,workers:readonly Worker[],day:number,count=2493,want=16,tries=70){
  const rng=random(seed('park-court/roster/'+day)),found:Worker[]=[],asked=new Set<string>()
  for(let i=0;i<tries&&found.length<want;i++){
    const id='p'+String(1+Math.floor(rng()*count)).padStart(4,'0')
    if(asked.has(id))continue
    asked.add(id)
    const p=(residents.get(id)??await residents.loadIdentity?.(id)) as (Worker&{age?:number})|undefined
    if(p?.age&&p.age>=17&&p.age<=45&&!p.shift&&!cast.has(id))found.push({id,name:p.name,household:p.household,shift:p.shift})
  }
  return found.length>=6?found:[...found,...workers.filter(w=>!asked.has(w.id))]
}
/** Six adults for a day's games: one from each household, spread from quick to slow, and off work if enough are. */
export function regulars(workers:readonly Worker[],residents:Residents,day:number,minute:number,taken:(id:string,name:string)=>boolean){
  const rng=random(seed('park-court/'+day)),homes=new Set<string>()
  const found:Worker[]=[],busy=(w:Worker)=>!!w.shift&&(minute>=w.shift[0]&&minute<w.shift[1]||minute+1440<w.shift[1])
  const draw=workers.filter(w=>!cast.has(w.id)).map(w=>({w,k:rng()+Number(busy(w))}))
  for(const {w} of draw.sort((a,b)=>a.k-b.k||(a.w.id<b.w.id?-1:1))){
    const p=residents.get(w.id),age=p&&(p as {death?:unknown}).death===undefined?p.age??0:0
    if(age<17||age>45||homes.has(w.household)||taken(w.id,w.name))continue
    homes.add(w.household)
    // Nobody leaves work for this while six others are free.
    if(found.push(w)===40||found.length>=6&&busy(w))break
  }
  if(found.length>6&&busy(found.at(-1)!))found.pop()
  const pool=found.map(w=>({id:w.id,name:w.name,pace:skillOf(residents,w.id,'sport/pace'),skill:skillOf(residents,w.id,'sport/basketball')}))
  if(pool.length<6)return []
  // The more practised half turn out, and one of each third by pace goes to either side.
  const keen=pool.sort((a,b)=>b.skill-a.skill||(a.id<b.id?-1:1)).slice(0,Math.max(6,pool.length>>1)).sort((a,b)=>b.pace-a.pace||(a.id<b.id?-1:1))
  const pick=[0,1,2].flatMap(n=>{const i=Math.floor(n*(keen.length-2)/2);return [keen[i],keen[i+1]]})
  return [...new Set(pick)].map((p,i):Player=>({id:p.id,name:p.name,side:(i%4===0||i%4===3?'a':'b')}))
}

// Metres and seconds. Players may be there when the player loads in beside the court, but never appear beside them later.
const begins=130,ends=160,unseen=60,settling=15,rest=90,stale=3*3600000,hours=[9,21]
/** The shipped game keeps one pickup game going on the park court by day in dry weather. */
export function parkGame(ctx:Context,service:SportsRules,residents:Residents,now:()=>number,dry:()=>boolean){
  // The ground under the court arrives with its tile, so its height is read when a game is near.
  const spot=()=>parkPlace(ctx),place=basketball
  let known:{day:number,list?:readonly Worker[]}|undefined
  let court:Court|undefined,players:readonly Player[]=[],matchId='',wait=0,age=0,held=false,asking=''
  const prefix='park-court/'
  const away=()=>Math.hypot(ctx.player.x-place.x,ctx.player.z-place.z)
  const today=()=>Math.floor(now()/86400000)
  function call(){
    const day=today(),mine:typeof known=known={day}
    roster(residents,ctx.city.workers,day).then(list=>{mine.list=list},error=>{
      // Without the pages of the town, whoever lives nearby plays.
      if(!ctx.signal.aborted)console.warn('sports-rules roster',error)
      mine.list=[...ctx.city.workers]
    })
  }
  const team=(k:Side)=>players.filter(p=>p.side===k).map(p=>p.id)
  function start(minute:number,from?:Field){
    const place=spot()
    if(!Number.isFinite(place.y))return
    const kept=service.near(world,place.x,place.y,place.z,1).find(m=>m.snapshot().id.startsWith(prefix)&&!over(m.snapshot().phase))
    let match=kept??null
    if(kept&&now()-kept.snapshot().start>stale){kept.leave(kept.snapshot().line.a.active[0],'left');return}
    if(kept){
      const {line}=kept.snapshot(),names=new Map((known?.list??[]).map(w=>[w.id,w.name]))
      players=(['a','b'] as const).flatMap(side=>line[side].active.map(id=>({id,side,name:names.get(id)??residents.get(id)?.name})))
      const missing=players.filter(p=>!residents.get(p.id))
      if(missing.length){
        // After a reload the game waits for its players' own pages.
        if(asking!==kept.snapshot().id){
          asking=kept.snapshot().id
          Promise.all(missing.map(p=>residents.loadIdentity?.(p.id))).then(()=>{if(missing.some(p=>!residents.get(p.id)))kept.leave(missing[0].id,'gone')},
            error=>{if(!ctx.signal.aborted){console.warn('sports-rules players',error);kept.leave(missing[0].id,'gone')}})
        }
        return
      }
    }else{
      // Somebody else's game has the court.
      if(service.near(world,place.x,place.y,place.z,1).some(m=>!over(m.snapshot().phase)))return
      if(!from)players=regulars(known?.list??ctx.city.workers,residents,today(),minute,(id,name)=>ctx.people.guidance.has(numberOf(id,name)))
      if(players.length!==6)return
      matchId=prefix+Math.floor(now())
      const {status}=service.open('sports-rules',{id:matchId,rules:'basketball-pickup',start:Math.floor(now()),place,
        sides:{a:{name:'Home',players:team('a')},b:{name:'Away',players:team('b')}}})
      if(status!=='committed')return
      match=service.match(matchId)
    }
    if(!match)return
    court?.stop()
    court=createCourt(ctx,residents,match,players,seed(match.snapshot().id),from)
  }
  return {
    get court(){return court},
    /** A test page takes the court for its own scenes, and gives it back. */
    hold(on:boolean){if(on){court?.stop();court=undefined}held=on},
    update(dt:number,hour:number){
      age+=dt
      if(held)return
      const d=away()
      if(court){
        court.update(dt)
        if(d>ends){court.stop();court=undefined;wait=0;return}
        if(!over(court.state.phase)){wait=rest;return}
        wait-=dt
        if(wait>0)return
        const open=hour>=hours[0]&&hour<hours[1]&&dry()
        if(open)start(hour*60,court.field)
        else if(d>unseen*1.8){court.stop();court=undefined}
        wait=rest
        return
      }
      if(d>begins||hour<hours[0]||hour>=hours[1]||!dry()||age>settling&&d<unseen)return
      wait-=dt
      if(wait>0)return
      if(known?.day!==today())call()
      if(known!.list){start(hour*60);wait=court?rest:5}
    },
    stop(){court?.stop();court=undefined}
  }
}
