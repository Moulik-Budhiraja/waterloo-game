import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {select} from './detail.ts'

// Batch the exact, occupied poses by shared surface. Keep the old assembly
// submitted until the replacement has made it through the same frame.
export function grid(renderer:T.WebGLRenderer,models:Map<string,T.Object3D>,stress:boolean){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.1,250)
 camera.position.set(0,45,78);camera.lookAt(0,1,0);camera.updateMatrixWorld()
 const projection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const target=new T.WebGLRenderTarget(960,540)
 const rows=[...models].map(([name,root])=>{
  let triangles=0
  root.traverseVisible(m=>{if(m instanceof T.Mesh)triangles+=(m.geometry.index??m.geometry.attributes.position).count/3})
  return {name,triangles,root}
 })
 const largest=rows.reduce((a,b)=>a.triangles>b.triangles?a:b)
 const batches=new Map<T.Material,T.BufferGeometry[]>(),items=[]
 for(let i=0;i<=112;i++){
  const slot=i%112,level=slot<16?0:slot<48?1:2
  const {name,root}=stress?largest:rows[slot%16]
  const group=root.clone()
  group.position.x=(Math.floor(slot/2)%8-3.5)*8+(slot%2?1.5:-1.5)
  group.position.z=(3-Math.floor(slot/16))*8
  group.updateMatrixWorld(true)
  let triangles=0
  group.traverseVisible(m=>{
   if(!(m instanceof T.Mesh))return
   const g=m.geometry.clone()
   if(level){
    const index=select(m,projection,960,540,level)
    if(index)g.setIndex(index)
   }
   const n=(g.index??g.attributes.position).count/3
   if(!n){g.dispose();return}
   triangles+=n
   const flat=g.index?g.toNonIndexed():g
   if(flat!==g)g.dispose()
   flat.applyMatrix4(m.matrixWorld)
   if(!batches.has(m.material))batches.set(m.material,[])
   batches.get(m.material)!.push(flat)
  })
  items.push({name,level,triangles})
 }
 const sun=new T.DirectionalLight(0xfff1dc,2.1)
 sun.position.set(2,4,3)
 scene.add(sun,new T.HemisphereLight(0xf1f6ff,0xcabbab,1.65))
 const meshes:T.Mesh[]=[]
 for(const [material,parts] of batches){
  const mesh=new T.Mesh(mergeGeometries(parts),material)
  for(const g of parts)g.dispose()
  mesh.frustumCulled=false
  meshes.push(mesh);scene.add(mesh)
 }
 const direct=renderer.renderBufferDirect,previous=renderer.getRenderTarget()
 const ranges:number[]=[]
 try{
  renderer.renderBufferDirect=function(...args){
   const g=args[2],o=args[4]
   const count=(g.index??g.attributes.position).count
   ranges.push(Math.min(g.drawRange.count,count-g.drawRange.start)/3*(o instanceof T.InstancedMesh?o.count:1))
   direct.apply(this,args)
  }
  renderer.setRenderTarget(target)
  renderer.info.reset()
  renderer.render(scene,camera)
  const {calls,triangles}=renderer.info.render
  return {items,ranges,largest:largest.name,calls,triangles,textures:renderer.info.memory.textures}
 }finally{
  renderer.renderBufferDirect=direct;renderer.setRenderTarget(previous);target.dispose()
  for(const m of meshes)m.geometry.dispose()
 }
}
