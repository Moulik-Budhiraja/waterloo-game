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
const detached=new WeakMap<Write,Write>()
export function checkpointWriter(write:(id:string,row:RecordData,owned:boolean)=>void):Write{
  const direct:Write=(id,row)=>write(id,row,false)
  detached.set(direct,(id,row)=>write(id,row,true))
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

export function validate(value:unknown,stack=new Set<object>()){
  if(value===null||typeof value==='boolean'||typeof value==='string'||Number.isFinite(value))return
  if(typeof value!=='object'||stack.has(value))throw Error('Unsupported or cyclic save value')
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
function payload(item:Thing,record:unknown){
  const r=record as RecordData
  if(!r||!Number.isSafeInteger(r.version)||r.version<=0||r.version!==item.version)throw Error('Unknown save version')
  validate(r.data)
  const data=structuredClone(r.data)
  if(!item.accepts?.(data))throw Error('Save guard rejected data')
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
      const record={version,data:payload(item,{version,data})}
      if(protectedRecord&&!unreadable)return
      pending.set(id,record)
      if(unreadable)return
      const write=store.write
      const copy=structuredClone(record),take=detached.get(write)
      if(take)take(id,copy)
      else Reflect.apply(write,store,[id,copy])
      pending.delete(id)
    }}
  }
}
