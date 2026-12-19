import type {Thing} from '../feature-modules/index.ts'
import {validate} from '../feature-modules/storage.ts'

type Row={version:number,data:unknown}
type Status='empty'|'durable'|'upgraded'|'pending'|'unavailable'|'conflict'|'corrupt'|'unsupported'|'migration-failed'|'newer'
type Entry={
  status:Status,raw?:string|null,record?:Row,dirty?:boolean,protected?:boolean,original?:number
}
type Backend=Pick<Storage,'getItem'|'setItem'>
const key=(id:string)=>'waterloo.thing.1.'+id
const valid=(v:number)=>Number.isSafeInteger(v)&&v>0

function envelope(row:Row){
  validate(row)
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
  function load(id:string,owner:Thing):Entry{
    const prior=cache.get(id)
    if(prior?.status==='conflict')return prior
    let raw
    try{raw=backend().getItem(key(id))}
    catch{
      console.warn(id,'read','unavailable',prior?.original,owner.version)
      return {...prior,status:'unavailable'}
    }
    if(prior?.dirty){
      if(raw!==(prior.raw??null))return {...prior,status:'conflict'}
      return {...prior,raw,status:'pending'}
    }
    return raw===null?{raw,status:'empty'}:decode(owner,raw)
  }
  return {
    read(id:string){
      const owner=owners.get(id)
      if(!owner)return
      const entry=load(id,owner)
      cache.set(id,entry)
      return structuredClone(entry.record)
    },
    status(id:string){return cache.get(id)?.status},
    write(id:string,row:Row){
      const owner=owners.get(id)
      if(!owner)return
      let encoded:string,record:Row
      try{
        if(!envelope(row)||row.version!==owner.version||owner.accepts?.(structuredClone(row.data))!==true)
          throw Error()
        record={version:row.version,data:structuredClone(row.data)}
        encoded=JSON.stringify(record)
      }catch{
        console.warn(id,'write','invalid payload',owner.version)
        return
      }
      const prior=cache.get(id)??load(id,owner)
      if(prior.protected){cache.set(id,prior);return}
      // Publish session progress even when storage is denied or another tab won.
      const next:Entry={...prior,record,dirty:true}
      cache.set(id,next)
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
      cache.set(id,{status:'durable',raw:encoded,record,original:record.version})
    }
  }
}
