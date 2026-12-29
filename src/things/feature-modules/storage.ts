import type {Thing} from './index.ts'
type RecordData={version:number,data:unknown}
export interface Store {
  read(id:string):unknown
  write(id:string,record:RecordData):void
}

// A published record must have no references back to the owner or guard.
// A managed writer can take the host's detached copy instead of cloning it
// again. Direct calls and wrappers still use the regular write path.
type Write=Store['write']
const detached=new WeakMap<Write,{take:Write,frozen:boolean}>()
export function checkpointWriter(write:(id:string,row:RecordData,owned:boolean)=>void,frozen=false):Write{
  const direct:Write=(id,row)=>write(id,row,false)
  detached.set(direct,{take:(id,row)=>write(id,row,true),frozen})
  return direct
}

const prefix='waterloo.thing.1.'
export const browserStore:Store={
  read(id){
    const raw=localStorage.getItem(prefix+id)
    return raw===null?undefined:JSON.parse(raw)
  },
  write(id,record){localStorage.setItem(prefix+id,JSON.stringify(record))}
}

// Only detached, deeply frozen plain JSON goes in this set. In particular
// Object.isFrozen alone cannot rule out accessors, Maps or mutable children.
const immutable=new WeakSet<object>()
function reusable(value:unknown){
  return value!==null&&typeof value==='object'&&immutable.has(value)
}
export function validate(value:unknown,stack=new Set<object>()){
  if(value===null||typeof value==='boolean'||typeof value==='string'||Number.isFinite(value))return
  if(typeof value!=='object'||stack.has(value))throw Error('Unsupported or cyclic save value')
  if(immutable.has(value))return
  if(Object.getOwnPropertySymbols(value).length)throw Error('Symbol keys are not JSON')
  stack.add(value)
  const array=Array.isArray(value)
  const proto=Object.getPrototypeOf(value)
  if(array?proto!==Array.prototype:proto!==Object.prototype&&proto!==null)throw Error('Expected plain JSON')
  const keys=Object.getOwnPropertyNames(value)
  if(array&&keys.length!==value.length+1)throw Error('Expected a dense JSON array')
  for(const key of keys){
    if(array&&key==='length')continue
    if(array&&(String(+key)!==key||!Number.isInteger(+key)||+key<0||+key>=value.length))
      throw Error('Unexpected array property')
    const field=Object.getOwnPropertyDescriptor(value,key)!
    if(!field.enumerable||!('value' in field))throw Error('Expected enumerable JSON data')
    validate(field.value,stack)
  }
  stack.delete(value)
}
// Only this exact guard can consume its verified input, once, before
// calling the schema. Retained copies and calls through wrappers go
// through the ordinary descriptor checks again.
type Guard=NonNullable<Thing['accepts']>
const checks=new WeakMap<Guard,WeakSet<object>>()
export function jsonGuard<T>(inspect:(value:unknown)=>value is T){
  const verified=new WeakSet<object>()
  function accepts(value:unknown):value is T{
    try{
      if(value===null||typeof value!=='object'||!verified.delete(value))validate(value)
    }catch{return false}
    return inspect(value)
  }
  checks.set(accepts,verified)
  return accepts
}

// These schemas only read. A wrapper or replacement guard is a different
// function and still gets its own mutable copy. Direct calls stay unchanged.
const readers=new WeakSet<Guard>()
export function readonlyGuard<T extends Guard>(inspect:T):T{
  function accepts(this:Thing,value:unknown){return Reflect.apply(inspect,this,[value])}
  const target=checks.get(inspect)
  if(target)checks.set(accepts,target)
  readers.add(accepts)
  return accepts as T
}

// A fresh structured clone has only enumerable data fields on ordinary
// objects, but the owner's first guard may have introduced a cycle, a
// sparse array, a nonfinite number or a non-JSON type before cloning.
// A null mark means the current path is still visiting this object.
function checkClone(data:unknown,mode:'check'|'copy'|'freeze'){
  const copy=mode==='copy'
  const seen=new Map<object,object|null>()
  function visit(value:unknown):unknown{
    if(value===null||typeof value==='boolean'||typeof value==='string'||Number.isFinite(value))return value
    if(typeof value!=='object')throw Error()
    const prior=seen.get(value)
    if(prior===null)throw Error()
    if(prior)return prior
    seen.set(value,null)
    const array=Array.isArray(value),proto=Object.getPrototypeOf(value)
    if(array?proto!==Array.prototype:proto!==Object.prototype&&proto!==null)throw Error()
    if(array){
      if(Object.keys(value).length!==value.length)throw Error()
      const out=copy?new Array<unknown>(value.length):value
      for(let i=0;i<value.length;i++){
        if(!Object.hasOwn(value,i))throw Error()
        const next=visit(value[i])
        if(copy)out[i]=next
      }
      if(mode==='freeze')Object.freeze(out)
      seen.set(value,out)
      return out
    }
    const out:Record<string,unknown>=copy?{...value}:value as Record<string,unknown>
    for(const k of Object.keys(out)){
      const next=visit(out[k])
      if(copy)out[k]=next
    }
    if(mode==='freeze')Object.freeze(out)
    seen.set(value,out)
    return out
  }
  return visit(data)
}

function seal(value:object){
  checkClone(value,'freeze')
  immutable.add(value)
}

// Results can appear in hundreds of checkpoints. Normalise a new row once.
// Leave malformed input alone so the usual write still reports the failure.
export function reusableRow<T extends object>(row:T):T{
  try{
    validate(row)
    const data=structuredClone(row)
    seal(data)
    return data
  }catch{return row}
}

function guard(item:Thing,test:Thing['accepts'],data:unknown,verified:boolean){
  if(test==null)return false
  const target=checks.get(test)
  if(target&&data!==null&&typeof data==='object'){
    if(!verified){
      try{checkClone(data,'check')}catch{return false}
    }
    target.add(data)
  }
  return Reflect.apply(test,item,[data])
}

// Both guards still run. A retained reference can only point into the
// published record if every object reachable through it is immutable.
export function acceptsCheckpoint(item:Thing,record:RecordData){
  const frozen=reusable(record.data)
  const data=frozen?record.data:checkClone(record.data,'copy')
  if(record.version!==item.version)return false
  const test=item.accepts
  const input=frozen&&test&&!readers.has(test)?checkClone(data,'copy'):data
  return guard(item,test,input,true)===true
}

function payload(item:Thing,record:unknown,writing=false){
  const r=record as RecordData
  if(!r||!Number.isSafeInteger(r.version)||r.version<=0||r.version!==item.version)throw Error('Unknown save version')
  validate(r.data)
  const data=structuredClone(r.data)
  const test=item.accepts
  if(writing&&test&&readers.has(test)&&data&&typeof data==='object')seal(data)
  if(!guard(item,test,data,reusable(data)))throw Error('Save guard rejected data')
  return data
}

export function checkpoints(store:Store){
  const pending=new Map<string,RecordData>()
  return function open(item:Thing,report:(phase:string,error:unknown)=>void){
    const {id}=item
    let saved,protectedRecord=false,unreadable=false
    if(item.version!==undefined){
      try{
        unreadable=true
        const record=store.read(id)
        unreadable=false
        if(record!==undefined)saved=payload(item,record)
      }catch(error){
        protectedRecord=true
        report('read',error)
      }
      if(pending.has(id)&&(!protectedRecord||unreadable))saved=structuredClone(pending.get(id)!.data)
    }
    return {saved,write(data:unknown){
      const version=item.version!
      const record={version,data:payload(item,{version,data},true)}
      if(protectedRecord&&!unreadable)return
      pending.set(id,record)
      if(unreadable)return
      const write=store.write
      const managed=detached.get(write)
      const copy=managed?.frozen&&reusable(record.data)?{...record}:structuredClone(record)
      if(managed)managed.take(id,copy)
      else Reflect.apply(write,store,[id,copy])
      pending.delete(id)
    }}
  }
}
