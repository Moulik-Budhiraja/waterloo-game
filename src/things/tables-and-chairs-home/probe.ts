import * as T from 'three'
import type {assemble} from './render.ts'
type Assembly=Awaited<ReturnType<typeof assemble>>

// Reuse the two decoded batches. Force submissions even behind the recording
// camera, and count at the actual driver boundary before renderer.info resets.
export function stress(renderer:T.WebGLRenderer,camera:T.Camera,dining:Assembly,lounge:Assembly){
 const scene=new T.Scene(),counts=new Map<T.Object3D,number>()
 scene.add(new T.HemisphereLight(0xfff9ef,0xb1a59c,1.5))
 let triangles=0,calls=0
 for(let i=0;i<56;i++)for(const [batch,n] of [[dining,7],[lounge,4]] as const){
  if(batch.root.children.length!==1)throw Error('Expected one opaque batch')
  const copy=batch.root.clone()
  copy.position.set((i%8)*9,3.099,Math.floor(i/8)*9)
  const mesh=copy.children[0]
  mesh.frustumCulled=false
  counts.set(mesh,n)
  scene.add(copy)
 }
 const original=renderer.renderBufferDirect,submitted=new Set<T.Object3D>()
 renderer.renderBufferDirect=function(...args){
  const [,,geo,,mesh]=args
  if(counts.has(mesh)){
   calls++;submitted.add(mesh)
   triangles+=Math.min(geo.drawRange.count,geo.index?.count??geo.getAttribute('position').count)/3
  }
  return original.apply(this,args)
 }
 try{
  renderer.render(scene,camera)
  return {triangles,calls,pieces:[...submitted].reduce((n,m)=>n+counts.get(m)!,0)}
 }finally{renderer.renderBufferDirect=original;scene.clear()}
}
