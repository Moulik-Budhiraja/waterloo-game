import {lengths} from '../../road-contact.ts'
import type {Driver,Traffic} from '../../traffic.ts'
import type {Handle,Navigation} from '../navigation/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {Controller,type Ticket} from './index.ts'
import {advance,type Phase} from './fixed.ts'
import {owner,west,site} from './plan.ts'

export function ticket(c:Controller,id:string,actor:string,source:string,direction:1|-1=1):Ticket{
 return {actor,owner:source,direction,role:c.plan.walks.includes(id)?'walk':'drive',support:c.plan.walks.includes(id)?'ground':'lane:'+id.split(':')[1],generation:c.generation,revision:c.plan.revision}
}
export function gates(nav:Navigation,c:Controller,adapter:ReturnType<typeof road>,cleanup:(remove:()=>void)=>void){
 const {stops,roads:roadKeys}=c.plan
 for(const id of [...roadKeys,...c.plan.walks]){
  const tracked=new WeakMap<Handle,Ticket>()
  cleanup(nav.registerGate(owner,id,()=>c.gate(id),{
   permitDriver:c.plan.walks.includes(id)?undefined:(d,time)=>{
    const [,i,bar]=stops[roadKeys.indexOf(id)]
    return adapter.permit(d,i,bar-d.s-d.half-.59,time)??false
   },
   forecast:elapsed=>c.window(id,elapsed),
   transition(event,h){
    if(event==='waiting'||event==='entered'&&!tracked.has(h)){
     const reverse=h.route?.sections[h.index]?.reverse
     const t=ticket(c,id,h.request.actor+'@'+h.generation,'navigation',reverse?-1:1)
     tracked.set(h,t)
     if(c.plan.walks.includes(id))c.call(id,t)
    }
    const t=tracked.get(h)
    if(!t)return
    if(event==='entered'&&c.plan.walks.includes(id))c.observe(t,id,true)
    if(event==='cleared'){if(c.plan.walks.includes(id))c.observe(t,id,false);tracked.delete(h)}
    if(['invalidated','cancelled','failed','arrived'].includes(event)){
     c.withdraw(t)
     if(!h.occupied)tracked.delete(h)
    }
   }
  }))
 }
}
// The road entry is the fitted hold, not a point inferred from the lamp.
// Keep vehicles on a branch until the rear is beyond the receiving walk.
export function road(c:Controller,traffic?:Traffic){
 const {stops,roads:roadKeys}=c.plan
 const phillip=c.plan.site===site
 const detected=new Map<Driver,{id:string,t:Ticket}>()
 let prior=new WeakMap<Driver,{id:string,nose:number,from:number}>()
 const committed=new WeakMap<Driver,boolean>()
 const active=new Map<Driver,{id:string,t:Ticket,turn:boolean}>()
 const arms=new Map<number,{index:number,station:number,id:string}>(stops.map(([lane,index,station],i)=>[lane,{index,station,id:roadKeys[i]}] as const))
 let before:Phase|undefined,endTime=0
 function timeAt(time:number){
  if(!before||time>=endTime-1e-8||time<endTime-.401)return c.phase
  const at=c.phase.instant-Math.round((endTime-time)*1000)
  if(at<=before.instant)return before
  const sample=structuredClone(before)
  advance(sample,at,c.locks())
  return sample
 }
 function permit(d:Driver,index:number,gap:number,time:number){
  const arm=arms.get(d.lane.index)
  if(!arm||arm.index!==index)return
  if(active.has(d))return true
  const turning=phillip&&d.turn?.to===16
  const at=timeAt(time),fault=at.failure==='dark'||at.failure==='flash'
  const allowed=fault?c.stopPermit(String(d.id),arm.id,Math.min(gap,(d.lane.entries[index]??Infinity)-d.s-.8),
   d.velocity,d.priority,true):c.permit(arm.id,gap,d.velocity,turning,at)===true
  committed.set(d,allowed)
  return allowed
 }
 function observe(drivers:Driver[]){
  // Never infer presence from a route quote. These are the actual lane
  // bodies, including stopped drivers and the rear beyond the bar.
  for(const [d,a] of detected){
   const arm=arms.get(d.lane.index)
   if(!arm||arm.id!==a.id||d.turn&&d.turn.at<arm.station-.081||!drivers.includes(d)&&!traffic?.isDistant(d)){
    c.detect(a.t,a.id,null);detected.delete(d);c.leaveStop(String(d.id))
   }
  }
  for(const d of drivers){
   const arm=arms.get(d.lane.index)
   if(!arm||d.turn&&d.turn.at<arm.station-.081)continue
   // Subtracting kilometre-scale stations can put exact contact a few
   // floating point units outside the zone. Snap only that roundoff.
   const distance=arm.station-d.s-d.half
   const nose=Math.abs(distance-12)<1e-9?12:Math.abs(distance+2*d.half)<1e-9?-2*d.half:distance
   const a=detected.get(d),sample=prior.get(d)
   if(nose>57||nose< -2*d.half&&!a&&!sample)continue
   if(nose< -2*d.half)prior.delete(d)
   else prior.set(d,{id:arm.id,nose,from:c.phase.instant})
   const present=nose<=12&&nose>=-2*d.half
   if(a&&present||!a&&!present&&!(sample&&sample.nose>12&&nose<0))continue
   const t=a?.t??ticket(c,arm.id,String(d.id),'traffic')
   const history=sample?.id===arm.id?{previous:sample.nose,from:sample.from}:{}
   if(c.detect(t,arm.id,{nose,length:2*d.half,...history}))detected.set(d,{id:arm.id,t})
   else{detected.delete(d);c.leaveStop(String(d.id))}
  }
  for(const [d,{t,id,turn}] of active){
   const arm=arms.get(d.lane.index)
   const remaining=arm?.id===id?arm.station+(!phillip?42:d.lane.index===17?17:32)-d.s:
    turn&&d.lane.index===16?15-d.s:phillip&&id===roadKeys[4]&&d.lane.index===9?906-d.s:-Infinity
   if(remaining< -d.half||!drivers.includes(d)&&!traffic?.isDistant(d)){
    c.observe(t,id,false);active.delete(d)
   }
  }
  for(const d of drivers){
   const arm=arms.get(d.lane.index)
   if(!arm||active.has(d)||d.s+d.half<arm.station||d.s-d.half>arm.station+(!phillip?42:32))continue
   // A car that has joined lane 9 downstream of the intersection has no second entry.
   if(phillip&&d.lane.index===9&&d.s>=903.31)continue
   const t=ticket(c,arm.id,String(d.id),'traffic'),turn=phillip&&d.turn?.to===16
   c.leaveStop(String(d.id))
   if(c.observe(t,arm.id,true,c.tick,turn,committed.get(d)))active.set(d,{id:arm.id,t,turn})
  }
  c.reconciled('traffic')
 }
 return {permit,observe,frame(p:Phase|undefined,time:number){before=p;endTime=time},reset(){active.clear();detected.clear();prior=new WeakMap();before=undefined}}
}
// Observe only the surveyed walk band on the supporting ground. Never gate
// movement input or count a stationary player on the sidewalk as a request.
export function contacts(ctx:Context,c:Controller,traffic?:Traffic){
 const {stops,roads:roadKeys,walks}=c.plan
 const phillip=c.plan.site===site
 const row=Number(c.plan.heads[0]?.id.split(':')[1])
 const [cx,cz]=phillip?[464,-227]:c.plan.site===west?[46,640]:ctx.plan.data.streetPlan!.signals[row]?.p??[1444,771]
 const sensors=new Map<string,Ticket>()
 const bars=stops.map(([row,i],k)=>{
  const lane=traffic?.lanes[row]
  if(!lane)return
  const s=lane.line.stops[i][0],[x,z]=lane.at(s),a=lane.headings[lane.find(s)]
  return {x,z,u:-Math.sin(a),v:-Math.cos(a),id:roadKeys[k]}
 })
 let driving:Ticket|undefined,previous=-1
 function carContact(mounted:boolean){
  const p=ctx.player
  const car=mounted?{x:p.x,y:p.y,z:p.z,a:p.heading,body:0}:traffic?.playerCar
  const half=mounted?.9:car?lengths[car.body]:0
  const identity=(id:string):Ticket=>mounted?{...ticket(c,id,'player-cycle','drive'),role:'ride'}:ticket(c,id,'player-car','drive')
  const near=car&&Math.abs(car.x-cx)<100&&Math.abs(car.z-cz)<100&&
   Math.abs(car.y-ctx.plan.floor(car.x,car.z))<1.5
  for(const bar of bars){
   if(!bar)continue
   const prior=sensors.get(bar.id)
   if(near){
    const x=car.x-bar.x,z=car.z-bar.z,along=x*bar.u+z*bar.v
    if(Math.abs(x*bar.v-z*bar.u)<=1.62&&-Math.sin(car.a)*bar.u-Math.cos(car.a)*bar.v>=.75&&
     along>=-12-half&&along<=half){
     if(!prior){
      const t=identity(bar.id)
      if(c.detect(t,bar.id,{nose:-along-half,length:2*half}))sensors.set(bar.id,t)
     }
     continue
    }
   }
   if(prior){c.detect(prior,bar.id,null);sensors.delete(bar.id)}
  }
  if(driving){
   const bar=bars[previous]!
   if(near){
    const x=car.x-bar.x,z=car.z-bar.z
    // Retain the approach while turning, even if the tangent has changed.
    if(x*bar.u+z*bar.v>=-half&&Math.hypot(x,z)<=(!phillip?42:32)+half)return
   }
   c.observe(driving,bar.id,false);driving=undefined
  }
  if(!near)return
  for(const [i,bar] of bars.entries()){
   if(!bar||-Math.sin(car.a)*bar.u-Math.cos(car.a)*bar.v<.75)continue
   const x=car.x-bar.x,z=car.z-bar.z,along=x*bar.u+z*bar.v
   if(Math.abs(x*bar.v-z*bar.u)>1.62||along< -half||along>(!phillip?42:30))continue
   previous=i;driving=identity(bar.id)
   c.observe(driving,bar.id,true)
   return
  }
 }
 const active=new Map<string,Ticket>()
 const riders=new Map<string,Ticket>()
 return (mounted=false)=>{
  carContact(mounted)
  c.reconciled('drive')
  const {player:p,physics}=ctx
  const ground=Math.abs(p.x-cx)<80&&Math.abs(p.z-cz)<80&&!traffic?.playerCar&&!physics.current&&!physics.riding&&Math.abs(ctx.plan.floor(p.x,p.z)-p.y)<.55
  if(!ground&&!active.size&&!riders.size){c.reconciled('physics');return}
  for(const [i,{points,length,bike}] of c.plan.times.entries()){
   const id=walks[i],prior=active.get(id)
   let along=0,side=Infinity,base=0
   for(let k=1;k<points.length;k++){
    const [x,z]=points[k-1],[u,v]=points[k],d=Math.hypot(u-x,v-z)
    const s=((p.x-x)*(u-x)+(p.z-z)*(v-z))/d
    const f=Math.min(d,Math.max(0,s))/d
    const dist=Math.hypot(p.x-x-(u-x)*f,p.z-z-(v-z)*f)
    if(dist<side){along=base+s;side=dist}
    base+=d
   }
   if(bike&&(mounted||riders.has(id))){
    const sensor=riders.get(id),first=points[0],last=points.at(-1)!
    const dx=last[0]-first[0],dz=last[1]-first[1],span=Math.hypot(dx,dz)
    const dot=(-Math.sin(p.heading)*dx-Math.cos(p.heading)*dz)/span
    const direction=dot>=0?1:-1
    const nose=(direction>0?-along:along-length)-.9
    const lateral=Math.abs((p.x-first[0])*dz-(p.z-first[1])*dx)/span
    if(ground&&mounted&&Math.abs(dot)>.85&&lateral<=1.62&&nose>=-1.8&&nose<=12){
     if(!sensor){
      const t:Ticket={...ticket(c,id,'player-cycle/'+id,'physics',direction),role:'ride'}
      if(c.detect(t,id,{nose,length:1.8}))riders.set(id,t)
     }
    }else if(sensor){c.detect(sensor,id,null);riders.delete(id)}
   }
   const radius=(prior?prior.role==='ride':mounted)?.9:.3
   const inside=ground&&side<=1.125+radius&&along>=(prior?-radius:radius)&&along<=length+(prior?radius:-radius)
   if(inside&&!prior){
    const t=ticket(c,id,'player/'+id,'physics',along<length/2?1:-1)
    if(mounted)t.role='ride'
    if(c.observe(t,id,true))active.set(id,t)
   }else if(!inside&&prior){
    c.observe(prior,id,false);active.delete(id)
   }
  }
  c.reconciled('physics')
 }
}
