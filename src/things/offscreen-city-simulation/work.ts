import {validate} from '../feature-modules/storage.ts'
import type {Route} from './route.ts'
import type {Adapter,Blade,Call,Order,Span,Unit,WorkAdapter,WorkInput,WorkReceipt} from './types.ts'

export function capable(a:Adapter):a is Adapter&WorkAdapter{
 return [a.readTarget,a.validateWork,a.draftEffect,a.applyReceipt].every(f=>typeof f==='function')
}
export const receiptID=(o:Order,i:number)=>[o.owner,o.generation,o.sequence,i,o.calls[i].operation].join('/')
export const operationKey=(c:Call)=>c.target!

// A linear time function per directed piece. Cuts in a constant-speed pass
// (including a save, a clock boundary or a page cut) need no extra record.
export function sweepBlade(prior:Span[],blade:Blade,route:Route,from:number,to:number,start:number,end:number){
 const spans=prior.slice(),dir=Math.sign(blade.to-blade.from)
 if(to<from)return spans
 const time=(offset:number)=>from===to?end:start+(offset-from)/(to-from)*(end-start)
 for(const p of route.pieces){
  if(p.start>to)break
  const e=p.edge
  if(p.end<from||p.end===p.start||e.kind!=='drive'||e.row!==blade.row||e.support!==blade.support)continue
  const a=e.reverse?e.end:e.start,b=e.reverse?e.start:e.end
  if(Math.sign(b-a)!==dir)continue
  const lane=(t:number)=>a+dir*blade.offset+(b-a)*(t-p.start)/(p.end-p.start)
  const offset=(x:number)=>p.start+(x-a-dir*blade.offset)*(p.end-p.start)/(b-a)
  const lo=dir*Math.max(dir*blade.from,dir*lane(Math.max(from,p.start)))
  const hi=dir*Math.min(dir*blade.to,dir*lane(Math.min(to,p.end)))
  if((hi-lo)*dir<0)continue
  const first=time(offset(lo)),last=time(offset(hi))
  const old=spans.at(-1)
  if(!old)spans.push({from:lo,to:lo,start:first,end:first,initial:true})
  if(lo===hi)continue
  if(old&&!old.initial&&Math.abs(old.to-lo)<1e-8&&Math.abs(old.end-first)<.0005&&
    Math.abs((old.end-old.start)/(old.to-old.from)-(last-first)/(hi-lo))<.0001)
   spans[spans.length-1]={...old,to:hi,end:last}
  else spans.push({from:lo,to:hi,start:first,end:last,initial:false})
 }
 return spans
}

export function throughTime(spans:Span[],through:number):Span[]{
 return spans.flatMap(p=>{
  if(p.start>through)return []
  if(p.end<=through)return [p]
  if(p.start===through)return []
  return [{...p,end:through,to:p.from+(p.to-p.from)*(through-p.start)/(p.end-p.start)}]
 })
}

export function input(adapter:WorkAdapter,unit:Unit,call:Call,instant:number,extra:WorkReceipt[],spans?:Span[],partial?:boolean){
 const target=structuredClone(adapter.readTarget(call.target!,instant))
 const seen=new Set(target.receipts.map(r=>r.id))
 for(const r of extra)if(r.target===call.target&&r.instant<=instant&&!seen.has(r.id))target.receipts.push(structuredClone(r))
 return structuredClone({unit,call,instant,target,...spans?{spans,partial:!!partial}:{}}) as WorkInput
}
export function denied(adapter:WorkAdapter,q:WorkInput){
 if(q.target.revision!==q.call.revision)return 'target changed'
 if(!q.unit.crew.length||q.unit.available===false)return 'unavailable crew'
 if(q.call.release?.some(id=>!q.unit.load?.includes(id)&&!q.unit.passengers?.includes(id)))return 'missing custody'
 return adapter.validateWork(structuredClone(q))
}
export function effect(adapter:WorkAdapter,o:Order,i:number,q:WorkInput):WorkReceipt{
 const c=q.call,delta=adapter.draftEffect(structuredClone(q))
 validate(delta)
 return {id:receiptID(o,i),owner:o.owner,generation:o.generation,sequence:o.sequence,unit:o.unit,
  call:i,order:o.id,target:c.target!,revision:c.revision!,operation:c.operation!,serviceDate:c.serviceDate!,
  instant:q.instant,delta:structuredClone(delta),...q.spans?{blade:c.blade,spans:q.spans,partial:!!q.partial}:{}}
}

// Serial numbers are local to a saved operator generation. Operation identity
// uses order and call instead, so cancelling or retrying creates no new ID.
export type Journal={high:number,sparse:number[],pending:{serial:number,receipt:WorkReceipt}[]}
export const journal=():Journal=>({high:0,sparse:[],pending:[]})
export function append(j:Journal,receipt:WorkReceipt){
 const serial=j.high+j.sparse.length+j.pending.length+1
 if(!Number.isSafeInteger(serial))throw Error('Receipt sequence exhausted')
 j.pending.push({serial,receipt})
}
export function acknowledge(j:Journal,id:string,adapter:WorkAdapter,now:number){
 const i=j.pending.findIndex(p=>p.receipt.id===id)
 if(i<0)return false
 const {serial,receipt}=j.pending[i]
 if(!adapter.readTarget(receipt.target,now).receipts.some(r=>r.id===id))return false
 j.pending.splice(i,1)
 j.sparse.push(serial)
 j.sparse.sort((a,b)=>a-b)
 while(j.sparse[0]===j.high+1){j.high++;j.sparse.shift()}
 return true
}
