import {named} from '../../city-state.ts'
import {distSq,type Pt} from '../../geo.ts'
import type {Guidance} from '../../crowd.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Handle,Navigation,Request} from '../navigation/index.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {minute,type Deal,type Place} from './market.ts'
import {choose,clear,corners,place as placed,standable,pairs,type Spot} from './place.ts'

export type Guide=Navigation & {
  guide:(id:number,h:Handle,heading:number,stay:boolean)=>Guidance
  rejoin:(id:number,g:Guidance,request:Request,direct:boolean,signal:AbortSignal)=>void
}
const pace=1.33,profile={mode:'walk'} as const,near=90
const range=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export type Route={points:Pt[],seconds:number}
export const reject=86400
// Whole minutes, rounded up. No distance needs no time.
export const travel=(seconds:number)=>Math.ceil(seconds/60)*minute
export function along({points,seconds}:Route,elapsed:number):{p:Pt,done:boolean}{
  const lengths=points.slice(1).map((p,i)=>range(points[i],p)),total=lengths.reduce((a,b)=>a+b,0)
  let left=seconds?total*Math.max(0,elapsed)/seconds:total
  if(left>=total)return {p:points.at(-1)!,done:true}
  for(const [i,l] of lengths.entries()){
    if(left<l){
      const [a,b]=[points[i],points[i+1]]
      return {p:[a[0]+(b[0]-a[0])*left/l,a[1]+(b[1]-a[1])*left/l],done:false}
    }
    left-=l
  }
  return {p:points.at(-1)!,done:true}
}
type Origin={p:Pt,n?:number}
type Estimate={key:string,at:number,pending:boolean,origin?:Origin,route?:Route}
type Trip={deal:string,actor:string,n:number,origin:Pt,route:Route,left:number,spot:Pt,
  state:'away'|'planning'|'walking'|'waiting'|'stuck'|'back',retry:number,look:number,handle?:Handle,guide?:Guidance,spur?:()=>void}
type Hooks={
  /** The seller picks the goods up on leaving. Whoever has them afterwards puts them away at home. */
  carry:(x:Deal)=>void,stow:(deal:string)=>void,
  /** Someone else's body for this resident is in view, so leaving now would show two of them. */
  seen:(actor:string)=>boolean,
  arrived:(x:Deal,actor:string)=>void,blocked:(x:Deal,spot:Place)=>void
}

/** Chooses meeting places and walks residents there and back. Never moves the player. */
export function trips(ctx:Context,people:Residents,nav:Guide,hooks:Hooks){
  const {physics:phys,player,rooms,signal}=ctx,crowd=ctx.people,poses=crowd.guidance
  const estimates=new Map<string,Estimate>(),active=new Map<string,Trip>()
  const forced=new Map<string,Pt>(),missing=new Set<string>()
  let ground:{pending:boolean,at:number,spot?:Spot,fixed?:Place}|undefined,last=0,serial=0
  const busy=(n:number)=>crowd.encounters.active.has(n)||(crowd.flee.get(n)??0)>nav.elapsed||!!crowd.encounters.unavailable?.(n)
  // The advertised area is the pickup point. Campus goods are handed over from the library's door.
  const library=()=>{
    const b=ctx.plan.layouts.find(l=>l.b.ref==='LIB'),d=b?.doors.find(d=>d.official)??b?.doors[0]
    return d&&corners(phys,[d.x,d.z],40)[0]
  }
  async function walk(a:Pt,b:Pt){
    if(a[0]===b[0]&&a[1]===b[1])return {points:[a],seconds:0,metres:0}
    const q=await nav.quote({actor:'classifieds',trip:'estimate/'+ ++serial,standing:true,start:{x:a[0],z:a[1],support:'ground'},
      goal:{x:b[0],z:b[1],support:'ground'},departure:nav.elapsed,profile},signal)
    if(!q||q.more||q.unknownWait||!q.sections.length)return
    return {points:[a,...q.sections.map(s=>s.b)],seconds:q.seconds,metres:q.metres}
  }
  /** Where campus sales happen. Undefined while the lots are being checked. */
  function spot(t:number):Place|'none'|undefined{
    if(ground?.fixed)return ground.fixed
    if(ground?.spot)return placed(phys,ground.spot)
    if(ground&&(ground.pending||t<ground.at+5*minute))return ground.pending?undefined:'none'
    const from=library(),row=ground={pending:true,at:t} as NonNullable<typeof ground>
    if(!from){row.pending=false;return 'none'}
    void choose(phys,from,async(a,b)=>(await walk(a,b))?.metres).then(s=>{row.spot=s},()=>{}).finally(()=>{row.pending=false})
  }
  function body(a:string){
    const r=crowd.selected.find(r=>people.resolve('city',r.id)===a)
    return r&&!r.route&&!r.seat&&!poses.has(r.id)&&!rooms.active&&!busy(r.id)?r:undefined
  }
  function* origins(a:string,walked?:Deal['walk']):Generator<Origin>{
    const own=forced.get(a),standing=body(a)
    if(own)return void(yield {p:own})
    if(standing)yield {p:[standing.x,standing.z],n:standing.id}
    if(walked)yield {p:[walked.x,walked.z]}
    const home=people.household(people.get(a)?.household??'')?.home,front=home!=null&&ctx.plan.data.blocks.find(b=>b.id===home)?.city?.front
    if(front)yield {p:[front[0],front[1]]}
    // Without a mapped home a campus seller sets out from the pickup point.
    const campus=library()
    if(campus)yield {p:campus}
  }
  const join=(p:Pt)=>corners(phys,p,35).find(j=>clear(phys,j,p))
  // A standing place is off the path network, so both ends get a short straight leg.
  async function path(from:Pt,to:Pt):Promise<Route|undefined>{
    if(range(from,to)<=25&&clear(phys,from,to))return {points:[from,to],seconds:range(from,to)/pace}
    const a=join(from),b=join(to)
    if(!a||!b)return
    const q=await walk(a,b)
    return q&&{points:[from,...q.points,to],seconds:q.seconds+(range(from,a)+range(b,to))/pace}
  }
  /** How long this resident needs. Undefined while it is being worked out. */
  function estimate(a:string,to:Place,t:number,walked?:Deal['walk']):Estimate{
    const key=JSON.stringify([to.spots[1],forced.get(a)]),old=estimates.get(a),b=body(a)
    if(old?.key===key&&(old.pending||t<old.at+10*minute&&t>=old.at&&
      (old.route||t<old.at+minute)&&(!b||old.origin?.n===b.id&&range(old.origin.p,[b.x,b.z])<1)))return old
    const row:Estimate={key,at:t,pending:true}
    estimates.set(a,row)
    async function run(){
      for(const origin of origins(a,walked)){
        const route=await path(origin.p,to.spots[1])
        if(signal.aborted||estimates.get(a)!==row)return
        if(route&&route.seconds<=reject){row.origin=origin;row.route=route;return}
      }
    }
    void run().catch(()=>{}).finally(()=>{row.pending=false})
    return row
  }
  function number(a:string,own?:number){
    if(own!==undefined)return own
    let n=86000000+seed(a)%1000000
    while(people.resolve('city',n)!==undefined&&people.resolve('city',n)!==a||busy(n))n++
    people.alias(n,a)
    named.set(n,people.get(a)!.name)
    return n
  }
  const floor=([x,z]:Pt)=>({x,y:ctx.plan.floor(x,z),z})
  const facing=(a:Pt,b:Pt)=>Math.atan2(a[0]-b[0],a[1]-b[1])
  function halt(t:Trip){
    const h=t.handle
    t.handle=undefined
    if(h&&!h.abort.signal.aborted)nav.cancel(h)
  }
  // Keep the resident standing where they are while nothing guides them.
  function pose(t:Trip,at:Pt,a:number){
    const g=t.guide??={...floor(at),a,phase:0,moving:0}
    Object.assign(g,floor(at),{a,moving:0})
    poses.set(t.n,g)
  }
  function spurs(t:Trip,from:Pt){
    t.spur?.()
    const legs:[Pt,Pt][]=[]
    if(range(from,t.spot)<=25&&nav.clear(from,t.spot,profile))legs.push([from,t.spot])
    else{
      const b=join(t.spot),a=join(t.origin)
      if(b)legs.push([b,t.spot])
      if(a)legs.push([t.origin,a])
      if('reason' in nav.project({x:from[0],z:from[1],support:'ground'},profile)){
        const c=join(from)
        if(c)legs.push([from,c])
      }
    }
    const key='classifieds/'+ ++serial
    t.spur=nav.registerNetwork(key,{revision:1,edges:legs.filter(([a,b],i)=>range(a,b)>.01&&
      legs.findIndex(l=>range(l[0],a)+range(l[1],b)<.01)===i).map(([a,b],i)=>({id:key+'/'+i,row:-1,start:0,end:range(a,b),a,b,width:2.25,
        kind:'foot',surface:'asphalt',support:'ground'}))})
  }
  // Ordinary navigation plans and walks the visible part, with its own gates and detours.
  function begin(t:Trip,from:Pt){
    halt(t)
    const a=t.guide?.a??facing(from,t.spot)
    if(range(from,t.spot)<.05){pose(t,t.spot,a);t.state='waiting';return}
    try{spurs(t,from)}catch{return fail(t)}
    t.state='planning'
    const h=t.handle=nav.plan({actor:t.actor,trip:t.deal,standing:true,start:{...floor(from),support:'ground'},
      goal:{...floor(t.spot),support:'ground'},departure:nav.elapsed,profile},signal)
    void h.result.then(route=>{
      if(t.handle!==h||signal.aborted)return
      if(!route?.sections.length||h.status!=='ready')return fail(t)
      poses.delete(t.n)
      t.guide=nav.guide(t.n,h,a,true);t.state='walking'
    })
  }
  function fail(t:Trip){
    halt(t)
    t.state=t.guide?'stuck':'away';t.retry=nav.elapsed+5
  }
  function finish(t:Trip,tidy=true){
    halt(t)
    if(t.guide&&poses.get(t.n)===t.guide)poses.delete(t.n)
    t.spur?.();t.spur=undefined
    if(crowd.errands.get(t.actor)===t.n)crowd.errands.delete(t.actor)
    active.delete(t.actor)
    if(tidy)hooks.stow(t.deal)
  }
  function leave(t:Trip){
    const g=t.guide
    if(!g||poses.get(t.n)!==g||busy(t.n)||!crowd.selected.some(r=>r.id===t.n))return finish(t)
    halt(t)
    delete g.action
    poses.set(t.n,g)
    nav.rejoin(t.n,g,{actor:t.actor,trip:t.deal+'/return',start:{x:g.x,y:g.y,z:g.z,support:'ground'},
      goal:{...floor(t.origin),support:'ground'},departure:nav.elapsed,profile},range([g.x,g.z],t.origin)<=25,signal)
    t.state='back'
  }
  function depart(x:Deal,a:string,t:number){
    if(missing.has(a))return
    const at=x.start-x.travel[a],e=estimate(a,x.place,t,x.walk)
    if(!e.route||!e.origin||hooks.seen(a)&&e.origin.n===undefined)return
    const n=number(a,e.origin.n)
    // A skipped clock left on time. Someone held up, or back from a saved walk, starts from now.
    const left=x.walk?x.walk.at:t-at<2*minute||t-last>5000?at:t
    active.set(a,{deal:x.id,actor:a,n,origin:e.origin.p,route:e.route,left,spot:x.place.spots[1],state:'away',retry:0,look:0})
    crowd.errands.set(a,n)
    if(a===x.seller)hooks.carry(x)
  }
  // Look again once the spot is in view. A parked car there means another one.
  function recheck(trip:Trip,x:Deal){
    if(x.moved||nav.elapsed<trip.look)return
    trip.look=nav.elapsed+1
    const open=(q:Pt)=>standable(phys,q,undefined,[],true)
    if(x.place.spots.every(open))return
    trip.look=nav.elapsed+30
    const lot=ctx.plan.data.areas.find(a=>a.lot===x.place.lot)
    if(lot)for(const s of pairs(phys,lot))if(s.spots.every(open))return hooks.blocked(x,placed(phys,s))
  }
  function step(trip:Trip,x:Deal,t:number,jumped:boolean){
    const {n}=trip,g=trip.guide,here:Pt=[player.x,player.z]
    if(range(trip.spot,x.place.spots[1])>.01){
      trip.spot=x.place.spots[1]
      if(g)begin(trip,[g.x,g.z])
      else trip.route={points:[...trip.route.points.slice(0,-1),trip.spot],seconds:trip.route.seconds}
    }
    if(jumped&&trip.state!=='waiting'){
      halt(trip)
      if(g&&poses.get(n)===g)poses.delete(n)
      trip.guide=undefined;trip.state='away';trip.retry=0
    }
    if(trip.state==='away'){
      const {p,done}=along(trip.route,(t-trip.left)/1000)
      if(done&&range(p,here)<near)recheck(trip,x)
      if(nav.elapsed>=trip.retry&&nav.ready&&!rooms.active&&range(p,here)<near&&nav.clear(p,p,profile))begin(trip,p)
      return
    }
    if(!g)return
    const f=crowd.encounters.active.get(n)
    if(busy(n)){
      // A fight or fright owns the body. They come back from wherever it leaves them.
      if(f)Object.assign(g,{x:f.x,y:f.y,z:f.z,a:f.a})
      halt(trip);trip.state='stuck';trip.retry=nav.elapsed+5
      return
    }
    if(trip.state==='walking'){
      const h=trip.handle
      if(h?.status==='arrived'){
        trip.handle=undefined;trip.state='waiting';hooks.arrived(x,trip.actor)
      }else if(!h||h.abort.signal.aborted||poses.get(n)!==g){pose(trip,[g.x,g.z],g.a);fail(trip)}
    }
    if(trip.state==='stuck'){
      pose(trip,[g.x,g.z],g.a)
      if(nav.elapsed>=trip.retry&&nav.ready)begin(trip,[g.x,g.z])
    }
    if(trip.state==='waiting'){
      const [a,b]=x.place.spots
      if(poses.get(n)!==g)poses.set(n,g)
      // Talking residents turn to whoever speaks to them.
      g.action='talk';g.moving=0;g.a=facing(b,a)
    }
    if(distSq(g.x,g.z,trip.spot,trip.spot)<144)recheck(trip,x)
  }
  function update(deals:readonly Deal[],t:number,dt:number){
    const jumped=!!last&&Math.abs(t-last-dt*1000)>2000
    for(const trip of [...active.values()]){
      const x=deals.find(x=>x.id===trip.deal)
      if(trip.state==='back'){
        if(poses.get(trip.n)!==trip.guide||jumped)finish(trip)
      }else if(!x)jumped?finish(trip):leave(trip)
      else step(trip,x,t,jumped)
    }
    for(const x of deals)for(const a of [x.seller,x.buyer])
      if(a!=='player'&&!active.has(a)&&t>=x.start-x.travel[a])depart(x,a,t)
    last=t
  }
  return {spot,estimate,update,
    /** The resident's visible body, once they wait at the agreed spot. */
    waiting(x:Deal,a:string){
      const t=active.get(a)
      return t?.deal===x.id&&t.state==='waiting'?crowd.selected.find(r=>r.id===t.n):undefined
    },
    /** Who is out on an arranged trip under this crowd number. */
    bound:(n:number)=>[...active.values()].find(t=>t.n===n&&t.state!=='back'),
    progress(){
      return [...active.values()].filter(t=>t.guide&&t.state!=='back').map(t=>({deal:t.deal,x:t.guide!.x,y:t.guide!.y,z:t.guide!.z}))
    },
    states:()=>[...active.values()].map(({deal,actor,n,state,guide,handle,left})=>({deal,actor,n,state,left,status:handle?.status,
      ...guide?{x:guide.x,y:guide.y,z:guide.z}:{}})),
    /** A test can choose the meeting place and where a resident sets out from. */
    fix(at:Place){ground={pending:false,at:0,fixed:at}},
    force(actor:string,from?:Pt){
      if(from)forced.set(actor,from);else forced.delete(actor)
      estimates.delete(actor)
    },
    /** A test can keep someone from ever setting out. */
    hold(actor:string){missing.add(actor)},
    reset(){for(const t of [...active.values()])finish(t);forced.clear();missing.clear();estimates.clear();ground=undefined;last=0},
    // Closing the game leaves the goods where they are. The next start sorts them out.
    stop(){for(const t of [...active.values()])finish(t,false)}}
}
export type Trips=ReturnType<typeof trips>
