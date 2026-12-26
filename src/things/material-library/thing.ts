import {probe} from './audit.ts'
import type {Thing} from '../feature-modules/index.ts'
import {Ground} from '../../height.ts'
import {Terrain} from '../../terrain.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {run} from './world.ts'
import {graphics} from './bridge.ts'
import * as library from './index.ts'
import type {Descriptor,Frame} from './index.ts'
import type {Materials} from './resources.ts'

type Local={terrain:Terrain,freeze():void,render():void}
export default {
 id:'material-library',
 setup(ctx){
  const bridge=graphics.get(ctx.gfx)
  if(!bridge)return {}
  const {renderer}=bridge
  const service={...library,open:(options={})=>library.openMaterials(renderer,options)}
  const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  const game=()=>(window as unknown as {walk:Local}).walk
  let ref:Materials|undefined,second:Materials|undefined,sub:undefined|(()=>void)
  let d:Descriptor|undefined,legacy=false,decoded=false,first=0
  let bindings:ReturnType<typeof library.bind>[]=[]
  let bound:object[]=[]
  const near=ctx.camera.clone()
  function clear(){bindings.forEach(h=>h.release());bindings=[];bound=[]}
  function apply(){
   ctx.gfx.finishes.update(ref,legacy,local?713:undefined)
   if(!ref?.pack||!d||legacy){clear();return}
   const tiles=[...game().terrain.tiles.values()]
   if(bindings.length!==tiles.length||tiles.some(({mesh},i)=>bound[i]!==mesh)){
    clear()
    bound=tiles.map(t=>t.mesh)
    bindings=tiles.map(({mesh})=>library.bind(mesh,d!,ref!))
   }else bindings.forEach(h=>h.update(d!,true))
  }
  function open(stall?: (signal:AbortSignal)=>Promise<void>){
   if(!ref){
    ref=service.open({decoded,first,afterColour:stall})
    sub=ref.subscribe(s=>{if(s.event==='materialsReady')apply()})
   }
   return ref
  }
  function close(){
   ctx.gfx.finishes.update();clear();sub?.();ref?.release();second?.release();ref=second=undefined
  }
  open()
  const reset=()=>ctx.gfx.finishes.update()
  renderer.domElement.addEventListener('webglcontextlost',reset)
  ctx.onCleanup(()=>renderer.domElement.removeEventListener('webglcontextlost',reset))
  ctx.onCleanup(close)
  if(!local)return {service}
  const qa={
   async survey(){
    const campus=await (await fetch('/assets/campus.json')).json()
    const ground=new Ground(await (await fetch('/assets/ground.bin')).arrayBuffer())
    const t=new Terrain(campus,ground,ctx.gfx)
    return {t,read:()=>probe(renderer,t)}
   },
   probe:(point?:number[],exposure?:number)=>probe(renderer,game().terrain,point,exposure),
   reset(){
    game().freeze();clear();d=undefined;legacy=false;near.copy(ctx.camera)
    bridge!.camera=near.clone();library.setEnvironment({})
   },
   pose(t:number|string){
    const c=bridge!.camera=near.clone()
    if(t==='near'||t==='rain')return
    const h=t==='wide'?30:t==='flight'?150:Number(t)
    c.position.set(57.8,5.207+h,58.1+h/2);c.lookAt(57.8,5.207,58.1);c.updateMatrixWorld()
   },
   async override(input:Partial<Descriptor>|null){
    if(!input){clear();d=undefined;return}
    const next={owner:'two-row',part:'ground',family:'pavers',wear:'used',seed:713,...input} as Descriptor
    if(next.family==='pavers')next.layout='owner'
    library.resolve(next)
    d=next
    await open().ready;apply()
   },
   bind(mesh:Parameters<typeof library.bind>[0],descriptor:Descriptor){return library.bind(mesh,descriptor,open())},
   async mode(options:{residency?:'auto'|'full'|'constrained',legacy?:boolean,decoded?:boolean,first?:number,disabled?:number,fine?:number,environment?:Parameters<typeof library.setEnvironment>[0]}){
    if(options.residency){
     const c=bridge!.camera??ctx.camera
     // All QA carriers are ground surfaces. Retain a conservative guard
     // band for slopes and the nearest edge of the camera frustum.
     const height=c.position.y-ctx.player.y
     options.first=options.residency==='full'||height<(d?30:100)?0:2
    }
    if(options.environment)library.setEnvironment(options.environment)
    legacy=options.legacy??legacy
    if(d)d={...d,disabled:options.disabled??d.disabled,fine:options.fine??d.fine}
    if((options.first??first)!==first||(options.decoded??decoded)!==decoded){
     decoded=options.decoded??decoded;first=options.first??first
     if(ref)await ref.retry({decoded,first})
    }
    apply()
   },
   sample(input:Partial<Descriptor>={},frame:Frame={position:[57.8,58.1]},step=.001,n=1,channel=0){
    if(!ref)throw Error('No active binding')
    return library.sampleSurface({...(d??run(input.family??'pavers',713)),layout:'owner',...input},frame,[[step,0],[0,step]],renderer,ref,n,channel)
   },
   forceBucket(n:number){const wear=library.bucket(n);if(d){d={...d,wear};apply()}return wear},
   async fault(name:string){
    const stall=(signal:AbortSignal)=>new Promise<void>((_,reject)=>signal.addEventListener('abort',()=>reject(Error('Stalled')),{once:true}))
    switch(name){
     case 'retain':second??=service.open();break
     case 'release':clear();sub?.();ref?.release();ref=undefined;break
     case 'cancel':close();break
     case 'reopen':return open().ready
     case 'stall':return open().retry({first,decoded,afterColour:stall})
     case 'cold':close();return open(stall).ready
     case 'corrupt':return open().retry({first,decoded,corrupt:true})
     case 'lost':renderer.forceContextLoss();break
     case 'restore':renderer.forceContextRestore();break
     case 'retry':await open().retry({first,decoded});apply();break
     default:throw Error('Unknown fault')
    }
   },
   stats(){
    const gl=renderer.getContext()
    return {...(ref??second)?.stats(),bindings:d?bindings.length:ctx.gfx.finishes.count,descriptor:d??null,
     samplers:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),textures:renderer.info.memory.textures}
   },
   async settled(){
    await Promise.all(game().terrain.pending.values())
    const result=await ref?.ready
    apply()
    return result
   }
  }
  bridge.qa=qa
  const unregister='__take' in window?registerCapture('material-library',{
   async prepare(params,seed){
    qa.reset();if(!(params as {city?:boolean}).city)await qa.override({...params as Descriptor,seed})
    return {seed,params}
   },
   async ready(){await qa.settled()},
   target(){return [57.8,5.207,58.1]},
   observe(){return {binding:d??null,count:d?bindings.length:ctx.gfx.finishes.count}},
   dispose(){clear();bridge.camera=undefined}
  }):()=>{}
  ctx.onCleanup(()=>{unregister();bridge.camera=undefined;bridge.qa=undefined})
  return {service}
 }
} satisfies Thing
