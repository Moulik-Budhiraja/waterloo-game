import type {Thing} from '../feature-modules/index.ts'
import {validate} from '../feature-modules/storage.ts'
import type {Entry,Row} from './store.ts'

type Status=Entry['status']|'unregistered'
export type Snapshot={id:string,status:Status,record?:Row,originalVersion?:number,reason?:string}
type Slot=Row & {id:string}
export type Image={format:1,rows:Slot[]}
type Issue={id:string|null,status:Status|'format'|'duplicate'|'device'}
export type Result={image:Image|null,issues:Issue[]}
type Listener=(event:Snapshot)=>void
// A status-only read or notification omits the detached record. Watchers
// still hear every change, including new data with the same status.
type Mode='status'
export interface SaveState {
  snapshot(id:string,mode?:Mode):Snapshot
  watch(id:string,fn:Listener,mode?:Mode):()=>void
  capture():Result
  inspect(image:unknown):Result
  /** Let the owner of a corrupt record start again once its bytes are copied elsewhere. */
  setAside(id:string):boolean
}
const sorted=(rows:Slot[]):Image=>({format:1,rows:rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)})
const invalid=(id:string|null=null,status:Issue['status']='format'):Result=>({image:null,issues:[{id,status}]})

// Only copy validated JSON from a private structured clone. Raw submissions
// still go through the platform clone, including its rejection of proxies.
// Preserve aliasing, signed zeros and own properties named __proto__.
export function copyRecord<T>(data:T):T{
  if(data===null||typeof data!=='object')return data
  const seen=new Map<object,unknown[]|Record<string,unknown>>()
  function copy(value:object){
    const prior=seen.get(value)
    if(prior)return prior
    const result=Array.isArray(value)?value.slice():{...value}
    seen.set(value,result)
    return result
  }
  const result=copy(data)
  // Map iteration also visits children added as we go.
  for(const row of seen.values()){
    if(Array.isArray(row)){
      for(let i=0;i<row.length;i++){
        const v=row[i]
        if(v&&typeof v==='object')row[i]=copy(v)
      }
    }else{
      for(const key of Object.keys(row)){
        const v=row[key]
        if(v&&typeof v==='object')row[key]=copy(v)
      }
    }
  }
  return result as T
}

export function describe(id:string,entry?:Entry,mode?:Mode):Snapshot{
  const status=entry?.status??'unregistered'
  const result:Snapshot={id,status}
  if(mode!=='status'&&entry?.record)result.record=entry.owned?copyRecord(entry.record):structuredClone(entry.record)
  if(entry?.original!==undefined)result.originalVersion=entry.original
  if(!['empty','durable','upgraded'].includes(status))result.reason=status
  return result
}

export function channel(){
  type Subscription={fn:Listener,mode?:Mode}
  const watchers=new Map<string,Set<Subscription>>()
  const queue:Array<()=>void>=[]
  let delivering=false
  function watch(id:string,fn:Listener,mode?:Mode){
    let set=watchers.get(id)
    if(!set)watchers.set(id,set=new Set())
    const sub={fn,mode}
    set.add(sub)
    return ()=>{
      if(set.delete(sub)&&!set.size)watchers.delete(id)
    }
  }
  // Only a successful host write has canonical bytes in raw. Older reads
  // may be migrated, pending, or formatted with different whitespace.
  const contents=(e:Entry)=>e.owned&&e.status==='durable'?e.raw:JSON.stringify(e.record)
  function publish(id:string,prior:Entry|undefined,next:Entry){
    const set=watchers.get(id)
    if(!set?.size||!prior||prior.status===next.status&&contents(prior)===contents(next))return
    const recipients=[...set]
    queue.push(()=>{
      for(const sub of recipients)if(set.has(sub)){
        try{sub.fn(describe(id,next,sub.mode))}catch{console.warn(id,'watch','listener failed')}
      }
    })
    if(delivering)return
    delivering=true
    try{while(queue.length)queue.shift()!()}finally{delivering=false}
  }
  function clear(){
    for(const set of watchers.values())set.clear()
    watchers.clear()
    queue.length=0
  }
  return {watch,publish,clear}
}

export function service(signal:AbortSignal,owners:Map<string,Thing>,lookup:(id:string)=>Entry|undefined,
  watch:SaveState['watch'],decode:(owner:Thing,raw:string)=>Entry,setAside:SaveState['setAside']):SaveState{
  function snapshot(id:string,mode?:Mode){
    signal.throwIfAborted()
    return describe(id,lookup(id),mode)
  }
  return Object.freeze({
    snapshot,
    setAside(id:string){
      signal.throwIfAborted()
      return setAside(id)
    },
    watch(id:string,fn:Listener,mode?:Mode){
      snapshot(id,mode)
      return watch(id,fn,mode)
    },
    capture():Result{
      signal.throwIfAborted()
      const rows:Slot[]=[],issues:Issue[]=[]
      for(const [id,owner] of owners){
        if(owner.scope==='device')continue
        const {record,status}=snapshot(id)
        if(record)rows.push({id,...record})
        if(!['empty','durable','upgraded'].includes(status))issues.push({id,status})
      }
      return {image:sorted(rows),issues}
    },
    inspect(input:unknown):Result{
      signal.throwIfAborted()
      try{
        validate(input)
        const image=structuredClone(input) as Image
        if(image?.format!==1||!Array.isArray(image.rows)||Object.keys(image).length!==2)return invalid()
        const seen=new Set<string>(),rows:Slot[]=[],issues:Issue[]=[]
        for(const row of image.rows){
          if(typeof row?.id!=='string'||row.id.length>60||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.id)||
            Object.keys(row).length!==3||!Object.hasOwn(row,'data')||!Number.isSafeInteger(row.version)||row.version<1)return invalid()
          const {id,version,data}=row
          if(seen.has(id))return invalid(id,'duplicate')
          seen.add(id)
          const owner=owners.get(id)
          if(!owner){
            issues.push({id,status:'unregistered'})
            rows.push(row)
          }else if(owner.scope==='device')issues.push({id,status:'device'})
          else{
            const {record,status}=decode(owner,JSON.stringify({version,data}))
            if(record)rows.push({id,...record})
            else issues.push({id,status})
          }
        }
        return {image:sorted(rows),issues}
      }catch{return invalid()}
    }
  })
}
