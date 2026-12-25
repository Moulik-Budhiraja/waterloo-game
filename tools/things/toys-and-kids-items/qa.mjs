import {vacancy,detail} from './detail.mjs'
import {trials,renderStage} from "./views.mjs"
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {collections,fixture,origin,seat,canLift} from '../../../src/things/toys-and-kids-items/index.ts'
import {finish} from '../../../src/things/toys-and-kids-items/render.ts'
import {openMaterials,bind} from '../../../src/things/material-library/index.ts'
if(location.hostname==='127.0.0.1'&&location.search==='?qa')window.kidsQA=async()=>{
 const w=window.walk,service=collections.get(w.scene),rows=await service.ready(),renderer=w.renderer
 const materials=openMaterials(renderer)
 await materials.ready
 const scene=new T.Scene(),camera=w.chase.camera.clone(),student=clone(w.avatar.group)
 const center=new T.Vector3(-381.689371,3.099,79.157612)
 const floor=new T.Mesh(new T.BoxGeometry(12,.05,12),new T.MeshStandardMaterial({color:0xc8a982}))
 floor.position.y=-.025;floor.receiveShadow=true
 const surface=bind(floor,{owner:'kids-floor',family:'wood',part:'floor',wear:'used',frame:{origin:[0,0,0],u:[1,0,0],v:[0,0,1]}},materials)
 student.position.copy(new T.Vector3(-382.503132,3.099,79.524793).sub(center))
 scene.background=new T.Color(0xe7ded2)
 const key=new T.DirectionalLight(0xfff2de,2.1)
 key.position.set(-2,5,3);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-2,right:2,bottom:-2,top:2,near:.1,far:12})
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00008;key.shadow.normalBias=.001
 scene.add(floor,student,key,new T.HemisphereLight(0xfffaff,0xe3cbae,1.65))
 const normal=camera.clone();normal.position.sub(center)
 const saved=renderer.shadowMap.enabled
 renderer.shadowMap.enabled=true
 let active,loaded,def,now=0
 function reset(){
  active?.release();loaded?.release();loaded=active=def=undefined;now=0
 }
 function draw(view){
  const h=def.data.size[1]/2000,r=Math.max(...def.data.size)/1000
  camera.copy(normal)
  if(view!=='N'){
   const wide=view==='W',close=view==='close',side=view==='back'
   camera.position.set(...(wide?[-.195958,2.45,2.602633]:close?[0,h+.3,.6]:side?[-1.52*r,h+1.02*r,-2.12*r]:[1.58*r,h+1.04*r,2.12*r]))
   camera.lookAt(0,wide?.8:h,0);camera.fov=wide?55:35
  }
  student.visible=['N','W'].includes(view)
  camera.near=.005;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  renderer.render(scene,camera)
  return renderer.domElement.toDataURL().split(',')[1]
 }
 function evidence(){
  const fit=service.fit(def,origin,fixture(def))
  if(!fit.ok||!active||now!==100)throw Error(def.key)
  const e={profile:'supported-child',carer:true,transfer:true,body:true,failed:[],clear:()=>true}
  return {key:def.key,now,fit:fit.ok,points:fit.points,oneHand:canLift(def,1,0,[],true),
   child:!!seat(def,fit,e),adult:!!seat(def,fit,{...e,profile:'adult'}),cost:service.cost(def),
   calls:active.group.children.length,parts:[...active.ranges]}
 }
 return window.kidsQA={controls,vacancy:()=>vacancy(service,window.kidsQA.renderStage),detail:()=>detail({renderer,service,materials,normal,camera,scene,student}),trials:n=>trials(n,service),renderStage:s=>renderStage(s,{scene,student,service,materials,camera,normal,renderer}),reset,draw,evidence,advance(ms){now=ms},audit:()=>({models:rows.map(d=>d.asset.model),materials:materials.stats(),eye:normal.position.clone().add(center).toArray(),fov:normal.fov}),
  async stage(index,palette){
   reset();now=100;def=rows[index]
   loaded=await service.load(def)
   active=finish(loaded,def,materials,palette)
   active.group.rotation.y=Math.atan2(-.195958,2.602633)
   scene.add(active.group)
  },fault:gap=>service.fit(def,origin,fixture(def,gap)).ok,
  pair:()=>Object.fromEntries(['N','W','front','back',...(Math.max(...def.data.size)<=500?['close']:[])].map(v=>[v,draw(v)])),
  release(){reset();renderer.shadowMap.enabled=saved;key.shadow.dispose();surface.release();floor.material.dispose();floor.geometry.dispose();materials.release()}
 }
}

export async function controls(){
 const w=window.walk,c=w.chase.camera,save=c.clone(),service=collections.get(w.scene)
 const pair=()=>{
  const result=[]
  for(const wide of [false,true]){
   c.copy(save)
   if(wide){
    c.position.set(-381.885329,5.549,81.760245)
    c.lookAt(-381.689371,3.899,79.157612)
    c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
   }
   w.render()
   const {calls,triangles,textures}=w.info()
   result.push({calls,triangles,textures,png:w.renderer.domElement.toDataURL().split(',')[1]})
  }
  c.copy(save);c.updateMatrixWorld()
  return result
 }
 pair()
 service.clear();collections.delete(w.scene)
 const disabled=pair()
 collections.set(w.scene,service);await service.ready()
 const enabled=pair()
 return {enabled,disabled}
}
