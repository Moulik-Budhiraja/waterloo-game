import type {Placement} from '../placement-data/index.ts'
import {cellRows,type CellRow} from '../placement-data/decode.ts'
import type {AreaKey,Page,Provider,WorldStreaming} from '../world-streaming/index.ts'
import {consumeJSON} from '../world-streaming/input.ts'

const fields=['type','era','style','storeys','roof','cladding','unitCount'] as const
type Field=typeof fields[number]
type Decision={source:string,date:string,reason:string,meaning:string,extent:string,confidence:Placement['confidence'],
 alternatives:unknown[],decision:string|number,donors?:string[],rule:number,seed:number}
export interface BuildingRecord extends Placement {
 attributes:Record<string,unknown>&Record<Exclude<Field,'storeys'|'unitCount'>,string>&{
  storeys:number,unitCount:number,businessUnits:number,basis:Record<Field,Decision>,seed:number,
  levels:number[],addresses:string[],parts:unknown[],condition:string,uses:string[],collective:boolean
 }
}
export interface BuildingClassification {
 get(id:string):BuildingRecord|undefined
 inArea(key:AreaKey):readonly BuildingRecord[]|undefined
}
const owner='building-classification',layer='footprints',family=owner+'/'+layer
const root='/assets/things/'+owner+'/placements/'+layer+'/'
function validate(row:Placement):asserts row is BuildingRecord{
 const a=(row as BuildingRecord).attributes
 for(const key of fields){
  const b=a.basis?.[key],v=a[key]
  if(!b?.source||!b.date||!b.reason||!b.extent||!b.meaning||!Array.isArray(b.alternatives)||
   !['observed','interpreted','inferred'].includes(b.confidence)||b.decision!==v||
   (key==='unitCount'||key==='storeys'?typeof v!=='number'||!Number.isSafeInteger(v)||v<0:
   typeof v!=='string'||!v.trim()||['unknown','yes'].includes(v)))throw Error('Incomplete '+row.id+' '+key)
 }
}
async function read(page:Page,signal:AbortSignal,records:Map<string,Member>){
 async function bytes(file:string,cache:RequestCache='no-cache'){
  const response=await fetch(root+file,{signal,cache})
  if(!response.ok)throw Error(file+' HTTP '+response.status)
  const data=await response.arrayBuffer()
  if(signal.aborted)data.transfer?.(0)
  signal.throwIfAborted()
  return data
 }
 const {payload,digest}=consumeJSON(await bytes('pages/'+page.key+'.json'))
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)+'\n'))
 const {key,version,revision,cell}=payload
 if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==digest||
    key!==page.key||version!==page.version||!/^[a-f0-9]{64}$/.test(revision))throw Error('Page mismatch '+page.key)
 if(cell===null&&payload.bytes===0)return {revision,rows:[]}
 if(cell.x+'_'+cell.z!==key||!/^[a-f0-9]{64}$/.test(cell.digest)||cell.file!==key+'_'+cell.digest+'.json')throw Error('Cell mismatch')
 // cellRows checks the digest in the name, so a copy the browser kept is never stale.
 const data=await bytes(cell.file,'default')
 try{
  if(data.byteLength!==payload.bytes)throw Error('Payload size')
  const rows=await cellRows(data,family,cell,id=>records.get(id)?.record)
  return {revision,rows}
 }finally{data.transfer?.(0)}
}
type Member={row:BuildingRecord,record:CellRow,refs:number}
export function buildings(stream:WorldStreaming,session:AbortSignal){
 const records=new Map<string,Member>()
 let pinned:string|undefined
 const check=(page:Page,signal:AbortSignal)=>{
  session.throwIfAborted()
  signal.throwIfAborted()
  if(page.version!==stream.version)throw Error('Stale area')
 }
 const provider:Provider={id:owner,layer,async stage(page,signal,local){
  check(page,signal)
  const {revision,rows}=await read(page,AbortSignal.any([session,signal,AbortSignal.timeout(45000)]),records)
  check(page,signal)
  let members=rows.map(record=>{
   const {value}=record
   validate(value)
   return {row:value,record,refs:0}
  }).sort((a,b)=>a.row.id<b.row.id?-1:1)
  let snapshot=Object.freeze(members.map(m=>m.row))
  let active=false,disposed=false
  function rollback(){
   if(!active)return
   active=false
   for(const {id} of snapshot){
    const member=records.get(id)!
    if(!--member.refs)records.delete(id)
   }
  }
  function dispose(){rollback();disposed=true}
  local.onCleanup(dispose)
  return {
   publish(){
    check(page,signal)
    if(disposed||active||pinned&&pinned!==revision)throw Error('Invalid publication')
    const selected=members.map(m=>{
     const prior=records.get(m.row.id)
     if(prior&&prior.record!==m.record&&prior.record.signature!==m.record.signature)throw Error('Unequal footprint '+m.row.id)
     return prior??m
    })
    pinned=revision
    for(const m of selected){m.refs++;records.set(m.row.id,m)}
    members=selected
    snapshot=Object.freeze(selected.map(m=>m.row))
    active=true
   },rollback,dispose,snapshot:()=>snapshot
  }
 }}
 const service:BuildingClassification={
  get(id){
   const row=records.get(id)?.row??records.get(family+'/'+id)?.row
   if(row&&stream.current()?.keys.some(k=>service.inArea(k)?.includes(row)))return row
  },
  inArea(key){
   if(session.aborted||!stream.current()?.keys.includes(key))return
   const batch=stream.sample(key,layer,owner)
   if(Array.isArray(batch))return batch
  }
 }
 return {provider,service,refs:(id:string)=>records.get(id)?.refs??0}
}
