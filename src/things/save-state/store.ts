import {channel,service} from './service.ts'
import {keepAside} from './aside.ts'
import type {Thing} from '../feature-modules/index.ts'
import {acceptsCheckpoint,checkpointWriter,validate} from '../feature-modules/storage.ts'

export type Row={version:number,data:unknown}
type Status='empty'|'durable'|'upgraded'|'pending'|'unavailable'|'conflict'|'corrupt'|'unsupported'|'migration-failed'|'newer'
export type Entry={
  status:Status,raw?:string|null,record?:Row,dirty?:boolean,protected?:boolean,original?:number
  // The host supplied an exclusive, validated structured clone.
  owned?:boolean
}
type Backend=Pick<Storage,'getItem'|'setItem'>
const key=(id:string)=>'waterloo.thing.1.'+id
const valid=(v:number)=>Number.isSafeInteger(v)&&v>0

function envelope(row:Row,owned=false){
  // The detached host path checks data while copying it for the guard.
  // Both paths still require exactly the same envelope and version.
  if(!owned)validate(row)
  else{
    if(!row||typeof row!=='object'||Reflect.ownKeys(row).length!==2)return false
    const proto=Object.getPrototypeOf(row)
    if(proto!==Object.prototype&&proto!==null)return false
    for(const key of ['version','data']){
      const d=Object.getOwnPropertyDescriptor(row,key)
      if(!d?.enumerable||!('value' in d))return false
    }
  }
  return !!row&&typeof row==='object'&&!Array.isArray(row)&&Object.keys(row).length===2&&
    Object.hasOwn(row,'data')&&Object.hasOwn(row,'version')&&valid(row.version)
}

function decode(owner:Thing,raw:string):Entry{
  let original:number|undefined
  function reject(status:Status):Entry{
    console.warn(owner.id,'read',status,original,owner.version)
    return {raw,status,original,protected:true}
  }
  let migrating=false
  try{
    const row=JSON.parse(raw)
    if(typeof row?.version==='number')original=row.version
    if(!envelope(row))return reject('corrupt')
    let {version,data}=row as Row
    const target=owner.version!
    if(version>target)return reject('newer')
    migrating=version<target
    while(version<target){
      const edge=owner.migrations&&Object.hasOwn(owner.migrations,version)?owner.migrations[version]:undefined
      if(!edge)return reject('unsupported')
      if(edge.accepts(structuredClone(data))!==true)return reject('migration-failed')
      data=edge.up(structuredClone(data))
      validate(data)
      version++
    }
    if(owner.accepts?.(structuredClone(data))!==true)return reject(migrating?'migration-failed':'corrupt')
    return {raw,original,status:migrating?'upgraded':'durable',record:{version,data:structuredClone(data)}}
  }catch{return reject(migrating?'migration-failed':'corrupt')}
}

export function createStore(entries:readonly Thing[],backend:()=>Backend=()=>localStorage){
  const owners=new Map(entries.filter(t=>valid(t.version!)).map(t=>[t.id,t]))
  const cache=new Map<string,Entry>()
  const events=channel()
  const warm=new Set<string>()
  function publish(id:string,next:Entry){
    const prior=cache.get(id)
    cache.set(id,next)
    warm.add(id)
    events.publish(id,prior,next)
    return next
  }
  function lookup(id:string){
    const owner=owners.get(id)
    if(!owner)return
    const previous=cache.get(id)
    if(warm.has(id)&&previous?.status!=='unavailable')return previous
    return publish(id,load(id,owner,warm.has(id)))
  }
  function load(id:string,owner:Thing,active=false):Entry{
    const prior=cache.get(id)
    if(prior?.status==='conflict')return prior
    let raw
    try{raw=backend().getItem(key(id))}
    catch{
      console.warn(id,'read','unavailable',prior?.original,owner.version)
      return {...prior,status:'unavailable'}
    }
    // A reader retry cannot authorize an active model to overwrite unseen bytes.
    // Only the next owner setup may adopt them when there is no local edit.
    if(active&&prior&&!prior.dirty&&raw!==(prior.raw??null))
      return {...prior,status:'unavailable'}
    if(prior?.dirty){
      if(raw!==(prior.raw??null))return {...prior,status:'conflict'}
      return {...prior,raw,status:'pending'}
    }
    return raw===null?{raw,status:'empty'}:decode(owner,raw)
  }
  // The owner has another copy to start from. The next save may replace the
  // damaged bytes, and still refuses if another tab has changed them.
  function setAside(id:string){
    const entry=lookup(id)
    if(entry?.status!=='corrupt'||typeof entry.raw!=='string')return false
    try{if(!keepAside(backend(),key(id),entry.raw))return false}catch{return false}
    publish(id,{raw:entry.raw,status:'empty'})
    return true
  }
  return {
    connect(signal:AbortSignal){
      signal.addEventListener('abort',()=>{events.clear();warm.clear()},{once:true})
      return service(signal,owners,lookup,events.watch,decode,setAside)
    },
    read(id:string){
      const owner=owners.get(id)
      if(!owner)return
      const entry=load(id,owner)
      publish(id,entry)
      return structuredClone(entry.record)
    },
    status(id:string){return cache.get(id)?.status},
    write:checkpointWriter((id,row,owned)=>{
      const owner=owners.get(id)
      if(!owner)return
      let encoded:string,record:Row
      try{
        if(!envelope(row,owned))throw Error()
        if(owned){
          if(!acceptsCheckpoint(owner,row))throw Error()
        }else if(row.version!==owner.version||owner.accepts?.(structuredClone(row.data))!==true)throw Error()
        record=owned?row:{version:row.version,data:structuredClone(row.data)}
        encoded=JSON.stringify(record)
      }catch{
        console.warn(id,'write','invalid payload',owner.version)
        return
      }
      const prior=cache.get(id)??load(id,owner)
      if(prior.protected){cache.set(id,prior);return}
      // Publish session progress even when storage is denied or another tab won.
      const next:Entry={...prior,record,dirty:true,owned}
      try{
        if(next.status==='conflict')return
        let storage,raw
        try{
          storage=backend()
          raw=storage.getItem(key(id))
        }catch{next.status='unavailable';return}
        // A first denied read grants permission to replace only confirmed absence.
        if(raw!==(prior.raw??null)){next.status='conflict';return}
        next.raw=raw
        try{
          if(raw!==encoded)storage.setItem(key(id),encoded)
        }catch{next.status='pending';return}
        Object.assign(next,{status:'durable',raw:encoded,original:record.version,dirty:false})
      }finally{publish(id,next)}
    },true)
  }
}
