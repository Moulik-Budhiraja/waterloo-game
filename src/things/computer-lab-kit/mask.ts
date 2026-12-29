import * as T from 'three'
import type {Room} from '../../room.ts'

// Reuse the room's transforms and depth at full resolution, excluding slide overlays.
export function coverage(renderer:T.WebGLRenderer,camera:T.Camera,room:Room,group:T.Group){
 const {x:w,y:h}=renderer.getDrawingBufferSize(new T.Vector2())
 const white=new T.MeshBasicMaterial({color:0xffffff}),black=new T.MeshBasicMaterial({color:0})
 const target=new T.WebGLRenderTarget(w,h),saved=renderer.getRenderTarget()
 const pixels=new Uint8Array(4*w*h),scene=new T.Scene()
 room.group.updateWorldMatrix(true,true)
 room.group.traverseVisible(obj=>{
  if(!(obj instanceof T.Mesh)||obj.material.transparent)return
  const mesh=obj instanceof T.InstancedMesh?new T.InstancedMesh(obj.geometry,black,obj.count):
   new T.Mesh(obj.geometry,obj.parent===group?white:black)
  if(mesh instanceof T.InstancedMesh&&obj instanceof T.InstancedMesh)mesh.instanceMatrix=obj.instanceMatrix
  mesh.matrixAutoUpdate=false;mesh.matrix.copy(obj.matrixWorld)
  scene.add(mesh)
 })
 try{
  scene.background=new T.Color(0);renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.readRenderTargetPixels(target,0,0,w,h,pixels)
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const context=canvas.getContext('2d')!,data=context.createImageData(w,h)
  for(let j=0;j<h;j++)data.data.set(pixels.subarray(j*w*4,(j+1)*w*4),(h-j-1)*w*4)
  context.putImageData(data,0,0)
  return canvas.toDataURL().split(',')[1]
 }finally{
  renderer.setRenderTarget(saved);target.dispose();white.dispose();black.dispose()
 }
}
