import {recover,frameAt} from './road.ts'
import {accepts,snapshot,restore} from './save.ts'
import {roll} from '../ground-material-behaviour/rolling.ts'
import type {Patch} from './contact.ts'
import type {Thing} from '../feature-modules/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {BicycleService,type Profile,type Levels} from './index.ts'
import type {Cycles} from '../../cycles.ts'

export const probes=new WeakMap<Cycles,ReturnType<typeof probe>>()
function probe(c:Cycles){
 const v=c.vehicles[0],p=c.p
 const trace:unknown[]=[]
 const read=()=>({tick:c.bike.ticks,x:v.at.x,z:v.at.y,yaw:v.yaw,speed:c.speed,d:c.distance,
  gear:c.bike.gear,rpm:c.bike.rpm,phase:c.bike.phase,roll:v.roll,lean:c.bike.lean,bar:c.bike.bar,
  wheels:c.bike.wheels.map(w=>w.read()),sound:roll(c.bike.wheels,c.speed),offset:c.bike.offset,
  air:c.bike.air,height:c.bike.height,fallen:c.bike.fallen,lifting:c.bike.lifting,
  recovered:c.bike.fallTicks>48,events:c.bike.events.slice(),
  mounted:c.mounted,lease:c.resident.lease,helmet:c.helmet,cents:c.resident.cents,charge:c.charge})
 let levels:Levels={pedal:0,brake:0,steer:0}
 const reset=()=>{
  if(c.active===0)c.saddle(true,true)
  c.rideInput=undefined
  c.bike=new BicycleService()
  trace.length=0
  c.bike.onSolve=()=>trace.push(read())
  c.people=()=>[]
  c.landingBlocked=()=>false
  c.active=-1;c.mounted=c.helmet=c.resident.lease=false;c.available=true
  c.distance=c.speed=c.steering=v.roll=0
  c.charge=100
  v.at.set(255.031,-244.709);c.face(v,0,0);c.changed()
 }
 const place=(speed=0,profile:Profile='road')=>{
  v.at.set(830.36,325.40);v.yaw=-2.450673538
  if(!c.saddle(false,true))throw Error('Unoccupied saddle required')
  c.active=0;c.mounted=c.helmet=true;c.speed=speed
  c.resident.lease=true;c.resident.started=p.elapsed
  c.bike.profile=profile
  c.bike.gear=speed>=.65*rows[profile].v?3:speed>=.37*rows[profile].v?2:1
  c.sync();c.chase.place(v.yaw,.35);c.changed()
 }
 return {read,reset,place,trace:()=>trace.slice(),settled:async()=>!!c.actor.bones.Head&&!!c.bars,
  camera:()=>({yaw:c.chase.yaw,eye:c.chase.camera.position.toArray()}),
  profile:(name:Profile)=>c.bike.profile=name,
  pin(name:string){
   c.bike.bench=name==='bench'
   c.people=()=>name==='person'?[{x:v.at.x,y:p.y,z:v.at.y}]:[]
   c.landingBlocked=side=>name==='blocked'||name==='right'&&side===1
  },
  patches:(front:Patch,rear=front)=>{c.bike.patches=[front,rear]},
  obstacle:(distance?:number,height=3)=>{c.bike.obstacle=distance===undefined?undefined:{distance,height}},
  interrupt:()=>c.bike.stop(),
  snapshot:()=>snapshot(c),restore:(data:unknown)=>restore(c,data),
  left(locked=false){
   c.bike.locked=locked
   const x=v.at.x-Math.cos(v.yaw),z=v.at.y+Math.sin(v.yaw)
   p.teleport(x,c.phys.height(x,z),z,v.yaw-Math.PI/2);c.chase.place(p.heading,.35);c.changed()
  },
  commands:(input:Levels)=>levels=input,
  advance:(seconds:number,hz=60)=>{
   for(let i=0;i<Math.round(seconds*hz);i++)
    c.ride(1/hz,{bicycle:levels,forward:0,right:0,run:false,jump:false})
   return read()
  }}
}
import {rows} from './index.ts'
import type {occupancy} from '../vehicle-framework/occupancy.ts'
import {vehicleId} from '../vehicle-framework/carrier.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
export default {
 id:'bicycle-riding',version:1,accepts,requires:['vehicle-framework','character-animation','player-activity-state','physics-and-ragdoll','ground-material-behaviour'],
 setup(ctx){
  const c=hosts.get(ctx.city)?.cycles
  if(!c)return {}
  c.groundMaterials=ctx.get('ground-material-behaviour')
  restore(c,ctx.saved)
  let safe=snapshot(c)
  c.checkpoint=ctx.checkpoint
  ctx.sound.bicycle=()=>c.active===0?{car:c.p,speed:c.speed,sample:roll(c.bike.wheels,c.speed)}:undefined
  ctx.onCleanup(()=>{c.groundMaterials=undefined;c.checkpoint=()=>{};ctx.sound.bicycle=undefined})
  const seats=ctx.get<ReturnType<typeof occupancy>>('vehicle-framework')
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const id=vehicleId('cycles','0')
  c.saddle=(exit,forced=false)=>{
   const hold=seats.reserve({id,actor:'player',place:'driver',passage:'saddle',exit},()=>true)
   if(!hold)return false
   if(forced)return seats.commit(hold,()=>true)
   const token=activity.begin(exit?'exit':'enter',{owner:'transport',target:id,speed:c.speed})
   if(token&&activity.commit(token,{finish:true,support:exit?null:{id,role:'rider'},effect:()=>seats.commit(hold,()=>true)}))return true
   seats.cancel(hold)
   if(token)activity.cancel(token,'saddle unavailable')
   return false
  }
  if(c.active===0)c.saddle(false,true)
  ctx.onCleanup(()=>{c.saddle=()=>false})
  // Keep the existing ground spray pool and motorcycle reader. During a
  // slide it needs the actual wheel centres, and in flight neither is down.
  const prior=ctx.physics.cycle
  ctx.physics.cycle=()=>{
   const at=prior?.()
   if(c.active!==0||!at)return at
   if(c.bike.air)return
   return {...at,...frameAt(at.x,at.z,at.yaw,c.bike.offset)}
  }
  ctx.onCleanup(()=>{ctx.physics.cycle=prior})
  const physics=ctx.physics.bodies!
  // Only spend motion, charge and crank phase on committed solver ticks.
  ctx.onCleanup(physics.afterStep(()=>{
   if(c.bike.fallen)recover(c)
   else if(c.active===0&&c.rideInput)c.ride(1/120,c.rideInput)
  }))
  const previous=ctx.controls.onClear
  ctx.controls.onClear=()=>{previous?.();c.bike.lifting=0;if(c.active===0)c.bike.stop()}
  ctx.onCleanup(()=>{ctx.controls.onClear=previous})
  if('__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)){
   const qa=probe(c),people=c.people
   probes.set(c,qa)
   ctx.onCleanup(registerCapture(ctx.id,{observe:qa.read,ready:async()=>{await qa.settled()}}))
   ctx.onCleanup(()=>{probes.delete(c);c.people=people;c.landingBlocked=()=>false;c.bike.onSolve=undefined;c.bike.bench=false})
  }
  return {save(){if(!c.bike.air)safe=snapshot(c);return safe},service:{get rider(){return ctx.signal.aborted?undefined:c.bike}}}
 }
} satisfies Thing
