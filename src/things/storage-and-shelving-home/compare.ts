import * as T from 'three'
import {reduce} from './detail.ts'

export function compare(renderer:T.WebGLRenderer,scene:T.Scene,root:T.Group,subject:T.Object3D,
 ceiling:T.Object3D,z:number,glazed:boolean){
 const w=960,h=540,flight=z===60,level=z===8?1:2
 const camera=new T.PerspectiveCamera(55,w/h,.05,150)
 camera.position.set(0,flight?24:z===8?1.6:3,z)
 camera.lookAt(0,.85,0);camera.position.add(root.position);camera.updateMatrixWorld()
 const pane=new T.Mesh(new T.PlaneGeometry(4,2.5),new T.MeshStandardMaterial({
  transparent:true,depthWrite:false,opacity:.18,color:0xc2d8db,roughness:.11}))
 pane.position.set(0,1.25,2);pane.visible=glazed;root.add(pane)
 const target=new T.WebGLRenderTarget(w,h)
 target.texture.colorSpace=T.SRGBColorSpace
 const previous=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,enabled=renderer.shadowMap.enabled
 function frame(){
  renderer.info.reset()
  renderer.render(scene,camera)
  const bytes=new Uint8Array(w*h*4)
  renderer.readRenderTargetPixels(target,0,0,w,h,bytes)
  return {bytes,triangles:renderer.info.render.triangles}
 }
 function png(bytes:Uint8Array){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const context=canvas.getContext('2d')!,image=context.createImageData(w,h)
  for(let i=0;i<h;i++)image.data.set(bytes.subarray(i*w*4,(i+1)*w*4),(h-1-i)*w*4)
  context.putImageData(image,0,0)
  return canvas.toDataURL().split(',')[1]
 }
 try{
  ceiling.visible=!flight
  renderer.setRenderTarget(target)
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=true
  renderer.render(scene,camera)
  // Static lighting and unchanged casters share a settled full shadow.
  renderer.shadowMap.autoUpdate=false
  const full=frame(),restore=reduce(subject,camera,w,h,level)
  try{
   const selected=frame()
   let delta=0
   for(let i=0;i<full.bytes.length;i++)delta=Math.max(delta,Math.abs(full.bytes[i]-selected.bytes[i]))
   return {level,delta,original:full.triangles,reduced:selected.triangles,full:png(full.bytes),selected:png(selected.bytes)}
  }finally{restore()}
 }finally{
  pane.removeFromParent();pane.geometry.dispose();pane.material.dispose();ceiling.visible=true
  renderer.shadowMap.enabled=enabled;renderer.shadowMap.autoUpdate=auto
  renderer.setRenderTarget(previous);target.dispose()
 }
}
