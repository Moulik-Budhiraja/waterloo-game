import * as T from 'three'
import {projected,trial,chosen,frontIndices} from './visibility.ts'
import type {Frame} from './index.ts'
import type {upholster} from './fabric.ts'

type Seat=ReturnType<typeof upholster>
type View={renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,models:Seat[],frame:Frame}
function pixels(r:T.WebGLRenderer){
 const gl=r.getContext(),bytes=new Uint8Array(960*540*4)
 gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
 return bytes
}
function delta(a:Uint8Array,b:Uint8Array){
 let peak=0
 const u=new Uint32Array(a.buffer),v=new Uint32Array(b.buffer)
 for(let i=0;i<u.length;i++)if(u[i]!==v[i])for(let j=i*4;j<i*4+3;j++)peak=Math.max(peak,Math.abs(a[j]-b[j]))
 return peak
}
export function levels({renderer:r,scene,camera:c,models,frame}:View){
 const target=new T.Vector3(4,.65,3),ray=c.position.clone().sub(target).normalize()
 const origin=models[0].mesh.position
 function render(i:number){
  models.forEach(({mesh},j)=>mesh.visible=i===j)
  r.render(scene,c)
  return pixels(r)
 }
 function sample(width:number){
  const attempt=trial(width),level=chosen(width),reference=render(0)
  return {width,attempt,trialError:delta(reference,render(attempt)),level,error:delta(reference,render(level))}
 }
 const thresholds=[101,100,99,25,24,23].map(goal=>{
  let low=2.5,high=500
  for(let i=0;i<26;i++){
   const d=(low+high)/2
   c.position.copy(target).addScaledVector(ray,d);c.updateMatrixWorld()
   if(projected(frame,c,origin)>goal)low=d;else high=d
  }
  c.position.copy(target).addScaledVector(ray,low);c.updateMatrixWorld()
  return sample(projected(frame,c,origin))
 })
 c.up.set(0,0,-1)
 const flight=[40,100,300,...Array.from({length:201},(_,i)=>40+(100-Math.abs(i-100))*2.6)].map(y=>{
  c.position.set(4,y,3);c.lookAt(target);c.updateMatrixWorld()
  return {y,...sample(projected(frame,c,origin))}
 })
 return {thresholds,flight}
}
export function grid({renderer:r,scene,camera:c,models,frame}:View){
 const draw=r.renderBufferDirect,roots=new Set<T.Object3D>()
 let calls=0,triangles=0
 r.renderBufferDirect=function(...args){
  calls++;triangles+=Math.min(args[2].index!.count,args[2].drawRange.count)/3;roots.add(args[4])
  draw.apply(this,args)
 }
 function run(actual:boolean,broken:boolean,switching:boolean){
  const list:T.Mesh[]=[],counts=[0,0,0],before=r.info.memory.textures
  try{
   for(let i=0;i<56;i++){
    const position=new T.Vector3(2+i%8*4,0,2+Math.floor(i/8)*4)
    const rank=switching?(i+24)%56:i
    const level=actual?chosen(projected(frame,c,position)):rank<8?0:rank<24?1:2
    counts[level]++
    const mesh=models[level].mesh.clone()
    mesh.position.copy(position);mesh.frustumCulled=false;mesh.visible=true
    mesh.geometry=mesh.geometry.clone()
    const g=mesh.geometry
    if(broken){
     const panels=g.attributes.panelIndex,indices=Array.from(g.index!.array)
     g.setIndex(indices.filter((_,j)=>panels.getX(indices[j-j%3])!==1))
    }
    scene.add(mesh);list.push(mesh)
   }
   // Check the complete image against unfiltered hardware backface culling.
   r.render(scene,c)
   const reference=pixels(r)
   for(const mesh of list){
    const index=mesh.geometry.index!
    const selected=frontIndices(mesh.geometry,c.position.clone().sub(mesh.position))
    index.array.set(selected)
    mesh.geometry.setDrawRange(0,selected.length)
    index.needsUpdate=true
   }
   calls=triangles=0;roots.clear()
   r.render(scene,c)
   return {actual,broken,switching,counts,calls,triangles,roots:roots.size,textures:r.info.memory.textures-before,error:delta(reference,pixels(r))}
  }finally{for(const mesh of list){scene.remove(mesh);mesh.geometry.dispose()}}
 }
 try{return [false,true].flatMap(actual=>[run(actual,false,false),run(actual,true,false),run(actual,false,true)])}
 finally{r.renderBufferDirect=draw}
}
