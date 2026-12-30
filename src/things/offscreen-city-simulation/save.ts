import {validate} from '../feature-modules/storage.ts'
import {integer} from '../game-clock/calendar.ts'
import {identifier,members,validateOrder,validateManifest,type Order,type Unit,type UnitSnapshot} from './types.ts'
import {receiptID,operationKey,type Journal} from './work.ts'
import type {Blade,Span} from './types.ts'
import {validPose} from './route.ts'

export type SavedUnit={unit:Unit,state:UnitSnapshot,target:number,departed:boolean,spans?:Span[],cancelAt?:number,cancelling?:boolean,cancelSent?:boolean,replan?:string}
export type SavedOwner={owner:string,source:string,generation:number,orders:Order[],units:SavedUnit[],journal?:Journal}
export type Saved={owners:SavedOwner[]}

function directed(blade:Blade|undefined,spans:Span[],instant:number){
 if(!blade||!Array.isArray(spans))return false
 const dir=Math.sign(blade.to-blade.from)
 let time=0
 for(const [i,p] of spans.entries()){
  if(p.initial!==(i===0)||![p.start,p.end,p.from,p.to].every(Number.isFinite)||
   p.start<time-.001||p.end<p.start||p.end>instant+.001||
   dir*(p.from-blade.from)<-1e-7||dir*(p.to-blade.to)>1e-7||
   (i?dir*(p.to-p.from)<=0:p.to!==p.from||p.end!==p.start))return false
  time=p.end
 }
 return true
}

export function reserved({orders,units}:SavedOwner){
 const list:[string,string][]=[]
 const lookup=new Map(orders.map(o=>[o.id,o]))
 for(const {state:s} of units){
  if(!s.order||s.status==='arrived'||s.status==='idle'||!orders.length)continue
  const o=lookup.get(s.order)!
  const todo=o.calls.slice(s.call-Number(s.elapsedMs!==undefined)).filter(c=>c.operation)
  for(const key of new Set(todo.map(operationKey)))list.push([key,o.id])
 }
 return list
}

// Keep only changed units and their submitted intentions. A consumer that
// has not registered yet must survive an unrelated checkpoint unchanged.
export function accepts(value:unknown):value is Saved{
 try{
  validate(value)
  const {owners}=value as Saved
  if(!Array.isArray(owners))return false
  const work=new Set<string>(),gates=new Set<string>(),names=new Set<string>(),ids=new Set<string>(),custody=new Set<string>()
  for(const record of owners){
   const {owner,source,generation,orders,units}=record
   if(names.has(owner)||!Array.isArray(orders)||!Array.isArray(units))return false
   names.add(owner)
   validateManifest(owner,{source,generation,units:units.map(s=>s.unit),coverage:[],
    depots:[...new Set(units.flatMap(s=>s.unit.depot?[s.unit.depot]:[]))]})
   const roster=new Map(units.map(s=>[s.unit.id,s.unit]))
   const byID=new Map<string,Order>()
   for(const [i,o] of orders.entries()){
    if(ids.has(o.id)||o.owner!==owner||o.generation!==generation||o.sequence!==i+1)return false
    ids.add(o.id);validateOrder(o,roster.get(o.unit)!)
    byID.set(o.id,o)
   }
   if(record.journal!==undefined){
    const {high,sparse,pending}=record.journal
    integer(high,0,Number.MAX_SAFE_INTEGER)
    if(!Array.isArray(sparse)||!Array.isArray(pending))return false
    const seen=new Set<string>(),serials=new Set<number>()
    const last=high+sparse.length+pending.length
    integer(last,high,orders.reduce((n,o)=>n+o.calls.filter(c=>c.operation).length,0))
    for(const n of [...sparse,...pending.map(p=>p.serial)]){
     integer(n,high+1,last)
     if(serials.has(n))return false
     serials.add(n)
    }
    for(const {receipt:r} of pending){
     const o=byID.get(r.order),c=o?.calls[r.call]
     if(!o||!c||!c.operation||r.id!==receiptID(o,r.call)||seen.has(r.id)||r.unit!==o.unit||
      r.owner!==owner||r.generation!==generation||r.sequence!==o.sequence||r.serviceDate!==c.serviceDate||
      r.target!==c.target||r.operation!==c.operation||c.revision!==r.revision||!Object.hasOwn(r,'delta')||
      JSON.stringify(c.blade)!==JSON.stringify(r.blade)||!!r.blade!==!!r.spans||
      r.spans&&(!r.spans.length||!directed(c.blade,r.spans,r.instant)))return false
     integer(r.instant);integer(r.call,0,o.calls.length-1)
     seen.add(r.id)
    }
   }
   for(const {unit,state:s,target,departed,cancelling,cancelSent,replan,spans,cancelAt} of units){
    for(const name of ['load','passengers'] as const){
     const current=s[name]
     if(current!==undefined&&(!Array.isArray(current)||new Set(current).size!==current.length||
       current.some(id=>!unit[name]?.includes(id))))return false
    }
    for(const ref of new Set([unit.id,...members({...unit,load:s.load??unit.load,passengers:s.passengers??unit.passengers})])){
     if(custody.has(ref))return false
     custody.add(ref)
    }
    if(s.authority!==undefined&&!['remote','live'].includes(s.authority)||
     s.occupied!==undefined&&!Array.isArray(s.occupied)||
     s.motion!==undefined&&(!Number.isFinite(s.motion.wheel)||!(s.motion.brake>=0&&s.motion.brake<=1)||
      typeof s.motion.braking!=='boolean')||s.yaw!==undefined&&!Number.isFinite(s.yaw)||
     cancelSent!==undefined&&(!cancelling||cancelSent!==true)||
     cancelling!==undefined&&typeof cancelling!=='boolean'||replan!==undefined&&typeof replan!=='string')return false
    for(const gate of s.occupied??[]){
     if(!gate||typeof gate!=='string'||gates.has(gate)||!s.order)return false
     gates.add(gate)
    }
    if(s.clearance!==undefined&&(!Array.isArray(s.clearance)||s.clearance.length!==s.occupied.length||
     new Set(s.clearance.map(([g])=>g)).size!==s.clearance.length||
     s.clearance.some(([g,d])=>!s.occupied.includes(g)||!Number.isFinite(d)||d<s.metres)))return false
    const o=s.order===undefined?undefined:byID.get(s.order)
    if(s.owner!==owner||s.id!==unit.id||s.kind!==unit.kind||!validPose(s.pose)||
     !['idle','planning','moving','waiting','suspended','working','arrived'].includes(s.status)||
     typeof departed!=='boolean'||s.status!=='idle'&&(!o||o.unit!==unit.id)||
     s.order!==undefined&&!identifier(s.order)||!Number.isFinite(s.metres)||s.metres<0||
     !Number.isFinite(s.speed)||s.speed<0)return false
    if(cancelAt!==undefined){integer(cancelAt);if(cancelAt<=s.instant||!o)return false}
    if(s.status==='working'&&s.elapsedMs===undefined)return false
    if(s.elapsedMs!==undefined){
     const c=o?.calls[s.call-1]
     if(!c?.operation||c.blade||!['working','suspended'].includes(s.status)||
       s.elapsedMs<0||!Number.isFinite(s.elapsedMs)||s.elapsedMs>(c.durationMs??0)||
       s.status==='working'&&s.elapsedMs===(c.durationMs??0))return false
    }
    if(spans!==undefined&&!directed(o?.calls[s.call]?.blade,spans,s.instant))return false
    integer(s.instant);integer(s.revision,1,Number.MAX_SAFE_INTEGER)
    integer(s.call,0,o?.calls.length??Number.MAX_SAFE_INTEGER)
    integer(target,0,o?o.calls.reduce((n,c)=>n+1+(c.via?.length??0),Number(!!o.returnTo)):Number.MAX_SAFE_INTEGER)
   }
   for(const [key] of reserved(record)){
    if(work.has(key))return false
    work.add(key)
   }
  }
  return true
 }catch{return false}
}
