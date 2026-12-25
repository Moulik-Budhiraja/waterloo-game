import {freeze,idOf} from '../physics-and-ragdoll/body.ts'
import type {Handle,State} from '../physics-and-ragdoll/service.ts'
import {kinds,type Kind} from './profiles.ts'

// Only the owner can reattach a mesh. A checkpoint is a fence against an
// older owner's save, never an instruction to spawn another copy of a body.
export type RecordV1={owner:string,id:string,kind:Kind,revision:number,profileRevision:number,
  transfer:number,serial:string,outcome:string,holder:string}
export type Saved={objects:RecordV1[]}
export function accepts(data:unknown):data is Saved{
  const rows=(data as Saved)?.objects,seen=new Set<string>()
  return Array.isArray(rows)&&rows.every(r=>{
    if(!r||![r.owner,r.id,r.serial,r.holder,r.outcome].every(v=>typeof v==='string')||
      !r.owner||!r.id||!kinds.includes(r.kind)||![r.revision,r.profileRevision,r.transfer].every(n=>Number.isSafeInteger(n)&&n>=0)||
      seen.has(idOf(r)))return false
    seen.add(idOf(r));return true
  })
}
export type Owner={
  revision:number,profileRevision:number,transfer:number,holder?:string,room?:string,
  // Atomic switch between the authored writer and solver writer.
  acquire:()=>boolean,returnBody:(final:State)=>void
}
export class Session {
  records=new Map<string,RecordV1>()
  private checkpoint:()=>void
  constructor(saved?:Saved,checkpoint=()=>{}){
    this.checkpoint=checkpoint
    if(accepts(saved))for(const r of saved.objects)this.records.set(idOf(r),{...r})
  }
  save(){return {objects:Array.from(this.records.values(),r=>({...r}))}}
  attach(h:Handle,kind:Kind,o:Owner){
    const key=idOf(h),old=this.records.get(key)
    const record={owner:h.owner,id:h.id,kind,revision:o.revision,profileRevision:o.profileRevision,
      transfer:o.transfer,holder:o.holder??'',serial:old?.serial??'',outcome:old?.outcome??''}
    this.records.set(key,record)
    return record
  }
  confirm(r:RecordV1,serial:string,outcome:string,holder=''){
    if(outcome==='held'||outcome==='released')r.transfer++
    Object.assign(r,{serial,outcome,holder})
    this.flush()
  }
  flush(){
    // The feature host retains a failed write and retries at the next flush.
    try{this.checkpoint()}catch(error){console.error('sports checkpoint',error)}
  }
}
export type Notice=Readonly<{kind:string,time:number,object:Handle,[key:string]:unknown}>
export class Stream {
  private listeners=new Map<string,Set<(event:Notice)=>void>>()
  get active(){return this.listeners.size>0}
  on(kind:string,fn:(event:Notice)=>void){
    const set=this.listeners.get(kind)??new Set()
    this.listeners.set(kind,set);set.add(fn)
    return ()=>{set.delete(fn);if(!set.size)this.listeners.delete(kind)}
  }
  emit(event:Notice){
    freeze(event)
    for(const kind of [event.kind,'*'])for(const fn of this.listeners.get(kind)??[]){
      try{fn(event)}catch(error){console.error('sports observer',error)}
    }
  }
  clear(){this.listeners.clear()}
}
