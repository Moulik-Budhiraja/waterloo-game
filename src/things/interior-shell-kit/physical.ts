import {Box3,Vector3 as V,type Group} from 'three'
import {compound,type Part as Shape} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Part} from './fit.ts'

// Fit convex pieces in metres. The compound's origin is the fixed slab centre,
// so changing a leaf or removing a lining cannot shift any neighbouring solids.
export function physical(service:PhysicsService,owner:string,group:Group,parts:Part[]){
 function convert(pieces:Part[]){
  const counts=new Map<string,number>()
  const anchor=pieces.find(p=>p.id==='support')??pieces.find(p=>!p.link)??pieces[0]
  return pieces.map((p):Shape=>{
   const index=counts.get(p.id)??0
   counts.set(p.id,index+1)
   const id=p.id+'#'+index
   const vertices=[...new Set(p.hull.flat())].map(v=>v.clone().multiplyScalar(.001))
   const box=new Box3().setFromPoints(vertices)
   const share=Number(anchor===p)
   if(vertices.length===8&&vertices.every(v=>['x','y','z'].every(axis=>{
    const k=axis as 'x'|'y'|'z'
    return Math.min(Math.abs(v[k]-box.min[k]),Math.abs(v[k]-box.max[k]))<1e-10
   })))return {id,share,offset:box.getCenter(new V()).toArray(),shape:{kind:'box',half:box.getSize(new V()).multiplyScalar(.5).toArray()}}
   return {id,share,shape:{kind:'hull',vertices:vertices.map(v=>v.toArray())}}
  })
 }
 // A separately assigned wall or ceiling has no slab. If its anchor is
 // removed, rebind synchronously around the new centre. The service refuses
 // overlapping bodies, so restore the old registration on a failed install.
 function install(shapes:Shape[],centre:V){
  const body=service.registerBody({owner,id:'partition',position:centre.toArray(),orientation:group.quaternion.toArray(),mode:'static',parts:shapes})
  if(!body.ok)throw Error(body.reason)
  return {centre,shapes,handle:body.handle,remove:body.remove}
 }
 let current:ReturnType<typeof install>|undefined
 function replaceParts(next:Part[],revision:number){
  if(!next.length){current?.remove();current=undefined;return}
  const shapes=convert(next)
  const centre=current&&next.some(p=>p.id==='support')?current.centre:compound(shapes,'hard').center.applyMatrix4(group.matrixWorld)
  if(!current||current.centre.distanceToSquared(centre)>1e-16){
   const before=current
   before?.remove()
   try{current=install(shapes,centre)}
   catch(error){
    current=before&&install(before.shapes,before.centre)
    throw error
   }
  }else{
   const result=service.replaceParts(current.handle,shapes,revision+1)
   if(!result.ok)throw Error(result.reason)
   current.shapes=shapes
  }
 }
 replaceParts(parts,0)
 return {replaceParts,release:()=>{current?.remove();current=undefined}}
}
