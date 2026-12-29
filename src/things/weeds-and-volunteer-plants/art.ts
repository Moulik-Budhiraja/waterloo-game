import {ranges} from './range.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Materials} from '../material-library/resources.ts'
import {names,owner} from './sites.ts'
import {heights,type Pose} from './season.ts'

export type Library=typeof import('../material-library/index.ts') & {open():Materials}
export const url='/assets/things/'+owner+'/volunteers.glb'
export async function load(signal:AbortSignal){
 const response=await fetch(url,{signal})
 if(!response.ok)throw Error(url+' '+response.status)
 const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
 const parts=new Map<string,T.BufferGeometry>()
 scene.traverse(o=>{
  if(o instanceof T.Mesh){
   o.material.dispose()
   parts.set(o.name,o.geometry)
  }
 })
 const release=()=>parts.forEach(g=>g.dispose())
 try{
  signal.throwIfAborted()
  for(const name of names)for(let i=0;i<3;i++){
   const key=name+'-'+i,g=parts.get(key)
   if(!g?.index||!g.attributes.color||!g.attributes.uv||g.index.count>576)throw Error('Invalid '+key+' in '+url)
  }
  return {parts,release}
 }catch(e){release();throw e}
}
export type Art=Awaited<ReturnType<typeof load>>

// The original triangles are also the exact fallback for unresolved distant
// coverage. Compact closed heads before submission, without replacing the plant
// by a camera-facing quad. One interleaved 64-byte record per occupied root.
export function batch(key:string,source:T.BufferGeometry,capacity:number,materials:Materials,lib:Library,reference:()=>boolean,mask:{value:boolean}){
 const species=names.findIndex(n=>key.startsWith(n+'-'))
 const g=new T.InstancedBufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))g.setAttribute(name,attr)
 g.setIndex(source.index)
 const data=new T.InstancedInterleavedBuffer(new Float32Array(capacity*16),16)
 data.setUsage(T.DynamicDrawUsage)
 for(const [i,k] of ['collar','habit','motion','surfaceState'].entries())
  g.setAttribute(k,new T.InterleavedBufferAttribute(data,4,i*4))
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.68})
 const mesh=new T.Mesh(g,m)
 mesh.name=owner+'/'+key
 mesh.frustumCulled=false
 const finish=lib.describe('vegetation')
 const binding=lib.bind(mesh,{owner,part:key,family:finish.family,roughness:finish.roughness,metalness:0},materials)
 binding.update({grain:[1,0]})
 const compile=m.onBeforeCompile,cache=m.customProgramCacheKey
 m.customProgramCacheKey=()=>cache.call(m)+'-'+owner
 m.onBeforeCompile=(s,r)=>{
  compile.call(m,s,r)
  s.uniforms.weedMask=mask
  s.uniforms.weedOffset={value:1+species*7203+Number(key.at(-1))*2401}
  s.uniforms.plantShape={value:new T.Vector2(heights[species],species)}
  s.vertexShader=`
   uniform vec2 plantShape; uniform float weedOffset;
   attribute vec4 collar,habit,motion,surfaceState;
   varying float weedID; varying vec4 weedTint;
   varying float weedAbove,weedCut,weedBrown;
  `+s.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   float c=cos(collar.w),sn=sin(collar.w);
   mat2 spin=mat2(c,sn,-sn,c);
   objectNormal.xz=spin*objectNormal.xz;
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float h=clamp(position.y/plantShape.x,0.,1.);
   transformed.xz=spin*position.xz*habit.x+motion.xy*h*h;
   transformed.y*=habit.y;
   float rise=dot(transformed.xz,surfaceState.xy);
   transformed.y+=rise*(1.-smoothstep(0.,.1,h));
   weedAbove=transformed.y-rise-motion.z;
   weedCut=surfaceState.w-transformed.y;
   transformed+=collar.xyz;
   float tag=floor(uv.x+.5);
   float stage=floor(habit.w);
   weedBrown=fract(habit.w)*2.;
   if(tag==2.&&stage!=2.||tag==1.&&(stage==0.||(plantShape.y==0.&&stage==2.)))weedAbove=-1.;
   weedID=float(gl_InstanceID)+weedOffset;
   weedTint=vec4(habit.z,motion.w,surfaceState.z,tag>0.&&stage==2.?1.:0.);
  `)
  s.fragmentShader='uniform bool weedMask; uniform vec2 plantShape; varying float weedID; varying vec4 weedTint; varying float weedAbove,weedCut,weedBrown;\n'+s.fragmentShader.replace('#include <dithering_fragment>',`
   #include <dithering_fragment>
   if(weedMask)gl_FragColor=vec4(mod(weedID,256.)/255.,floor(weedID/256.)/255.,0.,1.);
  `).replace('#include <color_fragment>',`
   #include <color_fragment>
   if(weedAbove<0.||weedCut<0.)discard;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.515,.356,.114),weedTint.x);
   diffuseColor.rgb=mix(diffuseColor.rgb,plantShape.y==0.?vec3(.73,.708,.565):plantShape.y==1.?vec3(.223,.136,.053):vec3(.65,.55,.36),weedTint.w);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2195,.1195,.0595),weedBrown);
   diffuseColor.rgb*=gl_FrontFacing?1.:.87;
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.19*weedTint.y),vec3(.82,.86,.89),.55*weedTint.z);
  `)
 }
 let current:Pose[]=[]
 const prepare=ranges(source,g,heights[species],species===0)
 mesh.onBeforeRender=(renderer,_scene,camera)=>prepare(renderer,camera,current,reference())
 function update(rows:Pose[]){
  current=rows
  rows.forEach((p,i)=>{
   const n=p.normal
   data.array.set([p.x,p.y,p.z,p.turn,p.width,p.scale,p.dry,(p.head==='seed'?2:p.head==='closed'?0:1)+p.brown*.5,
    ...p.tip,p.snow,p.wet,-n.x/n.y,-n.z/n.y,p.frost,p.height>=heights[species]*p.scale?2:p.height],16*i)
  })
  data.needsUpdate=true
  g.instanceCount=rows.length
  mesh.visible=!!rows.length
 }
 function cost(eye:T.Vector3){
  let individual=0
  for(const p of current){
   const t=T.MathUtils.clamp((Math.hypot(eye.x-p.x,eye.y-p.y,eye.z-p.z)-8)/4,0,1)
   individual+=1-t*t*(3-2*t)
  }
  const triangles=source.index!.count/3
  return {triangles:triangles*current.length,individual:triangles*individual,bytes:data.array.byteLength}
 }
 return {mesh,capacity,update,cost,dispose(){
  mesh.removeFromParent();binding.release();g.dispose();m.dispose()
 }}
}
