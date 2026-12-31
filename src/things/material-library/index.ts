import {chart,type RestFrame} from './frame.ts'
export {arc,chart,plane} from './frame.ts'
import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {catalogue,describe,wearStates,hash,bucket,type Wear} from './catalog.ts'
import {codes,explicit,tracked,run} from './world.ts'
import {sampling,restoring,terrainShader} from './shader.ts'
import type {Materials} from './resources.ts'
export {openMaterials} from './resources.ts'
export {describe,bucket,hash,wearStates,catalogue} from './catalog.ts'
type Pair=[number,number]
type RGB=[number,number,number]
export type Descriptor={owner:string,part:string,family:string,run?:string,seed?:number,wear?:Wear,tint?:RGB,
 colour?:RGB,opacity?:number,metalness?:number,roughness?:number,layout?:string,contact?:number,damage?:number,
 printed?:number,emission?:number,cutout?:number,uvSet?:number,grain?:Pair,frame?:RestFrame,disabled?:number,fine?:number}
type Environment={exposure?:number,wetness?:number,snow?:number,frost?:number,occlusion?:number,season?:RGB}
const finishes=new Map<string,Partial<Descriptor>>()
export function registerFinish(id:string,parent:string,overrides:Partial<Descriptor>){
 if(!id||finishes.has(id)||catalogue.some(r=>r.family===id))throw Error('Duplicate finish')
 const base=finishes.get(parent)??{family:describe(parent).family}
 const value={...base,...overrides,family:base.family}
 finishes.set(id,value)
 return ()=>{if(finishes.get(id)===value)finishes.delete(id)}
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
let env:Environment={}
export function setEnvironment(frame:Environment){
 env={...frame}
 for(const k of ['exposure','wetness','snow','frost','occlusion'] as const)if(env[k]!=null)env[k]=clamp(env[k]!)
}
export function resolve(input:Descriptor){
 const parent=finishes.get(input.family)
 const d=parent?{...parent,...input,family:parent.family!}:input
 const r=describe(d.family)
 if(!d.owner||!d.part||d.seed!=null&&(!Number.isInteger(d.seed)||d.seed<0||d.seed>4294967295))throw Error('Invalid surface identity')
 const seed=d.seed??hash(d.run??d.owner,d.run??d.part,input.family)
 const wear=d.wear??bucket(seed%100)
 if(!wearStates.includes(wear))throw Error('Invalid wear')
 return {d,r,seed,wear}
}
export function uniforms(input:Descriptor,materials:Materials){
 const {d,r,seed,wear}=resolve(input),pack=materials.pack
 const tint=r.colour.map((v,i)=>(d.tint?.[i]??1)*(d.colour?.[i]??v)/v*(env.season?.[i]??1))
 return {mlBase:{value:pack?.arrays[0]},mlDetail:{value:pack?.arrays[1]},mlSeed:{value:seed},
  mlRecipe:{value:[r.layer,r.side,r.scale,wear==='worn'?.36:wear==='used'?.12:0]},
  mlControls:{value:[r.roughness,(d.roughness??r.roughness)-r.roughness,d.metalness??-1,d.opacity??r.opacity]},
  mlWeather:{value:[env.exposure??1,env.wetness??0,env.snow??0,env.frost??0]},mlMean:{value:r.colour},mlTint:{value:tint},mlMasks:{value:[d.contact??0,d.damage??0,d.printed??0,d.emission??0]},
  mlDisabled:{value:d.disabled??0},mlFine:{value:d.fine??0},
  mlLayout:{value:!d.layout&&['brick','pavers'].includes(d.family)?1:0}}
}
const active=new WeakMap<object,Descriptor>()
export function surfaceAt(hit:{object:object,groundClass?:unknown,face?:{a:number}}){
 let d=active.get(hit.object)
 const mesh=hit.object as T.Mesh
 const binding=tracked.get(mesh.material)
 if(!d&&binding?.active()){
  const name=binding.kind==='fields'?({walk:'concrete',pavers:'pavers',road:'asphalt',lawn:'vegetation'} as Record<string,string>)[String(hit.groundClass)]
   :binding.kind==='leaves'?'vegetation':binding.kind==='pane'||binding.kind==='door'?'glass'
   :hit.face?codes[mesh.geometry.getAttribute('surface')?.getX(hit.face.a)]:undefined
  if(name)d=run(name)
 }
 return {owner:d?.owner??null,part:d?.part??null,family:d?.family??null,groundClass:hit.groundClass,coating:env}
}
export function bind(part:T.Mesh,descriptor:Descriptor,materials:Materials){
 const source=part.material,world=tracked.get(source)
 if(Array.isArray(source)&&world?.kind!=='pane')throw Error('Expected a single finish')
 const owner=Array.isArray(source)?source[0]:source,original=owner.customProgramCacheKey()
 const separate=world&&world.kind!=='fields'
 const m:T.Material&{finishBinding?:number}=separate?owner.clone():owner
 const compile=separate?world.compile:m.onBeforeCompile,key=m.customProgramCacheKey
 // A part-specific override replaces both shared passes. Restore the
 // usual double-sided draw on its local material until release.
 if(Array.isArray(source))m.side=T.DoubleSide
 let current=resolve(descriptor).d,values=uniforms(current,materials),released=false,waiting=false
 const terrain=original.startsWith('fields')
 const scale=part.getWorldScale(new T.Vector3())
 const frame=terrain?undefined:current.frame??chart(part.geometry,scale,current.uvSet)
 if(!terrain&&!frame)throw Error('Zero-area part '+current.part)
 const saved={opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite,alphaTest:m.alphaTest}
 function apply(){
  active.set(part,current)
  if(!terrain){
   const glass=current.family==='glass'
   m.opacity=current.opacity??(glass&&!saved.transparent?.18:saved.opacity)
   if(m.transparent!==(glass||saved.transparent))m.needsUpdate=true
   m.transparent=glass||saved.transparent;m.depthWrite=glass&&!saved.transparent?false:saved.depthWrite
   m.alphaTest=current.cutout??saved.alphaTest
  }
 }
 const unbind=materials.attach(()=>handle.update({}),()=>handle.release())
 if(separate)part.material=m
 explicit.add(m)
 apply()
 m.customProgramCacheKey=()=>original+(materials.pack?'-material-library-1':'-material-library-loading')
 m.onBeforeCompile=(shader,renderer)=>{
  compile.call(m,shader,renderer)
  // The old arrays have discarded their CPU mip data. Use the material
  // recipe without sampling those arrays until their replacements arrive.
  waiting=!materials.pack
  const sample=waiting?restoring:sampling
  Object.assign(shader.uniforms,values)
  if(waiting){delete shader.uniforms.mlBase;delete shader.uniforms.mlDetail}
  if(terrain)shader.fragmentShader=terrainShader(shader.fragmentShader,sample)
  else{
   const grain=current.grain??[1,0]
   const axis=new T.Vector2(...grain).normalize()
   Object.assign(shader.uniforms,{mlScale:{value:scale},mlOrigin:{value:frame!.origin},mlU:{value:frame!.u},mlV:{value:frame!.v},mlGrain:{value:axis}})
   shader.vertexShader='uniform vec3 mlScale,mlOrigin,mlU,mlV;uniform vec2 mlGrain;varying vec3 mlRest;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 rest=position*mlScale-mlOrigin;
    vec2 coord=vec2(dot(rest,mlU),dot(rest,mlV));
    mlRest=vec3(dot(coord,mlGrain),dot(coord,vec2(-mlGrain.y,mlGrain.x)),0.);`)
   shader.fragmentShader=sample+'varying vec3 mlRest;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 mlUV=mlRest.xy;
    Finish ml=mlSample(mlUV,dFdx(mlUV),dFdy(mlUV));
    diffuseColor.rgb*=mix(ml.colour/mlMean,vec3(1.),max(mlMasks.z,mlMasks.w));`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=ml.rough;')
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=ml.metal;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 mlX=dFdx(-vViewPosition),mlY=dFdy(-vViewPosition);vec2 mlA=dFdx(mlUV),mlB=dFdy(mlUV);float mlDet=mlA.x*mlB.y-mlA.y*mlB.x;if(abs(mlDet)>1.e-12)normal=normalize(normal+sign(mlDet)*(ml.slope.x*normalize(mlX*mlB.y-mlY*mlA.y)+ml.slope.y*normalize(mlY*mlA.x-mlX*mlB.x)));')
  }
 }
 m.needsUpdate=true
 // The renderer can reuse a program across bindings, but not its uniform table.
 m.finishBinding=m.version
 const handle={update(patch:Partial<Descriptor>,replace=false){
  if(released)throw Error('Released binding')
  const next=resolve(replace?patch as Descriptor:{...current,...patch}).d
  // Coalesce edits in the descriptor. The pool replays it once the new
  // arrays are installed, unless the owner has released this binding.
  if(!materials.pack){current=next;return}
  const u=uniforms(next,materials)
  for(const k of Object.keys(values) as (keyof typeof values)[])values[k].value=u[k].value
  if(waiting){waiting=false;m.needsUpdate=true}
  current=next;apply()
 },release(){
  if(released)return
  released=true;explicit.delete(m);unbind();active.delete(part);Object.assign(m,saved)
  delete m.finishBinding
  m.onBeforeCompile=compile;m.customProgramCacheKey=key;m.needsUpdate=true
  if(separate){if(part.material===m)part.material=source;m.dispose()}
 }}
 return handle
}
export type Frame={position:Pair,u?:Pair,v?:Pair}
export function metric(frame:Frame){
 const [x,y]=frame.u??[1,0], [s,t]=frame.v??[0,1]
 const n=Math.hypot(x,y),m=Math.hypot(s,t)
 if(!n&&!m)throw Error('Zero area')
 const a=n?[x/n,y/n]:[t/m,-s/m],det=x*t-y*s
 const b=det<0?[a[1],-a[0]]:[-a[1],a[0]]
 return {a,b,projected:!det,point:[a,b].map(([u,v])=>u*frame.position[0]+v*frame.position[1])}
}
export function sampleSurface(descriptor:Descriptor,frame:Frame,footprint:[Pair,Pair],renderer:T.WebGLRenderer,materials:Materials,n=1,mode=0){
 if(!materials.pack)throw Error('Materials unavailable')
 const {seed,r}=resolve(descriptor),basis=metric(frame)
 const target=new T.WebGLRenderTarget(n,n,{type:T.FloatType,depthBuffer:false})
 const shader=new T.ShaderMaterial({uniforms:{...uniforms(descriptor,materials),centre:{value:basis.point},stepX:{value:footprint[0]},stepY:{value:footprint[1]},size:{value:n},channel:{value:mode}},
 vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:sampling+`
 uniform vec2 centre,stepX,stepY;
 uniform float size,channel;
 void main(){
  vec2 ij=gl_FragCoord.xy-size*.5;
  vec2 p=centre+stepX*ij.x+stepY*ij.y;
  Finish f=mlSample(p,stepX,stepY);
  gl_FragColor=channel==1.?vec4(f.slope,f.metal,f.wear):channel==2.?vec4(f.colour.r,f.slope,f.rough):vec4(f.colour,f.rough);
 }`})
 const quad=new FullScreenQuad(shader),previous=renderer.getRenderTarget()
 const read=()=>{
  const out=new Float32Array(n*n*4)
  renderer.setRenderTarget(target);quad.render(renderer);renderer.readRenderTargetPixels(target,0,0,n,n,out)
  return out
 }
 try{
  const data=read()
  if(n>1)return data
  shader.uniforms.channel.value=1
  const [x,y,metalness,wear]=read()
  const normal=new T.Vector3(x*basis.a[0]+y*basis.b[0],1,x*basis.a[1]+y*basis.b[1]).normalize().toArray()
  return {colour:Array.from(data.slice(0,3)),normal,roughness:data[3],metalness,wear,opacity:descriptor.opacity??r.opacity,family:r.family,seed,projected:basis.projected}
 }finally{renderer.setRenderTarget(previous);target.dispose();shader.dispose();quad.dispose()}
}
