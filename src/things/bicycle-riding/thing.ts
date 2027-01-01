import {BicycleFleet} from './fleet.ts'
import type {Crowd} from '../../crowd.ts'
import {recover,frameAt} from './road.ts'
import {accepts,groundedSave,snapshot,restore} from './save.ts'
import {roll} from '../ground-material-behaviour/rolling.ts'
import type {Patch} from './contact.ts'
import type {Thing} from '../feature-modules/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {BicycleService,type Profile,type Levels} from './index.ts'
import type {Cycles} from '../../cycles.ts'

type Seats=ReturnType<typeof occupancy>
type Binding=Parameters<BicycleFleet['bindRide']>
export class CityBicycles extends BicycleFleet{
 constructor(private cycles:Cycles,private seats:Seats,private signal:AbortSignal){super()}
 get rider(){return this.signal.aborted?undefined:this.cycles.bike}

 // Trip demand and vehicle access stay with the caller. Pin the borrowed
 // resident rig to its current identity, even if the crowd reuses its slot.
 bindResident(handle:Binding[0],resident:Crowd['selected'][number],controller:Binding[2]){
  const actor='city/'+resident.id,person=resident.actor?.person,body=person?.body
  const available=()=>!!person&&!!body&&!body.released&&!body.controlled&&!resident.seat&&
   resident.actor?.id===resident.id&&person.body===body&&!this.signal.aborted&&controller.authorized()
  const move={id:handle.id,actor,place:'driver',passage:'saddle',exit:false}
  const hold=this.seats.reserve(move,available)
  if(!hold||!this.seats.commit(hold,available))throw Error('Unavailable resident saddle')
  const leave=()=>{
   const exit=this.seats.reserve({...move,exit:true},()=>true)
   if(exit)this.seats.commit(exit,()=>true)
  }
  try{
   return this.bindRide(handle,actor,{...controller,external:false,
    authorized:()=>available()&&this.seats.occupant(actor)?.id===handle.id,
    release:()=>{leave();controller.release?.()}})
  }catch(error){leave();throw error}
 }
}
export const probes=new WeakMap<Cycles,ReturnType<typeof probe>>()
function probe(c:Cycles,crowd:Crowd,fleet:CityBicycles,seats:ReturnType<typeof occupancy>,racks:()=>number){
 let serial=0,actor='',release:(()=>void)|undefined,unpolicy:(()=>void)|undefined
 let handle={id:vehicleId('cycles','0'),generation:0}
 let rig:Cycles['actor']|undefined
 const data=c.phys.plan.data
 const track=()=>fleet.readRide(handle.id)?.track?.offsets??[]
 const resident=(speed=0,profile:Profile='road',resumePose=false)=>{
  release?.()
  const person=crowd.selected.filter(r=>r.actor?.person.body&&!r.actor.person.body.controlled&&!r.seat).sort((a,b)=>a.id-b.id)[0]
  if(!person)throw Error('No ready resident')
  rig=person.actor!.person;actor='city/'+person.id
  handle={id:handle.id,generation:fleet.nextGeneration(handle.id)}
  if(!resumePose){
   v.at.set(830.36,325.4);v.yaw=-2.450673538;c.speed=speed
   c.bike.gear=speed>=.65*rows[profile].v?3:speed>=.37*rows[profile].v?2:1
  }
  release=fleet.bindResident(handle,person,{generation:handle.generation,
   frame:profile==='rental'?'powered':profile,ride:c,authorized:()=>true,clearance:()=>[]})
  fleet.route(handle,data.streets.find(s=>s.type==='bike'&&s.name?.includes('Laurel')&&s.w===3.892))
  return actor
 }
 const send=(input:Levels,hop=false,h=handle)=>fleet.command(h,actor,++serial,c.bike.ticks+1,input,{hop})
 const neutral={pedal:0,brake:0,steer:0}
 let resume:(()=>boolean)|undefined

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
  release?.();release=undefined;actor='';rig=undefined;unpolicy?.();levels=neutral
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
 return {read,reset,place,resident,track,
  compare:()=>({bindings:fleet.census(),rig:rig?.group.visible,student:c.actor.group.visible}),
  present(){
   if(!rig)return
   c.active=0;c.mounted=true;c.sync();c.draw();c.actor.group.visible=false
   c.poseRider(rig,c.root.getObjectByName('bike')!,false,c.bike)
   c.active=-1;c.mounted=false
  },
  policy:(assist:boolean,allowed=true,maximum=5.55)=>{unpolicy?.();unpolicy=fleet.bindPolicy('bench',()=>({assist,allowed,maximum}))},
  suspend:()=>{const stale=fleet.suspend(handle);resume=fleet.suspend(handle);return stale?.()},
  resume:()=>resume?.(),
  close:()=>{fleet.route(handle);return {provider:'multi-use-trails absent',invalidated:!fleet.readRide(handle.id)?.track}},
  restart(){
   const old=handle,speed=c.speed,profile=c.bike.profile
   release?.();release?.();resident(speed,profile,true)
   return send(neutral,false,old)
  },
  census:()=>({racks:racks(),tiles:data.tiles.length,bike:data.streets.filter(s=>s.type==='bike').length,
   foot:data.streets.filter(s=>s.type==='foot').length,bindings:fleet.census(),seats:seats.manifest(handle.id)}),
  trace:()=>trace.slice(),settled:async()=>!!c.actor.bones.Head&&!!c.bars,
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
  commands:(input:Levels,hop=false)=>{
   levels=input
   if(actor)return send(input,hop)
   if(hop)c.bike.hop(c.speed)
  },
  advance:(seconds:number,hz=60)=>{
   for(let i=0;i<Math.round(seconds*hz);i++)
    if(actor)c.bike.advance(1/hz,()=>fleet.tick())
    else c.ride(1/hz,{bicycle:levels,forward:0,right:0,run:false,jump:false})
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
  // Loopback-only control for the paired render-cost measurement.
  if('__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&
   new URLSearchParams(location.search).has('without-bicycle'))return {}
  c.groundMaterials=ctx.get('ground-material-behaviour')
  restore(c,ctx.saved)
  const grounded=groundedSave(c)
  c.checkpoint=ctx.checkpoint
  ctx.sound.bicycle=()=>c.active===0?{car:c.p,speed:c.speed,sample:roll(c.bike.wheels,c.speed)}:undefined
  ctx.onCleanup(()=>{c.groundMaterials=undefined;c.checkpoint=()=>{};ctx.sound.bicycle=undefined})
  const seats=ctx.get<ReturnType<typeof occupancy>>('vehicle-framework')
  const fleet=new CityBicycles(c,seats,ctx.signal)
  c.bicyclePolicy=()=>fleet.policy(id,c)
  ctx.onCleanup(()=>{fleet.stop();c.bicyclePolicy=undefined})
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const id=vehicleId('cycles','0')
  let leave:(()=>void)|undefined
  function transfer(exit:boolean){
   if(exit){leave?.();leave=undefined}
   else{
    const generation=fleet.nextGeneration(id)
    leave=fleet.bindRide({id,generation},'player',{generation,frame:'powered',ride:c!,external:true,load:c!.resident.inventory.bagKg,
     authorized:()=>seats.occupant('player')?.id===id,clearance:()=>c!.people()})
   }
   return true
  }
  c.saddle=(exit,forced=false)=>{
   if(!exit&&fleet.readRide(id))return false
   const hold=seats.reserve({id,actor:'player',place:'driver',passage:'saddle',exit},()=>true)
   if(!hold)return false
   if(forced)return seats.commit(hold,()=>true)&&transfer(exit)
   const token=activity.begin(exit?'exit':'enter',{owner:'transport',target:id,speed:c.speed})
   if(token&&activity.commit(token,{finish:true,support:exit?null:{id,role:'rider'},effect:()=>seats.commit(hold,()=>true)}))return transfer(exit)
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
   fleet.tick()
   if(c.bike.fallen)recover(c)
   else if(c.active===0&&c.rideInput){
    grounded.beforeStep()
    const input=c.rideInput
    if(input.bicycle)fleet.player(id,c,input.bicycle,bicycle=>c.ride(1/120,{...input,bicycle}))
    else c.ride(1/120,input)
   }
  }))
  // A car or a blow can take the rider without the bike hitting anything.
  // A crash has already left the saddle by the time it is reported here.
  ctx.onCleanup(physics.on('down',e=>{if(e.a.id==='player')c.thrown()}))
  const previous=ctx.controls.onClear
  ctx.controls.onClear=()=>{previous?.();c.bike.lifting=0;if(c.active===0)c.bike.stop()}
  ctx.onCleanup(()=>{ctx.controls.onClear=previous})
  if('__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)){
   const qa=probe(c,ctx.people,fleet,seats,()=>hosts.get(ctx.city)!.site.parking.bikes.size),people=c.people
   probes.set(c,qa)
   ctx.onCleanup(registerCapture(ctx.id,{
    observe(){
     const state=qa.read()
     return {...state,sound:{...state.sound,skid:state.sound.skid??null}}
    },
    ready:async()=>{await qa.settled()}
   }))
   ctx.onCleanup(()=>{probes.delete(c);c.people=people;c.landingBlocked=()=>false;c.bike.onSolve=undefined;c.bike.bench=false})
  }
  return {save:grounded.save,service:fleet}
 }
} satisfies Thing
