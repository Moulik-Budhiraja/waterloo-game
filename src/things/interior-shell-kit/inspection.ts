import * as T from 'three'
import type {openShell} from './index.ts'

export function inspection(scene:T.Scene,renderer:T.WebGLRenderer,eye:()=>T.PerspectiveCamera,get:()=>ReturnType<typeof openShell>){
 const glass=new T.Group()
 let pose=''
 const shell=()=>scene.children.find(o=>o.name.startsWith('shell/'))!
 function windowBay(on:boolean){
  glass.removeFromParent()
  for(const m of [...glass.children] as T.Mesh<T.BoxGeometry,T.MeshPhongMaterial>[]){
   m.geometry.dispose();m.material.dispose();glass.remove(m)
  }
  if(!on)return
  // Temporary optical probe only. Two 4 mm panes with a 12 mm air gap.
  for(const z of [57.592,57.608]){
   const pane=new T.Mesh(new T.BoxGeometry(1.2,1.5,.004),new T.MeshPhongMaterial({
    color:0xc2d8db,transparent:true,opacity:.18,depthWrite:false,specular:0xf4efe5,shininess:80
   }))
   pane.position.set(57.8-.8128,5.407+.75+.75,z)
   glass.add(pane)
  }
  scene.add(glass)
 }
 function view(){
  const {width,height}=renderer.domElement
  return {camera:eye(),width,height,profile:'desktop',pass:'colour',signature:JSON.stringify([pose,!!glass.parent,eye().matrixWorld.elements,eye().projectionMatrix.elements])}
 }
 async function level(n:number,limit=1e6){
  if(n)await get().prepareLevel(n)
  return get().selectLevel(view(),n?{[n]:limit}:{})
 }
 // One binary pass at physical resolution. Mask glazing with a stencil so
 // the control only admits fragments projected into the actual aperture.
 function mask(){
  const group=shell(),camera=eye(),{width,height}=renderer.domElement
  const previous=renderer.getRenderTarget(),auto=renderer.autoClear
  const bg=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  const target=new T.WebGLRenderTarget(width,height,{stencilBuffer:!!glass.parent})
  const white=new T.MeshBasicMaterial({color:0xffffff})
  const stencil=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp})
  const previousMaterials=new Map<T.Mesh,T.Material>()
  function replace(root:T.Object3D,m:T.Material){
   root.traverseVisible(o=>{if(o instanceof T.Mesh){previousMaterials.set(o,o.material);o.material=m}})
  }
  try{
   renderer.autoClear=false;renderer.setRenderTarget(target);renderer.setClearColor(0,1);renderer.clear()
   if(glass.parent){
    replace(glass,stencil);renderer.render(glass,camera)
    white.stencilWrite=true;white.stencilRef=1;white.stencilFunc=T.EqualStencilFunc
   }
   replace(group,white);renderer.render(group,camera)
   const data=new Uint8Array(width*height*4)
   renderer.readRenderTargetPixels(target,0,0,width,height,data)
   const bits=new Uint8Array(Math.ceil(width*height/8))
   let count=0
   for(let i=0;i<width*height;i++)if(data[4*i]){bits[i>>3]|=1<<(i%8);count++}
   let bytes=''
   for(let i=0;i<bits.length;i+=8192)bytes+=String.fromCharCode(...bits.subarray(i,i+8192))
   return {count,mask:btoa(bytes)}
  }finally{
   for(const [mesh,m] of previousMaterials)mesh.material=m
   renderer.autoClear=auto;renderer.setClearColor(bg,alpha);renderer.setRenderTarget(previous)
   target.dispose();white.dispose();stencil.dispose()
  }
 }
 function qualify(record:Parameters<ReturnType<typeof get>['qualify']>[1]){
  return get().qualify(view(),record)
 }
 return {windowBay,level,mask,qualify,auto:()=>get().selectLevel(view()),pose:(value:string)=>{pose=value}}
}
