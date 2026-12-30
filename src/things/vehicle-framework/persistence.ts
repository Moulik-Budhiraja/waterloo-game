import {Matrix4} from 'three'
import type {Car} from '../../stalls.ts'
import type {ConditionSave} from './condition.ts'

export function poseOf({x,y,z,a,coat,matrix,parking}:Car){
  const {half,len,top}=parking!
  return {x,y,z,a,coat,matrix:matrix.toArray(),half,len,top}
}
export type Pose=ReturnType<typeof poseOf>
export function parked(p:Pose,body:number,key:string):Car{
  const {x,y,z,a,coat,half,len,top}=p
  return {x,y,z,a,body,coat,matrix:new Matrix4().fromArray(p.matrix),parking:{key,half,len,top,walls:[]}}
}
export type Transfer={serial:number,source:boolean,ack:boolean,exit:boolean,pose:Pose}
export type RecordRow={id:string,alias:string,coat:number,condition:ConditionSave,stop:Pose|null,sequence:number,pending:Transfer|null}
export type Saved={generator:1,catalogue:1,units:RecordRow[],extensions:Record<string,unknown>}
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0
const vector=(v:number[],n:number)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
function pose(p:Pose){
  return !!p&&[p.x,p.y,p.z,p.a,p.coat].every(Number.isFinite)&&vector(p.matrix,16)&&
    [p.half,p.len,p.top].every(v=>Number.isFinite(v)&&v>0&&v<10)
}
function valid(c:ConditionSave){
  const {store:s,free:f,receipts:r}=c
  return count(c.revision)&&count(c.breaks)&&[c.supply,c.requested,c.rear].every(b=>typeof b==='boolean')&&
    ['off','running','starting','disabled','stalled'].includes(c.engine)&&
    (s.kind==='Wh'&&s.capacity===60000||s.kind==='petrol'&&s.capacity===50000)&&count(s.amount)&&s.amount<=s.capacity&&
    (s.isolated===undefined||typeof s.isolated==='boolean')&&
    (f===null||vector(f.position,3)&&vector(f.orientation,4)&&Math.abs(Math.hypot(...f.orientation)-1)<1e-5&&vector(f.velocity,3)&&vector(f.spin,3))&&
    Array.isArray(r)&&new Map(r).size===r.length&&r.every(([k,v])=>{
      const q=JSON.parse(v.signature),a=v.result
      return typeof k==='string'&&!!k&&count(v.serial)&&v.serial>0&&q.producer===k&&q.serial===v.serial&&
        count(a.revision)&&a.revision<=c.revision&&['accepted','unchanged','refused'].includes(a.status)&&
        (a.applied===undefined||Number.isSafeInteger(a.applied))&&(a.reason===undefined||typeof a.reason==='string')
    })
}
export function accepts(input:unknown){
  try{
    const s=input as Saved
    return s.generator===1&&s.catalogue===1&&!!s.extensions&&typeof s.extensions==='object'&&!Array.isArray(s.extensions)&&
      Array.isArray(s.units)&&new Set(s.units.map(u=>u.id)).size===s.units.length&&s.units.every(u=>{
        const t=u.pending
        return typeof u.id==='string'&&!!u.id&&typeof u.alias==='string'&&!!u.alias&&Number.isFinite(u.coat)&&valid(u.condition)&&
          (u.stop===null||pose(u.stop))&&count(u.sequence)&&(t===null||t.serial===u.sequence+1&&count(t.serial)&&
          [t.source,t.ack,t.exit].every(b=>typeof b==='boolean')&&pose(t.pose))
      })
  }catch{return false}
}
// CityState owns payment and access. Recovery never calls the payment path.
// A newly granted key is itself evidence of a committed entry across a crash.
export function reconcile(row:RecordRow,grant:boolean){
  const t=row.pending
  if(!t)return 'idle'
  if(t.source&&!grant)return 'conflict'
  row.pending=null
  if(!t.ack&&(t.exit||grant===t.source))return 'cancelled'
  row.stop=t.pose
  row.sequence=t.serial
  return 'completed'
}

// Driving.unstore is also the first half of entry, so normally it leaves
// the chassis alive until the next solver prepare. At final page release
// there may be no next tick (paused travel or immediate return).
export function evict(drive:import('../../driving.ts').Driving,car:Car){
  if(drive.car===car||!drive.unstore(car))return false
  const cars=drive.phys.bodies?.cars
  if(cars?.owns(car))cars.prepare(0)
  return true
}
