import {freeze} from '../placement-data/decode.ts'
import {owner,normalize,result,choose,unavailable,type LookupResult,type Scope,type PlaceSummary,type Hit} from './identity.ts'

const base='/assets/things/'+owner+'/'
export type Header={version:1,release:string,places:string,entrances:string,digests:string[]}
type Transport=(url:string,init:RequestInit)=>Promise<Response>
const encoder=new TextEncoder()
const decoder=new TextDecoder('utf-8',{fatal:true})
const valid=(s:string)=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s)
export const abort=()=>new DOMException('Registry stopped or read cancelled','AbortError')
async function digest(data:ArrayBuffer){
 const bytes=await crypto.subtle.digest('SHA-256',data)
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
async function read(transport:Transport,file:string,signal:AbortSignal){
 const response=await transport(base+file,{cache:'no-cache',signal})
 signal.throwIfAborted()
 if(!response.ok)return response.status
 // Content-Length can refer to compressed bytes or be absent. Cap the
 // decoded body as it arrives, including error pages served with HTTP 200.
 if(!response.body)throw Error('Empty directory response')
 const stream=response.body.getReader()
 const buffer=new Uint8Array(65536)
 let offset=0
 try{
  for(;;){
   const {done,value}=await stream.read()
   signal.throwIfAborted()
   if(done)return buffer.buffer.slice(0,offset)
   if(offset+value.length>buffer.length)throw Error('Oversized directory body')
   buffer.set(value,offset)
   offset+=value.length
  }
 }catch(error){
  void stream.cancel().catch(()=>{})
  throw error
 }finally{stream.releaseLock()}
}
export async function loadHeader(signal:AbortSignal,transport:Transport=fetch):Promise<Header>{
 const raw=await read(transport,'release.json',AbortSignal.any([signal,AbortSignal.timeout(45000)]))
 if(typeof raw==='number')throw Error('Campus release HTTP '+raw)
 const {header,digest:expected}=JSON.parse(decoder.decode(raw))
 if(header.version!==1||!valid(header.release)||!valid(header.places)||!valid(header.entrances)||
   !Array.isArray(header.digests)||header.digests.length!==256||!header.digests.every(valid)||
   await digest(encoder.encode(JSON.stringify(header)+'\n').buffer)!==expected)throw Error('Invalid campus release')
 signal.throwIfAborted()
 return freeze(header)
}

type Reply={hash:string,ids:Record<string,PlaceSummary>,names:Record<string,{key:string,hits:Hit[]}>}
type Entry={ctrl:AbortController,readers:Set<(reply:Reply|undefined)=>void>}
const reload=Object.freeze({status:'unavailable',reload:true} as const)

// WorldStreaming currently exposes a decode queue, but no public fetch queue.
// Never occupy a decode reservation or wait inside a staging job for a name.
export function directory(header:Header,signal:AbortSignal,transport:Transport=fetch){
 const pending=new Map<string,Entry>()
 let running=false,staging=0,required=false,expired=false
 function pump(){
  if(running||staging||required||signal.aborted)return
  if(expired){
   for(const e of pending.values())for(const deliver of e.readers)deliver(undefined)
   pending.clear()
   return
  }
  const first=pending.entries().next().value
  if(!first)return
  const [key,entry]=first
  running=true
  const {ctrl}=entry
  const timeout=AbortSignal.timeout(45000)
  const request=AbortSignal.any([ctrl.signal,timeout])
  const owned=()=>!signal.aborted&&pending.get(key)===entry
  function finish(reply?:Reply){
   if(!owned())return
   pending.delete(key)
   timeout.removeEventListener('abort',fail)
   for(const deliver of entry.readers)deliver(reply)
   running=false
   pump()
  }
  function fail(){finish()}
  timeout.addEventListener('abort',fail,{once:true})
  ctrl.signal.addEventListener('abort',fail,{once:true})
  const run=async()=>{
   const hash=await digest(encoder.encode(key).buffer)
   if(!owned())return
   const prefix=hash.slice(0,2)
   const raw=await read(transport,header.release+'/'+prefix+'.json',request)
   if(!owned())return
   if(typeof raw==='number'){
    if(raw===410)expired=true
    return fail()
   }
   const body=JSON.parse(decoder.decode(raw))
   if(body.release!==header.release||body.prefix!==prefix||!body.ids||!body.names||
     await digest(raw)!==header.digests[parseInt(prefix,16)])return fail()
   finish(freeze({...body,hash}))
  }
  void run().catch(fail)
 }
 function stop(){
  for(const e of pending.values()){
   e.ctrl.abort()
   for(const deliver of e.readers)deliver(undefined)
  }
  pending.clear()
 }
 signal.addEventListener('abort',stop,{once:true})
 async function request(key:string,byId:boolean,scope:Scope,reader?:AbortSignal):Promise<LookupResult>{
  if(signal.aborted||reader?.aborted)throw abort()
  if(expired)return reload
  return new Promise((resolve,reject)=>{
   let entry=pending.get(key)
   if(!entry){
    entry={ctrl:new AbortController(),readers:new Set()}
    pending.set(key,entry)
   }
   const current=entry
   function cancel(){
    current.readers.delete(deliver)
    reject(abort())
    if(!current.readers.size&&pending.get(key)===current){
     current.ctrl.abort()
     if(pending.get(key)===current)pending.delete(key)
    }
   }
   function deliver(page?:Reply){
    reader?.removeEventListener('abort',cancel)
    if(reader?.aborted||signal.aborted)return reject(abort())
    if(!page)return resolve(expired?reload:unavailable)
    // Only a verified complete bucket can prove absence.
    if(byId){
     const r=page.ids[page.hash]
     return resolve(r&&r.id!==key?unavailable:result(r))
    }
    const posting=page.names[page.hash]
    resolve(posting&&posting.key!==key?unavailable:choose(posting?.hits??[],scope))
   }
   current.readers.add(deliver)
   reader?.addEventListener('abort',cancel,{once:true})
   pump()
  })
 }
 return {
  begin(){staging++},end(){staging--;pump()},
  required(value:boolean){required=value;pump()},
  pending:()=>pending.size,
  lookup:(id:string,s?:AbortSignal)=>request(id,true,{},s),
  async resolve(text:string,scope:Scope={},s?:AbortSignal){
   if(scope.savedId)return request(scope.savedId,true,{},s)
   const key=normalize(text)
   if(!key)throw Error('empty input')
   return request(key,false,scope,s)
  }
 }
}
