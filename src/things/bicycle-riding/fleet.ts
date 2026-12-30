import {rows,type Profile,type Levels} from './index.ts'
import {frameAt,solve,unrestricted,type Ride,type Policy} from './road.ts'

import type {Line} from '../../data.ts'

// A planner supplies the actual active link. Project each contact onto its
// finite polyline for diagnostics only. Never pull a wheel onto the path.
function track(r:Ride,line:Line){
 const v=r.vehicles[0],b=r.bike,half=b.wheelbase/2,pose=frameAt(v.at.x,v.at.y,v.yaw,b.offset,half)
 const offsets=[half,-half].map(d=>{
  const x=pose.x-d*Math.sin(pose.yaw),z=pose.z-d*Math.cos(pose.yaw)
  let nearest=Infinity
  for(let i=1;i<line.p.length;i++){
   const [a,b]=line.p[i-1],[u,w]=line.p[i],dx=u-a,dz=w-b
   const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   nearest=Math.min(nearest,Math.hypot(x-a-dx*t,z-b-dz*t))
  }
  return nearest
 })
 return Object.freeze({name:line.name,width:line.w,permission:'unknown',offsets:Object.freeze(offsets)})
}
type Frame={id:string,profile:Profile,mass:number,wheelbase:number,radii:[number,number],fixed?:boolean,single?:boolean,highLift?:boolean}
type Handle={id:string,generation:number}
type Controller={load?:number,external?:boolean,generation:number,frame:string,ride:Ride,authorized:()=>boolean,clearance:()=>{x:number,y:number,z:number}[],
 commit?:(state:State)=>void,release?:()=>void,remote?:(state:State)=>void}
const neutral=()=>({pedal:0,brake:0,steer:0})
type Entry={handle:Handle,actor:string,controller:Controller,serial:number,levels:Levels,hop:boolean,page:number,pending:boolean,
 frame:Frame,route?:Line,last?:State,remove:()=>void}
type State=ReturnType<typeof sample>
function sample(e:Entry,assisted=false,previous?:{tick:number,distance:number,speed:number,air:boolean}){
 const r=e.controller.ride,b=r.bike,v=r.vehicles[0]
 const dt:number=previous?(b.ticks-previous.tick)/120:0
 const accepted:number=previous&&dt>0?Math.max(0,r.distance-previous.distance):0
 return Object.freeze({...e.handle,actor:e.actor,serial:e.serial,tick:b.ticks,seconds:b.ticks/120,
  acceleration:dt&&previous?(r.speed-previous.speed)/dt:0,load:e.controller.load??0,
  groundedMetres:previous?.air===true?0:accepted,poweredMetres:assisted?accepted:0,
  support:b.air?null:b.wheels[0].feel.part,transmission:b.single?'single':'automatic',
  x:v.at.x,y:b.height,z:v.at.y,yaw:v.yaw,speed:r.speed,vertical:b.vertical,gear:b.gear,rpm:b.rpm,phase:b.phase,
  lean:b.lean,bar:b.bar,distance:r.distance,charge:r.charge,assisted,route:e.route?.name,track:e.route?track(r,e.route):undefined,air:b.air,fallen:b.fallen,
  mass:b.mass??rows[b.profile].mass,chain:b.chain,wheels:Object.freeze(b.wheels.map(w=>Object.freeze({...w.read(),flat:w.flat,brake:w.brake})))})
}
function unique<T>(map:Map<string,T>,id:string,value:T){
 if(!id||map.has(id))throw Error('Duplicate or empty bicycle registration')
 map.set(id,value)
 return ()=>{if(map.get(id)===value)map.delete(id)}
}
export class BicycleFleet {
 private profiles=new Map<string,Frame>()
 private policies=new Map<string,(id:string,ride:Ride)=>Partial<Policy>|undefined>()
 private rides=new Map<string,Entry>()
 private listeners=new Set<(event:State&{name:string,value:number})=>void>()
 private generations=new Map<string,number>()
 private closed=false
 nextGeneration(id:string){return (this.generations.get(id)??0)+1}

 constructor(){
  for(const id of ['road','cargo','hybrid','folder','kids','fat','bmx','mountain','fixie','powered']){
   const profile=id==='road'||id==='cargo'?id:id==='powered'?'rental':'hybrid'
   this.registerProfile({id,profile,mass:rows[profile].mass,wheelbase:1.14,radii:[.35,.35],
    fixed:id==='fixie',single:id==='fixie',highLift:id==='bmx'||id==='mountain'})
  }
 }
 registerProfile(row:Frame){
  if(this.closed||!Object.hasOwn(rows,row.profile)||row.radii.length!==2||row.mass<20||row.mass>500||
   ![row.mass,row.wheelbase,...row.radii,rows[row.profile].v].every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid frame')
  const frame=structuredClone(row)
  Object.freeze(frame.radii)
  return unique(this.profiles,row.id,Object.freeze(frame))
 }
 profileFor(id:string){return this.rides.get(id)?.frame??this.profiles.get(id)??null}
 readRide(id:string){return this.rides.get(id)?.last??null}
 subscribeRide(fn:(event:State&{name:string,value:number})=>void){
  this.listeners.add(fn);return ()=>this.listeners.delete(fn)
 }
 bindPolicy(owner:string,reader:(id:string,ride:Ride)=>Partial<Policy>|undefined){
  return unique(this.policies,owner,reader)
 }
 policy(id:string,ride:Ride){
  let result:Policy|undefined
  for(const reader of this.policies.values()){
   const p=reader(id,ride)
   if(!p)continue
   result??={...unrestricted}
   if(p.allowed===false)result.allowed=false
   if(p.assist===false)result.assist=false
   if(Number.isFinite(p.maximum))result.maximum=Math.min(result.maximum,Math.max(0,p.maximum!))
   if(Number.isFinite(p.throttle))result.throttle=Math.max(result.throttle??0,Math.min(1,p.throttle!))
  }
  return result
 }
 bindRide(handle:Handle,actor:string,controller:Controller){
  const frame=this.profiles.get(controller.frame),{id,generation}=handle,b=controller.ride.bike
  if(this.closed||!frame||!id||!actor||this.rides.has(id)||!Number.isSafeInteger(generation)||generation!==(controller.generation)||
   generation<=(this.generations.get(id)??0)||b.locked||b.fallen&&!controller.external||b.wheels.length!==2||
   [...this.rides.values()].some(e=>e.actor===actor||e.controller.ride.bike===b)||!controller.authorized())throw Error('Unavailable ride')
  if(!controller.external)Object.assign(b,{profile:frame.profile,mass:frame.mass,highLift:!!frame.highLift,single:!!frame.single,fixed:!!frame.fixed,
   wheelbase:frame.wheelbase,radii:frame.radii})
  if(!controller.external&&b.single)b.gear=2
  const remove=()=>{
   if(this.rides.get(id)!==entry)return
   this.rides.delete(id);controller.release?.()
   if(!b.fallen)this.emit(entry,'dismounted')
  }
  const entry:Entry={handle:{...handle},actor,controller,frame,serial:0,levels:neutral(),hop:false,pending:false,page:0,remove}
  this.generations.set(id,generation);this.rides.set(id,entry)
  entry.last=sample(entry);this.emit(entry,'mounted')
  return remove
 }
 private emit(e:Entry,name:string,value=0){
  const event=Object.freeze({...e.last!,name,value})
  for(const fn of this.listeners)try{fn(event)}catch(error){console.warn('Bicycle listener',error)}
 }
 private current(h:Handle){
  const e=this.rides.get(h.id)
  return e?.handle.generation===h.generation?e:undefined
 }
 command(h:Handle,actor:string,serial:number,tick:number,levels:Levels,edges:{hop?:boolean,exit?:boolean}={}){
  const e=this.current(h)
  if(!e||e.actor!==actor||e.pending||!Number.isSafeInteger(serial)||serial<=e.serial||tick!==e.controller.ride.bike.ticks+1||
   ![levels.brake,levels.pedal,levels.throttle??0,Math.abs(levels.steer)].every(n=>Number.isFinite(n)&&n>=0&&n<=1))
   return {accepted:false,serial,reason:'stale or invalid'}
  if(e.controller.external&&(edges.exit||edges.hop))return {accepted:false,serial,reason:'use transport controls'}
  e.serial=serial;e.levels={...levels};e.hop||=!!edges.hop
  if(edges.exit&&!e.controller.external){
   const r=e.controller.ride
   if(r.speed>.55)r.bike.stop()
   else if(!r.bike.air&&e.controller.authorized()){e.remove()}
  }
  return {accepted:true,serial}
 }
 suspend(h:Handle){
  const e=this.current(h)
  if(!e)return
  e.pending=true;e.levels=neutral();e.hop=false;e.controller.ride.bike.cancel()
  const page=++e.page
  return ()=>{if(!e.pending||this.current(h)!==e||page!==e.page||!e.controller.authorized())return false
   e.pending=false;return true}
 }
 evict(h:Handle){
  const e=this.current(h)
  if(!e)return
  if(!e.controller.remote)return this.suspend(h)
  e.remove();e.controller.remote(e.last!)
 }
 route(h:Handle,line?:Line){
  const e=this.current(h)
  if(!e||line&&(line.type!=='bike'||line.p.length<2||!(line.w>0)))return false
  e.route=line;e.last=sample(e)
  this.emit(e,line?'route':'invalidated')
  return true
 }
 // The legacy player owns camera, saddle and fall transitions. Publish its
 // committed step on the same stream without scheduling a second solve.
 player(id:string,ride:Ride,levels:Levels,step:(input:Levels)=>void){
  const e=this.rides.get(id)
  if(!e||e.controller.ride!==ride||!e.controller.external)return step(levels)
  if(e.pending)return
  if(!this.command(e.handle,e.actor,e.serial+1,ride.bike.ticks+1,levels).accepted)return
  const b=ride.bike,last=b.events.at(-1),gear=b.gear,charge=ride.charge
  step(e.levels)
  if(e.last?.tick!==b.ticks)this.publish(e,last,gear,charge)
 }
 private publish(e:Entry,last:Ride['bike']['events'][number]|undefined,gear:number,charge:number){
  const r=e.controller.ride,b=r.bike
  e.last=sample(e,r.charge<charge,e.last)
  e.controller.commit?.(e.last)
  if(gear!==b.gear)this.emit(e,'shift',b.gear)
  for(const event of b.events.slice(last?b.events.indexOf(last)+1:0))this.emit(e,event.name,event.value)
  this.emit(e,'solved')
 }
 tick(){
  if(!this.rides.size)return
  for(const e of [...this.rides.values()]){
   if(e.controller.external)continue
   if(e.pending||!this.current(e.handle))continue
   const c=e.controller,r=c.ride,b=r.bike
   if(!c.authorized()){this.suspend(e.handle);continue}
   const last=b.events.at(-1),gear=b.gear,charge=r.charge
   if(e.hop)b.hop(r.speed)
   e.hop=false
   const ok=solve(r,e.levels,c.clearance(),()=>{b.fall(b.lean);r.speed=0;return false},false,this.policy(e.handle.id,r))
   if(!ok)e.remove()
   this.publish(e,last,gear,charge)
  }
 }
 census(){return [...this.rides.values()].map(e=>e.last)}
 stop(){
  this.closed=true
  for(const e of this.rides.values())e.remove()
  this.policies.clear();this.listeners.clear()
 }
}
