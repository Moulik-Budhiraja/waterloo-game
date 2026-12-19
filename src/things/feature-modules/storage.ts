import type {Thing} from './index.ts'
type RecordData={version:number,data:unknown}
export interface Store {
  read(id:string):unknown
  write(id:string,record:RecordData):void
}
const prefix='waterloo.thing.1.'
export const browserStore:Store={
  read(id){
    const raw=localStorage.getItem(prefix+id)
    return raw===null?undefined:JSON.parse(raw)
  },
  write(id,record){localStorage.setItem(prefix+id,JSON.stringify(record))}
}

function validate(value:unknown,stack=new Set<object>()){
  if(value===null||typeof value==='boolean'||typeof value==='string'||Number.isFinite(value))return
  if(typeof value!=='object'||stack.has(value))throw Error('Unsupported or cyclic save value')
  if(Object.getOwnPropertySymbols(value).length)throw Error('Symbol keys are not JSON')
  stack.add(value)
  if(Array.isArray(value)){
    if(Object.keys(value).length!==value.length)throw Error('Expected a dense JSON array')
    for(let i=0;i<value.length;i++)validate(value[i],stack)
  }else{
    const proto=Object.getPrototypeOf(value)
    if(proto!==Object.prototype&&proto!==null)throw Error('Expected a JSON object')
    for(const child of Object.values(value))validate(child,stack)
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
      store.write(id,structuredClone(record))
      pending.delete(id)
    }}
  }
}
