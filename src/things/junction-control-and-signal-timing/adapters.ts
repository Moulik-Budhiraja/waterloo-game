import {lengths} from '../../road-contact.ts'
import type {Driver,Traffic} from '../../traffic.ts'
import type {Handle,Navigation} from '../navigation/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {Controller,type Ticket} from './index.ts'
import {advance,type Phase} from './fixed.ts'
import {movements,owner,revision,roadKeys,stages,stops,walks} from './plan.ts'

export function ticket(c:Controller,id:string,actor:string,source:string,direction:1|-1=1):Ticket{
 return {actor,owner:source,direction,role:walks.includes(id)?'walk':'drive',support:walks.includes(id)?'ground':'lane:'+id.split(':')[1],generation:c.generation,revision}
}
export function gates(nav:Navigation,c:Controller,adapter:ReturnType<typeof road>,cleanup:(remove:()=>void)=>void){
 for(const id of movements.keys()){
  const tracked=new WeakMap<Handle,Ticket>()
  cleanup(nav.registerGate(owner,id,()=>c.gate(id),{
   permitDriver:walks.includes(id)?undefined:(d,time)=>{
    const [,i,bar]=stops[roadKeys.indexOf(id)]
    return adapter.permit(d,i,bar-d.s-d.half-.59,time)??false
   },
   forecast:elapsed=>c.window(id,elapsed),
   transition(event,h){
    if(event==='waiting'||event==='entered'&&!tracked.has(h)){
     const reverse=h.route?.sections[h.index]?.reverse
     const t=ticket(c,id,h.request.actor+'@'+h.generation,'navigation',reverse?-1:1)
     tracked.set(h,t)
     if(walks.includes(id))c.call(id,t)
    }
    const t=tracked.get(h)
    if(!t)return
    if(event==='entered'&&walks.includes(id))c.observe(t,id,true)
    if(event==='cleared'){if(walks.includes(id))c.observe(t,id,false);tracked.delete(h)}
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
 const committed=new WeakMap<Driver,boolean>()
 const active=new Map<Driver,{id:string,t:Ticket,turn:boolean}>()
 const arms=new Map<number,{index:number,station:number,id:string}>(stops.map(([lane,index,station],i)=>[lane,{index,station,id:roadKeys[i]}] as const))
 let before:Phase|undefined,endTime=0
 function timeAt(time:number){
  if(!before||time>=endTime-1e-8||time<endTime-.401)return c.phase
  const at=c.phase.instant-Math.round((endTime-time)*1000)
  if(at<=before.instant)return before
  const sample={...before,calls:{...before.calls}}
  advance(sample,at,c.locks())
  return sample
 }
 function permit(d:Driver,index:number,gap:number,time:number){
  const arm=arms.get(d.lane.index)
  if(!arm||arm.index!==index)return
  if(active.has(d))return true
  const turning=d.turn?.to===16
  const allowed=c.permit(arm.id,gap,d.velocity,turning,timeAt(time))===true
  committed.set(d,allowed)
  return allowed
 }
 function observe(drivers:Driver[]){
  for(const [d,{t,id,turn}] of active){
   const arm=arms.get(d.lane.index)
   const remaining=arm?.id===id?arm.station+(d.lane.index===17?17:32)-d.s:
    turn&&d.lane.index===16?15-d.s:id===roadKeys[4]&&d.lane.index===9?906-d.s:-Infinity
   if(remaining< -d.half||!drivers.includes(d)&&!traffic?.isDistant(d)){
    c.observe(t,id,false);active.delete(d)
   }
  }
  for(const d of drivers){
   const arm=arms.get(d.lane.index)
   if(!arm||active.has(d)||d.s+d.half<arm.station||d.s-d.half>arm.station+32)continue
   // A car that has joined lane 9 downstream of the intersection has no second entry.
   if(d.lane.index===9&&d.s>=903.31)continue
   const t=ticket(c,arm.id,String(d.id),'traffic'),turn=d.turn?.to===16
   if(c.observe(t,arm.id,true,c.tick,turn,committed.get(d)))active.set(d,{id:arm.id,t,turn})
  }
 }
 return {permit,observe,frame(p:Phase|undefined,time:number){before=p;endTime=time},reset(){active.clear();before=undefined}}
}
// Observe only the surveyed walk band on the supporting ground. Never gate
// movement input or count a stationary player on the sidewalk as a request.
export function contacts(ctx:Context,c:Controller,traffic?:Traffic){
 const bars=stops.map(([row,i],k)=>{
  const lane=traffic?.lanes[row]
  if(!lane)return
  const s=lane.line.stops[i][0],[x,z]=lane.at(s),a=lane.headings[lane.find(s)]
  return {x,z,u:-Math.sin(a),v:-Math.cos(a),id:roadKeys[k]}
 })
 let driving:Ticket|undefined,previous=-1
 function carContact(){
  const car=traffic?.playerCar
  const near=car&&Math.abs(car.x-464)<52&&Math.abs(car.z+227)<52&&
   Math.abs(car.y-ctx.plan.floor(car.x,car.z))<1.5
  if(driving){
   const bar=bars[previous]!
   if(near){
    const x=car.x-bar.x,z=car.z-bar.z
    // Retain the approach while turning, even if the tangent has changed.
    if(x*bar.u+z*bar.v>=-lengths[car.body]&&Math.hypot(x,z)<=32+lengths[car.body])return
   }
   c.observe(driving,bar.id,false);driving=undefined
  }
  if(!near)return
  for(const [i,bar] of bars.entries()){
   if(!bar||-Math.sin(car.a)*bar.u-Math.cos(car.a)*bar.v<.75)continue
   const x=car.x-bar.x,z=car.z-bar.z,along=x*bar.u+z*bar.v
   if(Math.abs(x*bar.v-z*bar.u)>1.62||along< -lengths[car.body]||along>30)continue
   previous=i;driving=ticket(c,bar.id,'player-car','drive')
   c.observe(driving,bar.id,true)
   return
  }
 }
 const active=new Map<string,Ticket>()
 return ()=>{
  carContact()
  const {player:p,physics}=ctx
  const ground=Math.abs(p.x-464)<26&&Math.abs(p.z+227)<26&&!traffic?.playerCar&&!physics.current&&!physics.riding&&Math.abs(ctx.plan.floor(p.x,p.z)-p.y)<.55
  for(const [i,[,,x,z,u,v]] of stages.entries()){
   const id=walks[i],prior=active.get(id),length=c.plan.times[i].length
   const along=((p.x-x)*(u-x)+(p.z-z)*(v-z))/length
   const side=Math.abs((p.x-x)*(v-z)-(p.z-z)*(u-x))/length
   const inside=ground&&side<=1.125+.3&&along>=(prior?-.3:.3)&&along<=length+(prior ? .3 : -.3)
   if(inside&&!prior){
    const t=ticket(c,id,'player/'+id,'physics',along<length/2?1:-1)
    if(c.observe(t,id,true))active.set(id,t)
   }else if(!inside&&prior){
    c.observe(prior,id,false);active.delete(id)
   }
  }
 }
}
