import * as T from 'three'
import {catalogue} from './catalog.ts'
import {decode} from './codec.ts'

type FileInfo={name:string,bytes:number,sha256:string}
type Options={decoded?:boolean,first?:number,afterColour?:(signal:AbortSignal)=>Promise<void>,corrupt?:boolean}
type Status={event:'materialsReady'|'materialsFailed',generation:number,version:number,family:string|null,reason:string|null}
const root='/assets/things/material-library/'
async function request(url:string,signal:AbortSignal){
 const response=await fetch(root+url,{signal})
 if(!response.ok)throw Error(url+' '+response.status)
 return response
}
async function load(renderer:T.WebGLRenderer,signal:AbortSignal,options:Options){
 const manifest=await (await request('manifest.json',signal)).json()
 if(manifest.version!==1||manifest.files?.length!==2||JSON.stringify(manifest.families)!==JSON.stringify(catalogue.map(r=>r.family)))throw Error('Invalid material manifest')
 const compressed=!options.decoded&&renderer.extensions.has('EXT_texture_compression_bptc')
 const first=options.first??0
 if(!Number.isInteger(first)||first<0||first>9)throw Error('Invalid base level')
 let bytes=0
 const arrays:T.CompressedArrayTexture[]=[]
 try{
  for(let c=0;c<2;c++){
   const file:FileInfo=manifest.files[c]
   if(file.name!==['base.ktx2.bin','detail.ktx2.bin'][c])throw Error('Invalid channel order')
   const data=await (await request(file.name,signal)).arrayBuffer()
   if(c&&options.corrupt)new Uint8Array(data)[400]^=1
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')
   const view=new DataView(data)
   if(data.byteLength!==3495888||data.byteLength!==file.bytes||digest!==file.sha256||
    [171,75,84,88,32,50,48,187,13,10,26,10].some((v,i)=>view.getUint8(i)!==v)||
    [c?145:146,1,512,512,0,10,1,10,0].some((v,i)=>view.getUint32(12+i*4,true)!==v))throw Error('Invalid '+file.name)
   const mips=[]
   let end=data.byteLength
   for(let i=0;i<10;i++){
    const n=512>>i,size=160*Math.ceil(n/4)**2
    end-=size
    if([end,size,size].some((v,j)=>view.getBigUint64(80+i*24+j*8,true)!==BigInt(v)))throw Error('Incomplete mip chain')
    if(i<first)continue
    const blocks=new Uint8Array(data,end,size)
    const pixels=compressed?blocks:decode(blocks,n)
    bytes+=pixels.byteLength
    mips.push({width:n,height:n,data:pixels})
   }
   const tex=new T.CompressedArrayTexture(mips,512>>first,512>>first,10,T.RGBA_BPTC_Format)
   if(!compressed)Object.assign(tex,{format:T.RGBAFormat})
   tex.colorSpace=c?T.NoColorSpace:T.SRGBColorSpace
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.minFilter=T.LinearMipMapLinearFilter
   tex.needsUpdate=true
   arrays.push(tex)
   if(!c)await options.afterColour?.(signal)
  }
  signal.throwIfAborted()
  for(const tex of arrays){
   renderer.initTexture(tex)
   for(const mip of tex.mipmaps!)mip.data=new Uint8Array()
  }
  return {arrays,bytes,first,compressed}
 }catch(e){arrays.forEach(t=>t.dispose());throw e}
}
type Pack=Awaited<ReturnType<typeof load>>
const pools=new WeakMap<T.WebGLRenderer,ReturnType<typeof pool>>()
function pool(renderer:T.WebGLRenderer){
 let generation=0,owners=0,peak=0,timers=0
 let pack:Pack|undefined,last:Status|undefined,controller:AbortController|undefined,options:Options={}
 let ready:Promise<Status>
 const updates=new Set<()=>void>()
 const listeners=new Set<(s:Status)=>void>()
 function drop(){pack?.arrays.forEach(t=>t.dispose());pack=undefined}
 function invalidate(){generation++;controller?.abort();last=undefined}
 function start(next:Options={}){
  invalidate()
  options=next
  const id=generation,ctrl=controller=new AbortController()
  function publish(reason:string|null):Status{
   const s:Status={event:reason?'materialsFailed':'materialsReady',generation:id,version:1,family:null,reason}
   if(id===generation){last=s;for(const fn of listeners)fn(s)}
   return s
  }
  async function run(){
   for(let attempt=0;;attempt++){
    const abort=new AbortController()
    const cancel=()=>abort.abort()
    ctrl.signal.addEventListener('abort',cancel)
    timers++
    const timeout=setTimeout(cancel,8000)
    let error=''
    try{
     const result=await load(renderer,abort.signal,next)
     if(id!==generation||abort.signal.aborted){result.arrays.forEach(t=>t.dispose());throw Error('Obsolete generation')}
     peak=Math.max(peak,(pack?.bytes??0)+result.bytes)
     drop();pack=result;for(const update of updates)update()
     return publish(null)
    }catch(e){error=String(e)}
    finally{clearTimeout(timeout);timers--;ctrl.signal.removeEventListener('abort',cancel)}
    if(attempt||ctrl.signal.aborted||!abort.signal.aborted)return publish(error)
    await new Promise<void>(resolve=>{
     timers++
     const timer=setTimeout(finish,2000)
     function finish(){clearTimeout(timer);timers--;ctrl.signal.removeEventListener('abort',finish);resolve()}
     ctrl.signal.addEventListener('abort',finish)
    })
    if(ctrl.signal.aborted)return publish('Cancelled')
   }
  }
  return ready=run()
 }
 function lost(){invalidate();drop()}
 function restored(){start(options)}
 return {open(initial:Options){
  if(!owners++){
   renderer.domElement.addEventListener('webglcontextlost',lost)
   renderer.domElement.addEventListener('webglcontextrestored',restored)
   start(initial)
  }
  const releases=new Set<()=>void>()
  const mine=new Set<(s:Status)=>void>()
  let closed=false
  return {get ready(){return ready},get pack(){return closed?undefined:pack},
   retry(next:Options=options){if(closed)throw Error('Released');return start(next)},
   attach(update:()=>void,release:()=>void){
    if(closed)throw Error('Released')
    releases.add(release);updates.add(update)
    return ()=>{releases.delete(release);updates.delete(update)}
   },
   subscribe(fn:(s:Status)=>void){
    if(closed)throw Error('Released')
    const listener=(s:Status)=>fn(s)
    mine.add(listener);listeners.add(listener);if(last)fn(last)
    return ()=>{listeners.delete(listener);mine.delete(listener)}
   },
   stats:()=>({generation,owners,listeners:listeners.size,timers,peak,bytes:pack?.bytes??0,arrays:pack?.arrays.length??0,levels:pack?10-pack.first:0,compressed:pack?.compressed??false,status:last}),
   release(){
    if(closed)return
    closed=true;for(const fn of releases)fn()
    for(const fn of mine)listeners.delete(fn)
    mine.clear()
    if(--owners)return
    invalidate();drop()
    renderer.domElement.removeEventListener('webglcontextlost',lost)
    renderer.domElement.removeEventListener('webglcontextrestored',restored)
   }}
 }}
}
export function openMaterials(renderer:T.WebGLRenderer,options:Options={}){
 let state=pools.get(renderer)
 if(!state){state=pool(renderer);pools.set(renderer,state)}
 return state.open(options)
}
export type Materials=ReturnType<typeof openMaterials>
