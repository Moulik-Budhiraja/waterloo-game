// Bundled only by the local inspection command. No ordinary game imports.
import * as T from 'three'
import {project,choose} from '../level-of-detail/policy.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bind,openMaterials,plane} from '../material-library/index.ts'

const family:Record<string,string>={
 ash:'wood',aggregate:'concrete',brick:'brick',mortar:'concrete',plaster:'concrete',
 glass:'glass',optics:'glass',steel:'metals',hardware:'metals',rims:'metals',
 aluminium:'metals',channel:'metals',linen:'fabric',seat:'fabric',hair:'fabric',
 canvas:'fabric',denim:'fabric',knit:'fabric'
}
const targets:Record<string,number[]>={
 light:[1.8,8,0],stop:[0,2.405,0],bay:[0,.75,0],sedan:[-.773,.32,1.4471],person:[-.21,1.44,0]
}
export function referenceProbe(renderer:T.WebGLRenderer){
 if(!['127.0.0.1','localhost'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))throw Error('Local QA only')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1.6,.02,400)
 scene.background=new T.Color(0xb9c1c6)
 const key=new T.DirectionalLight(0xfff5e4,2.4),rim=new T.DirectionalLight(0xe4efff,1.4)
 key.position.set(-3,5,4);rim.position.set(3,2,-3)
 scene.add(key,rim,new T.HemisphereLight(0xffffff,0xa7a3a1,1.6))
 // Give bare metal a neutral studio reflection in addition to the two lamps.
 const generator=new T.PMREMGenerator(renderer)
 const reflection=generator.fromScene(scene,0,.1,100,{size:16})
 generator.dispose()
 scene.environment=reflection.texture
 scene.environmentIntensity=.62
 const target=new T.WebGLRenderTarget(1280,800,{colorSpace:T.SRGBColorSpace})
 let boundsForView:T.Box3|undefined
 let generation=0,failures=0,ready='',handles=0,closed=false
 let pending:Promise<unknown>|undefined
 let stage='closed',allocations=0
 function wait(event:string){
  if(event!=='art-reference-set/referenceReady'||!pending)throw Error('No inspection in progress')
  return pending
 }
 let reset=()=>{},controller:AbortController|undefined
 function cancel(){
  generation++;controller?.abort();reset();ready='';stage='closed';pending=undefined
 }
 async function load(id:string,reduced=false,lit=false,hold?:Promise<void>,fault='',decoded=false,onDecode?:()=>void){
  if(closed)throw Error('Inspection closed')
  if(!['bench','light','stop','bay','sedan','person'].includes(id))throw Error('Unknown candidate')
  cancel()
  stage='resolving'
  const token=generation
  controller=new AbortController()
  const signal=controller.signal
  const resources:(()=>void)[]=[]
  function own(dispose:()=>void){
   allocations++
   resources.push(()=>{try{dispose()}finally{allocations--}})
  }
  function release(){while(resources.length)resources.pop()!()}
  try{
   const response=await fetch('/assets/things/art-reference-set/'+id+(reduced?'-reduced':'')+'.glb',{signal})
   if(!response.ok)throw Error(id+' export')
   signal.throwIfAborted()
   stage='loading'
   const bytes=await response.arrayBuffer()
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    b=>b.toString(16).padStart(2,'0')).join('')
   const model=(await new GLTFLoader().parseAsync(fault==='file'?bytes.slice(0,9):bytes,'')).scene
   own(()=>model.traverse(o=>{
    if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
    if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
   }))
   onDecode?.()
   await hold
   signal.throwIfAborted()
   const photo=new Image()
   photo.src='/candidate-'+id+(fault==='photo'?'-missing':'')+'.png'
   const abortPhoto=()=>photo.removeAttribute('src')
   signal.addEventListener('abort',abortPhoto,{once:true})
   try{await photo.decode()}finally{signal.removeEventListener('abort',abortPhoto)}
   signal.throwIfAborted()
   const library=openMaterials(renderer,{decoded,corrupt:fault==='normal'})
   own(()=>library.release())
   if((await library.ready).event!=='materialsReady'||!library.pack)throw Error('material upload')
   signal.throwIfAborted()
   model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    o.frustumCulled=false
    const m=o.material as T.MeshStandardMaterial
    if(lit&&m.name==='optics')m.emissive.set(0xffb66b).multiplyScalar(3)
    const binding=bind(o,{owner:'art-reference-set',part:m.name,family:family[m.name]??'plastics',
       layout:'plain',roughness:m.roughness,metalness:m.metalness,opacity:m.opacity,wear:m.metalness===1?'clean':'used',
       frame:plane([0,0,0],[1,0,0],[0,1,0])},library)
    // Joined meshes span multiple faces. Select a metric plane per triangle
    // before sampling the library, including the seat tops and body sides.
    const compile=m.onBeforeCompile
    m.onBeforeCompile=function(shader,renderer){
     compile.call(this,shader,renderer)
     shader.vertexShader=shader.vertexShader.replace(/mlRest=vec3\(dot\(coord,[^;]+;/,'mlRest=rest;')
     shader.fragmentShader=shader.fragmentShader.replace('vec2 mlUV=mlRest.xy;',`
      vec3 axis=abs(cross(dFdx(mlRest),dFdy(mlRest)));
      vec2 mlUV=axis.x>max(axis.y,axis.z)?mlRest.zy:(axis.y>axis.z?mlRest.xz:mlRest.xy);`)
    }
    own(()=>binding.release())
   })
   if(id==='light'&&lit){
    // Warm downlight study. The head itself stays opaque.
    const light=new T.SpotLight(0xffb16e)
    light.position.set(1.887,7.935,0)
    light.target.position.set(1.887,0,0)
    light.power=2400
    light.angle=.74
    light.penumbra=.35
    scene.add(light,light.target)
    own(()=>{scene.remove(light,light.target);light.dispose()})
   }
   const bounds=new T.Box3().setFromObject(model,true)
   scene.add(model)
   own(()=>scene.remove(model))
   const prior=renderer.debug.onShaderError
   renderer.debug.onShaderError=(gl,program)=>{throw Error(id+' shader '+gl.getProgramInfoLog(program))}
   try{
    renderer.compile(scene,camera)
    // Force lazy program linking and the actual upload before readiness.
    frame(bounds.getCenter(new T.Vector3()).toArray(),12,0)
    const gl=renderer.getContext(),error=gl.getError()
    if(error!==gl.NO_ERROR)throw Error(id+' GL error '+error)
   }finally{renderer.debug.onShaderError=prior}
   if(token!==generation)throw Error('stale')
   stage='ready';ready=id;handles++;boundsForView=bounds
   reset=()=>{release();boundsForView=undefined;handles--;reset=()=>{}}
   return {id,digest,bytes:library.pack.bytes,compressed:library.pack.compressed,base:bounds.min.y,
    dimensions:bounds.getSize(new T.Vector3()).toArray(),center:bounds.getCenter(new T.Vector3()).toArray()}
  }catch(e){
   release()
   if(!signal.aborted){failures++;stage='closed'}
   throw e
  }
 }
 function frame(center:number[],radius:number,index:number){
  // The opposite side of the body hides the front wheel. At the rear
  // azimuth a 3 m orbit about that wheel would put the lens in the cabin.
  const point=new T.Vector3().fromArray(radius===3&&targets[ready]||center)
  if(radius===3&&ready==='sedan'&&index===2)point.set(-.7875,.32,-1.2879)
  const yaw=index*Math.PI/2,pitch=radius>200?1.45:.15
  camera.position.setFromSphericalCoords(radius,Math.PI/2-pitch,yaw).add(point)
  camera.lookAt(point)
  if(closed)throw Error('Inspection closed')
  const previous=stage
  stage='capturing'
  const face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  const old=renderer.getRenderTarget(),auto=renderer.info.autoReset,shadow=renderer.shadowMap.enabled
  const pixels=new Uint8Array(1280*800*4)
  try{
   renderer.shadowMap.enabled=false
   renderer.setRenderTarget(target)
   renderer.info.autoReset=false
   renderer.info.reset()
   renderer.render(scene,camera)
   const {calls,triangles}=renderer.info.render
   renderer.readRenderTargetPixels(target,0,0,1280,800,pixels)
   const extent=boundsForView?project(boundsForView,{camera,width:1280,height:800,profile:'desktop',pass:'colour',signature:ready}):0
   return {calls,triangles,pixels,extent}
  }finally{renderer.setRenderTarget(old,face,level);renderer.info.autoReset=auto;renderer.shadowMap.enabled=shadow;stage=previous}
 }
 function inspect(...args:Parameters<typeof load>){
  const result=load(...args)
  pending=result
  return result
 }
 // Each pose receives its own qualification after both images are measured.
 function select(extent:number,limit:number,qualified:boolean,full:number,reduced:number,calls:number){
  const common={draws:calls,bytes:0,missing:0}
  const levels=[{...common,triangles:full,level:0,limit:Infinity,qualified:true},
    {...common,triangles:reduced,level:1,limit,qualified}]
  return ['desktop','touch'].map(profile=>choose(levels,extent,profile).winner.level)
 }
 return {inspect,cancel,frame,scene,wait,select,counters:()=>({handles,ready,failures,stage,generation,allocations}),
  reset(){cancel();failures=0},
  close(){if(closed)return;closed=true;cancel();target.dispose();reflection.dispose()}}

}
