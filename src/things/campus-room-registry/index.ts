import {abort} from '../campus-building-registry/directory.ts'
import type {CampusRegistry} from '../campus-building-registry/index.ts'
import {freeze} from '../placement-data/decode.ts'
import {scope,bind} from '../performance-budget/index.ts'
import {indexDetail,handle,missing,owner,type BuildingRooms,type Result,type Room,type Filter,type Index} from './model.ts'
export {assignable,normalize} from './model.ts'
export type {BuildingRooms,Room,Result,Filter} from './model.ts'

type Entry={id:string,count:number,numbered:number,digest:string|null,bytes:number}
type Manifest={schema:1,parent:string,day:string,index:string,buildings:number,total:number,numbered:number,
 report:string,evidence:string,complete:boolean}
type Coverage=Readonly<{revision:string,manifest:Manifest,buildings:readonly Entry[]}>
export interface CampusRooms {
 readonly status:'loading'|'ready'|'unavailable'|'stopped'
 readonly reason?:string
 coverage():Coverage
 open(buildingId:string,signal?:AbortSignal):Promise<BuildingRooms>
 locate(code:string,number?:string,signal?:AbortSignal):Promise<Result>
 search(buildings:Iterable<string>,filter:Filter,signal?:AbortSignal):Promise<readonly Room[]>
}
type Load=(key:string,signal:AbortSignal)=>Promise<ArrayBuffer>
type Reader={resolve:(h:BuildingRooms)=>void,reject:(error:unknown)=>void,cancel:()=>void,signal?:AbortSignal}
type Pending={ctrl:AbortController,readers:Set<Reader>}
type Page={index:Index,refs:number,bytes:number}
const valid=(s:string)=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s)
const count=(v:number)=>Number.isSafeInteger(v)&&v>=0
const decoder=new TextDecoder('utf-8',{fatal:true})
const parse=(buffer:ArrayBuffer)=>scope(owner,'decode',()=>JSON.parse(decoder.decode(buffer)))
async function verify(bytes:ArrayBuffer,expected:string,key:string){
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 if(!valid(expected)||Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')!==expected)
  throw Error('Integrity failure '+key)
}
export function validateIndex(m:Manifest,list:Entry[],parent:string,test:boolean){
 if(m.schema!==1||!valid(parent)||m.parent!==parent)throw Error('Incompatible parent '+m.parent)
 if(m.complete!==true&&!(test&&m.complete===false))throw Error('Incomplete revision')
 if(![m.report,m.evidence,m.index].every(valid)||!/^\d{4}-\d\d-\d\d$/.test(m.day)||
    new Date(m.day).toISOString().slice(0,10)!==m.day)throw Error('Invalid manifest')
 if(!Array.isArray(list)||list.length!==m.buildings||!list.length)throw Error('Invalid building index')
 let total=0,numbered=0,prev=''
 for(const e of list){
  if(!/^campus-building-registry\/places\/[a-z0-9-]+$/.test(e.id)||prev>=e.id||!count(e.count)||!count(e.numbered)||
    e.numbered>e.count||!count(e.bytes)||(e.count?(!valid(e.digest!)||!e.bytes):e.digest!==null||e.bytes!==0))
    throw Error('Invalid building index '+e.id)
  total+=e.count
  numbered+=e.numbered
  prev=e.id
 }
 if(total!==m.total||numbered!==m.numbered)throw Error('Invalid index totals')
}
export async function loadFile(key:string,signal:AbortSignal){
 const response=await fetch('/assets/things/'+owner+'/'+key,{signal,cache:'no-cache'})
 if(!response.ok||!response.body)throw Error(key+' HTTP '+response.status)
 const reader=response.body.getReader()
 const chunks:Uint8Array[]=[]
 let size=0
 try{
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.byteLength
   if(size>4*1024*1024)throw Error('Oversized room file '+key)
   chunks.push(value)
  }
 }catch(error){void reader.cancel().catch(()=>{});throw error}
 finally{reader.releaseLock()}
 const result=new Uint8Array(size)
 let offset=0
 for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length}
 return result.buffer
}

// A single registration is a generation. Nothing is shared with a restart,
// including pending entries for identical building IDs.
export function register(parent:Pick<CampusRegistry,'resolve'>,parentRevision:string,load:Load=loadFile,test=false){
 const life=new AbortController()
 const catalog=new Map<string,Entry>(),pages=new Map<string,Page>(),pending=new Map<string,Pending>()
 const failed=new Set<string>(),handles=new Set<BuildingRooms>()
 const stats={requests:0,aborts:0,failures:0,publications:0,ready:0,peakPages:0,indexBytes:0,buffers:0,peakBytes:0}
 let state:CampusRooms['status']='loading',reason:string|undefined,coverage:Coverage|undefined
 function bytes(){
  return stats.indexBytes+stats.buffers+[...pages.values()].reduce((n,p)=>n+p.bytes,0)
 }
 function peak(){
  stats.peakBytes=Math.max(stats.peakBytes,bytes())
  stats.peakPages=Math.max(stats.peakPages,pages.size)
 }
 async function read(key:string,signal:AbortSignal){
  stats.requests++
  const data=await load(key,signal)
  signal.throwIfAborted()
  bind(owner,data,'bytes')
  return data
 }
 function ready(){
  if(life.signal.aborted)throw abort()
  if(!coverage)throw Error(reason??'Room registry loading')
  return coverage
 }
 async function start(){
  try{
   const s=life.signal
   const pointer=await read('release.json',s)
   const {revision,reason:gap}=parse(pointer)
   if(!valid(revision))throw Error(gap??'Invalid release.json')
   const raw=await read(revision+'/manifest.json',s)
   await verify(raw,revision,'manifest.json')
   s.throwIfAborted()
   const m:Manifest=parse(raw)
   const data=await read(revision+'/index.json',s)
   await verify(data,m.index,'index.json')
   s.throwIfAborted()
   const list:Entry[]=parse(data)
   validateIndex(m,list,parentRevision,test)
   for(const item of list)catalog.set(item.id,item)
   coverage=freeze({revision,manifest:m,buildings:list})
   bind(owner,coverage,'catalogue')
   stats.indexBytes=pointer.byteLength+raw.byteLength+data.byteLength
   state='ready'
   stats.ready++
   peak()
  }catch(error){
   if(life.signal.aborted)return
   reason=String(error)
   state='unavailable'
  }
 }
 function retain(id:string,page:Page){
  page.refs++
  const h=handle(ready().revision,page.index,()=>{
   handles.delete(h)
   if(!--page.refs)pages.delete(id)
  },()=>!life.signal.aborted)
  handles.add(h)
  return h
 }
 function finish(id:string,job:Pending,page?:Page,error?:unknown){
  if(pending.get(id)!==job)return
  pending.delete(id)
  if(page){
   pages.set(id,page)
   stats.publications++
   peak()
  }else if(error){
   failed.add(id)
   stats.failures++
  }
  for(const r of job.readers){
   r.signal?.removeEventListener('abort',r.cancel)
   if(page)r.resolve(retain(id,page))
   else r.reject(error??abort())
  }
  job.readers.clear()
 }
 async function run(e:Entry,job:Pending){
  const {id,digest}=e,s=job.ctrl.signal
  let size=0
  try{
   const {revision,manifest}=ready()
   const data=digest?await read(revision+'/'+digest+'.json',s):null
   if(s.aborted)return
   size=data?.byteLength??0
   stats.buffers+=size
   peak()
   if(data){
    if(size!==e.bytes)throw Error('Integrity failure '+id)
    await verify(data,digest!,id)
    s.throwIfAborted()
   }
   const detail=data?parse(data):{parent:id,rows:[]}
   const index=scope(owner,'index',()=>indexDetail(detail,id,e.count,manifest.day))
   if(detail.rows.filter((r:Room)=>r.number!==null&&!r.retired).length!==e.numbered)throw Error('Invalid numbered count '+id)
   bind(owner,index,id)
   finish(id,job,{index,refs:0,bytes:size})
  }catch(error){finish(id,job,undefined,error)}
  finally{stats.buffers-=size}
 }
 async function open(id:string,signal?:AbortSignal){
  ready()
  if(signal?.aborted)throw abort()
  const e=catalog.get(id)
  if(!e)throw Error('Unknown building '+id)
  const page=pages.get(id)
  if(page)return retain(id,page)
  const current=pending.get(id)
  const job=current??{ctrl:new AbortController(),readers:new Set<Reader>()}
  failed.delete(id)
  pending.set(id,job)
  return new Promise<BuildingRooms>((resolve,reject)=>{
   const reader:Reader={resolve,reject,signal,cancel(){
    if(!job.readers.delete(reader))return
    stats.aborts++
    reject(abort())
    if(!job.readers.size){pending.delete(id);job.ctrl.abort()}
   }}
   signal?.addEventListener('abort',reader.cancel,{once:true})
   job.readers.add(reader)
   if(!current)void run(e,job)
  })
 }
 const service:CampusRooms={
  get status(){return state},get reason(){return reason},coverage:ready,open,
  async locate(code,number,signal){
   ready()
   if(number===undefined){
    const pair=/^(\S+)\s+(.+)$/u.exec(code.trim())
    if(!pair)throw Error('missing-parent')
    code=pair[1]
    number=pair[2]
   }
   if(!code.trim())throw Error('missing-parent')
   const s=signal?AbortSignal.any([life.signal,signal]):life.signal
   // The teaching inventory calls the United College main hall STP.
   const parentKey=code.trim().toUpperCase()==='STP'?'UTD':code
   const hit=await parent.resolve(parentKey,{kind:'building'},s)
   if(s.aborted)throw abort()
   if(hit.status==='unavailable')throw Error('Building directory unavailable')
   if(hit.status==='ambiguous')return {status:'ambiguous',candidates:Object.freeze(hit.candidates.map(r=>r.id))}
   if(hit.status!=='found')return missing
   const h=await open(hit.record.id,s)
   try{
    const copy=freeze(structuredClone(h.find(number)))
    bind(owner,copy,'result')
    return copy
   }finally{h.release()}
  },
  async search(buildings,filter,signal){
   const ids=[...new Set(buildings)].sort()
   const rows:Room[]=[]
   ready()
   for(const id of ids){
    const h=await open(id,signal)
    try{rows.push(...structuredClone(h.select(filter)))}finally{h.release()}
   }
   bind(owner,rows,'results')
   return freeze(rows.sort((a,b)=>a.id<b.id?-1:1))
  }
 }
 function stop(){
  if(life.signal.aborted)return
  state='stopped'
  life.abort()
  for(const [id,job] of pending){
   stats.aborts+=job.readers.size
   finish(id,job)
   job.ctrl.abort()
  }
  for(const h of handles)h.release()
  catalog.clear()
  failed.clear()
  coverage=undefined
  stats.indexBytes=0
 }
 const inspect=()=>({...stats,state,reason,pages:pages.size,handles:handles.size,reads:pending.size,bytes:bytes(),
  active:[...pages.keys()],pending:[...pending.keys()],failed:[...failed]})
 return {service:Object.freeze(service),started:start(),stop,inspect}
}
