import type {Pose,Profile} from '../navigation/index.ts'
import {fits} from '../navigation/search.ts'
import {integer,key} from '../game-clock/calendar.ts'
import {validPose} from './route.ts'

export const classes=['police','fire','ambulance','plow','garbage','courier','repair'] as const
export type Unit={
 id:string,kind:typeof classes[number],pose:Pose,profile:Profile,yaw?:number,vehicle?:string,
 crew:string[],passengers?:string[],load?:string[],seats:number,capacity:number,
 depot?:string,shift?:string,available?:boolean,wheelRadius?:number
}
export type Operator={source:string,generation:number,coverage:string[],units:Unit[],depots?:string[]}
// Lane coordinates increase with the source. A decreasing interval selects
// reverse travel. Offset is positive ahead of the vehicle, in travel metres.
export type Blade={support:string,row:number,from:number,to:number,offset:number,width:number,treatment:string}
export type Span={from:number,to:number,start:number,end:number,initial:boolean}
export type Call={
 id:string,pose:Pose,via?:Pose[],mode?:Profile['mode'],access?:string,serviceDate?:string,
 target?:string,revision?:number,operation?:string,durationMs?:number,payload?:unknown,
 blade?:Blade,interruption?:'pause'|'restart',release?:string[],preconditions?:unknown
}
export type Order={
 id:string,owner:string,generation:number,sequence:number,unit:string,issued:number,
 earliest:number,priority:number,calls:Call[],knowledge?:string[],returnTo?:Pose
}
export type WorkReceipt={
 id:string,owner:string,generation:number,sequence:number,call:number,unit:string,order:string,
 target:string,revision:number,instant:number,operation:string,serviceDate:string,delta:unknown,
 blade?:Blade,spans?:Span[],partial?:boolean
}
export type WorkTarget={revision:number,receipts:WorkReceipt[],state?:unknown,operations?:string[]}
export type WorkInput={unit:Unit,call:Call,instant:number,target:WorkTarget,spans?:Span[],partial?:boolean}
export type WorkAdapter={
 // Reads and draft functions must be pure. Only applyReceipt may write.
 // Return confirmed persisted IDs in receipts, even after a lost acknowledgement.
 readTarget:(target:string,through:number)=>WorkTarget
 validateWork:(input:WorkInput)=>string|undefined
 draftEffect:(input:WorkInput)=>unknown
 applyReceipt:(receipt:WorkReceipt)=>boolean
}
// The controller owns its private resources. Only this detached travel record crosses
// the boundary. Metres are cumulative for this order, never a per-frame delta.
export type Motion={wheel:number,brake:number,braking:boolean}
export type Report=Motion&{instant:number,tick:number,pose:Pose,metres:number,speed:number,yaw:number,
 pinned?:boolean}
export type UnitSnapshot={
 authority:'remote'|'live',occupied:string[],clearance?:[string,number][],motion?:Motion,
 id:string,owner:string,kind:Unit['kind'],order?:string,revision:number,
 status:'idle'|'planning'|'moving'|'waiting'|'suspended'|'working'|'arrived',
 instant:number,pose:Pose,metres:number,speed:number,remaining?:number,eta?:number,
 edge?:string,lane?:number,row?:number,yaw?:number,reason?:string,gate?:string,call:number,elapsedMs?:number,load?:string[],passengers?:string[]
}
export type Transition='workStarted'|'missed'|'completed'|'ownershipChanged'|'assigned'|'departed'|'waiting'|'resumed'|'invalidated'|'arrived'|'suspended'|'cancelled'|'failed'|'released'
export type Notice=UnitSnapshot&{event:Transition,receipt?:WorkReceipt}
export type Group={unit:Unit,state:UnitSnapshot}
export type Prepared={
 // Hidden until publish. Refresh also reconciles a committed time skip.
 publish:(group:Group)=>void
 refresh:(group:Group)=>void
 dispose:()=>void
}
export type LiveAdapter={
 stageLive:(group:Group,signal:AbortSignal)=>Prepared|Promise<Prepared>
 snapshotLive:(group:Group,tick:number)=>Report|undefined
 releaseLive:(group:Group)=>void
 // Read-only sweep test. Include sound and collision reach in the staging radius.
 reach?:number
 clear?:(group:Group)=>boolean
}
export type Adapter=(LiveAdapter|{stageLive?:never})&Partial<WorkAdapter>&{
 // This is a read-only decision, never a request for a real reservation.
 gate?:(gate:string,unit:string,instant:number,conditions?:import('../feature-modules/index.ts').Frame['local'])=>{open:boolean,recheck?:number}|undefined
}
export const identifier=(s:string)=>typeof s==='string'&&/^[A-Za-z0-9_.:-]+$/.test(s)
function unique(items:string[]){
 return Array.isArray(items)&&items.every(identifier)&&new Set(items).size===items.length
}
export const members=(u:Unit)=>[u.vehicle??u.id,...u.crew,...u.passengers??[],...u.load??[]]
export function validateManifest(owner:string,m:Operator){
 if(!identifier(owner)||!identifier(m.source)||!unique(m.coverage)||!unique(m.depots??[])||
  !Array.isArray(m.units)||!unique(m.units.map(u=>u.id)))throw Error('Invalid manifest')
 integer(m.generation,1,Number.MAX_SAFE_INTEGER)
 for(const u of m.units){
  if(!classes.includes(u.kind)||!Number.isFinite(u.yaw??0)||!validPose(u.pose)||!fits(Number.MAX_VALUE,u.profile)||
   !unique(u.profile.grants??[])||!unique(members(u))||!unique(u.crew)||!unique(u.passengers??[])||!unique(u.load??[])||
   u.vehicle!==undefined&&[...u.crew,...u.passengers??[],...u.load??[]].includes(u.id)||
   [u.profile.radius,u.profile.width,u.profile.length,u.wheelRadius].some(n=>n!==undefined&&(!(n>0)||n>Number.MAX_SAFE_INTEGER))||
   u.depot!==undefined&&!m.depots?.includes(u.depot)||u.profile.mode==='drive'&&!u.vehicle||
   u.available!==undefined&&typeof u.available!=='boolean')throw Error('Invalid unit')
  integer(u.seats,u.crew.length+(u.passengers?.length??0),Number.MAX_SAFE_INTEGER)
  integer(u.capacity,u.load?.length??0,Number.MAX_SAFE_INTEGER)
 }
}
export function validateOrder(o:Order,u:Unit){
 if(!identifier(o.id)||!identifier(o.owner)||o.unit!==u.id||!Array.isArray(o.calls)||!o.calls.length||
  !unique(o.calls.map(c=>c.id))||!unique(o.knowledge??[])||o.returnTo&&!validPose(o.returnTo))throw Error('Invalid order')
 integer(o.generation,1,Number.MAX_SAFE_INTEGER);integer(o.sequence,1,Number.MAX_SAFE_INTEGER)
 integer(o.issued);integer(o.earliest,o.issued);integer(o.priority,0,Number.MAX_SAFE_INTEGER)
 for(const c of o.calls){
  if(!validPose(c.pose)||c.via&&(!Array.isArray(c.via)||!c.via.every(validPose))||c.mode&&c.mode!==u.profile.mode||
    c.access&&!u.profile.grants?.includes(c.access))throw Error('Invalid call or access')
  if(c.operation!==undefined||c.blade||c.release||c.durationMs!==undefined){
   if(!identifier(c.operation!)||!identifier(c.target!)||c.revision===undefined||!c.serviceDate||
    c.interruption!==undefined&&!['pause','restart'].includes(c.interruption)||
    c.release&&(!unique(c.release)||c.blade))throw Error('Invalid work')
   const b=c.blade
   if(b&&(!b.support||typeof b.support!=='string'||!identifier(b.treatment)||!Number.isSafeInteger(b.row)||
    ![b.from,b.to,b.offset,b.width].every(Number.isFinite)||b.width<=0||b.from===b.to||c.durationMs))
    throw Error('Invalid directed work interval')
  }
  if(c.serviceDate!==undefined)key(c.serviceDate)
  if(c.durationMs!==undefined)integer(c.durationMs,0,Number.MAX_SAFE_INTEGER)
  if(c.revision!==undefined)integer(c.revision,0,Number.MAX_SAFE_INTEGER)
 }
}
