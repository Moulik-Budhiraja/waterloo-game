import {Mesh} from 'three'
import {galleryRanges} from '../../quantum-gallery.ts'
import {Batch,STEEL} from '../../mesh.ts'
import type {Room} from '../../room.ts'
import {lines,roomKey} from '../damage-model/catalogue.ts'
import type {DamageModel} from '../damage-model/thing.ts'
import type {Part,PhysicsService} from '../physics-and-ragdoll/service.ts'

export function opening(r:Room,damage:DamageModel,solver:PhysicsService,free:VoidFunction[]){
 const ranges=galleryRanges.get(r),index=r.body?.index
 const original=r.group.children.find(m=>m instanceof Mesh&&m.geometry===r.body)
 if(!index||ranges?.length!==3||!(original instanceof Mesh))throw Error('Unexpected QNC gallery')
 const walls=[...lines(r.barriers)].filter(w=>{
  const [a,z]=r.toRoom(w.a),[b,t]=r.toRoom(w.b)
  return Math.abs(t-z)<.001&&z> -6.35&&z< -5.9&&b-a>8&&a<4.084&&b> -16.202
 })
 if(walls.length!==3)throw Error('Unexpected QNC barriers '+walls.length)
 const keys=walls.map(w=>roomKey(r)+'/bay/'+w.segment)
 const batch=new Batch(),parts:Part[]=[]
 function insert(x:number,y:number,z:number,w:number,h:number,d:number,colour:number,kind:number){
  batch.box(x,y,z,w,h,d,colour,kind)
  parts.push({id:'trim'+parts.length,offset:[x,y,z],shape:{kind:'box',half:[w/2,h/2,d/2]}})
 }
 // The extrusion behind the original apron would intersect the cabinet feet.
 // Retain its gallery-facing edge and the seven existing base panels.
 insert(-6.059,.4755,-6.24,20.594,.951,.207,0xaaaaaa,STEEL)
 for(const [x,z,w,d,t,c,k] of [
  [-6.107,-5.97,21.596,.27,4.765,0x4b4947,71],[-6.059,-6.16,20.594,.367,3.341,0xaaaaaa,STEEL],
  [.805,-6.21,9.07,.1,r.h,0xe2ded7,20],[.435,-5.945,9.09,.17,r.h,0x676160,20]]){
  insert(x,(t+3.169)/2,z,w,t-3.169,d,c,k)
  for(const [lo,hi] of [[x-w/2,-16.202],[4.084,x+w/2]])if(hi>lo)insert((lo+hi)/2,2.06,z,hi-lo,2.218,d,c,k)
 }
 const [x,z]=r.world(0,0)
 const body=solver.registerBody({owner:'teaching-lab-kit',id:'QNC/surround',mode:'static',level:r.level,
  position:[x,r.y,z],orientation:[0,Math.sin(r.yaw/2),0,Math.cos(r.yaw/2)],parts,
  massProperties:{centre:[0,0,0],inertia:[1,1,1]},accepts:['solid','actor','car','home','thrown']})
 if(!body.ok)throw Error(body.reason)
 free.push(body.remove)
 const mesh=batch.mesh(original.material)
 r.group.add(mesh)
 free.push(()=>{mesh.removeFromParent();mesh.geometry.dispose()})
 for(const [i,start] of ranges.entries()){
  const old=index.array.slice(start,start+(i===2?78:36))
  index.array.fill(old[0],start,start+old.length)
  free.push(()=>{index.array.set(old,start);index.needsUpdate=true;r.lens=undefined})
 }
 index.needsUpdate=true;r.lens=undefined
 for(const w of walls){
  const top=w.top
  w.top=r.y+.951
  free.push(()=>{w.top=top})
 }
 return ()=>keys.some(key=>damage.readPart(key)?.broken)
}
