import {inRing,local} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import {laneKey,type Credential} from '../door-handling/lane.ts'
import type {DoorHandling} from '../door-handling/thing.ts'
import {ref} from '../localized-text-system/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {createSchedule} from './index.ts'

type Schedule=ReturnType<typeof createSchedule>
type Lane={at:{x:number,y:number,z:number,yaw:number}}|undefined
const lanes=[1,2].map(laneKey)
// Where the player stands relative to the PAC desk. Undefined until that part of the building has loaded.
export function located(ctx:Context,doors:DoorHandling){
 const pac=ctx.plan.layouts.find(l=>l.b.ref==='PAC')
 return (actor:string,site:string)=>{
  if(actor!=='player'||site!=='pac')return false
  const {x,y,z}=ctx.player,lane=doors.read(lanes[0]) as Lane
  if(lane&&Math.abs(y-lane.at.y)<2){
   const [u,v]=local(0,0,-lane.at.yaw,x-lane.at.x,z-lane.at.z)
   if(Math.abs(u)<8&&Math.abs(v)<12)return v<0
  }
  if(pac&&inRing(x,z,pac.b.p))return true
  return ctx.rooms.active?.l.b.ref==='SLC'&&!lane?undefined:false
 }
}
// Both pads ask the schedule on every tap and while a grant is open. A lane pass becomes
// a visit only when its own sensor reports an admitted crossing inwards.
export function attach(ctx:Context,doors:DoorHandling,clock:GameClock,schedule:Schedule){
 const off:(()=>void)[]=[]
 let serial=0
 const now=()=>clock.now().instant
 const command=(subject:string)=>({receipt:['lane',now(),++serial].join('/'),expected:schedule.snapshot().revision,instant:now(),actor:'',subject})
 const policy=(actor:string,key:string):Credential=>lanes.includes(key)?schedule.access(actor,'pac').credential:'missing'
 off.push(doors.authorize(policy))
 function explain(){
  const {reason}=schedule.access('player','pac')
  if(reason==='closed'){
   const next=schedule.opens('pac',now()),at=next&&clock.at(next.at)
   ctx.city.notify(!at?ref('warriors-athletics-schedule.entry.closed'):
    next.estimated?ref('warriors-athletics-schedule.entry.estimated',{date:at.date,time:at.minuteOfDay}):
     ref('warriors-athletics-schedule.entry.opens',{date:at.date,time:at.minuteOfDay}))
  }else if(reason==='membership'||reason==='expired'||reason==='revoked')ctx.city.notify(
   reason==='membership'?ref('warriors-athletics-schedule.entry.membership'):
   reason==='expired'?ref('warriors-athletics-schedule.entry.expired'):ref('warriors-athletics-schedule.entry.revoked'))
 }
 for(const key of lanes)off.push(doors.subscribe(key,e=>{
  const n=e as {event:string,actor?:string,side?:number,admitted?:boolean,reason?:string}
  if(n.event==='crossed'&&n.actor)schedule.cross({...command('pac'),actor:n.actor,side:n.side===1?1:-1,admitted:!!n.admitted})
  else if(n.event==='refusal'&&n.actor==='player'&&n.reason==='Access denied')explain()
 }))
 const find=located(ctx,doors)
 let checked=0
 return {
  // PAC has other ways out. Someone who used one is no longer inside.
  update(elapsed:number){
   if(elapsed<checked+1)return
   checked=elapsed
   if(schedule.visits('pac').some(v=>v.actor==='player')&&find('player','pac')===false)schedule.leave({...command('pac'),actor:'player'})
  },
  // The door system keeps one filter per callback, so each lane gets its own.
  watch:(fn:(notice:unknown)=>void)=>{const stop=lanes.map(key=>doors.subscribe(key,e=>fn(e)));return ()=>{for(const end of stop)end()}},
  stop(){for(const fn of off.splice(0).reverse())fn()}
 }
}
