import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {projected} from './detail.ts'
import {define,type Kind,type Manifest} from './index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {loadLevel} from '../asset-pipeline/index.ts'

export async function compare(renderer:T.WebGLRenderer,api:Furniture,signal:AbortSignal,kind:Kind,multiple:number,broken=false){
 const index=await (await fetch('/assets/things/office-furniture/manifest.json',{signal})).json() as Manifest
 const asset=await loadLevel(define(api,index,kind,4).asset,'stock',0,signal)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,16/9,.1,220)
 const target=new T.WebGLRenderTarget(960,540,{colorSpace:T.SRGBColorSpace})
 const old=renderer.getRenderTarget(),groups:T.BufferGeometry[]=[]
 const table=kind==='table'
 cam.position.set(0,(table?42:36)*multiple,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0xdfdad2}))
 ground.rotation.x=-Math.PI/2
 const sun=new T.DirectionalLight(0xffecd2,1.9);sun.position.set(-3,5,-4)
 scene.add(ground,sun,new T.HemisphereLight(0xf5f8ff,0xd6cbbc,1.75))
 const reductions:{g:T.BufferGeometry,level:number,indices:number[]|null}[]=[]
 const submitted=new Set<string>()
 try{
  asset.scene.updateMatrixWorld()
  asset.scene.traverse(o=>{
   if(!(o instanceof T.Mesh)||broken&&o.parent?.name.includes('caster'))return
   for(const [level,start,end] of [[0,0,1],[1,1,4],[2,4,10]]){
    const copies=[],ids:string[]=[]
    for(let row=start;row<end;row++)for(let col=0;col<16;col++){
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     g.applyMatrix4(o.matrixWorld).translate((col-7.5)*(table?4.4:3),0,(row-4.5)*3)
     copies.push(g)
     ids.push(kind+'/'+row+'/'+col)
    }
    const g=mergeGeometries(copies)
    copies.forEach(c=>c.dispose());groups.push(g)
    const batch=new T.Mesh(g,o.material)
    batch.onAfterRender=()=>{for(const id of ids)submitted.add(id)}
    scene.add(batch)
    reductions.push({g,level,indices:level?projected(g,cam,960,540,level):null})
   }
  })
  function render(){
   renderer.setRenderTarget(target);renderer.info.reset();renderer.render(scene,cam)
   const data=new Uint8Array(960*540*4)
   renderer.readRenderTargetPixels(target,0,0,960,540,data)
   return {data,calls:renderer.info.render.calls-1,triangles:renderer.info.render.triangles-2}
  }
  const full=render()
  submitted.clear()
  for(const {g,indices} of reductions)if(indices)g.setIndex(indices)
  const reduced=render()
  let max=0,errors=0
  for(let i=0;i<full.data.length;i++){
   const d=Math.abs(full.data[i]-reduced.data[i])
   if(d>2)errors++
   max=Math.max(d,max)
  }
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540
  const c=canvas.getContext('2d')!,im=c.createImageData(960,540)
  function image(data:Uint8Array){
   for(let y=0;y<540;y++)im.data.set(data.subarray(y*3840,(y+1)*3840),(539-y)*3840)
   c.putImageData(im,0,0);return canvas.toDataURL().split(',')[1]
  }
  return {kind,multiple,broken,ids:[...submitted],full:image(full.data),reduced:image(reduced.data),max,errors,calls:reduced.calls,triangles:reduced.triangles,
   levels:[0,1,2].map(l=>reductions.filter(r=>r.level===l).reduce((n,r)=>n+(r.indices?.length??r.g.attributes.position.count)/3,0))}
 }finally{
  renderer.setRenderTarget(old);target.dispose();ground.geometry.dispose();ground.material.dispose()
  groups.forEach(g=>g.dispose());asset.release()
 }
}
