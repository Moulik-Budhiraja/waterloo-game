import {Box3,Vector3 as V,type Group} from 'three'
import {compound,type Part as Shape} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Part} from './fit.ts'

// Fit convex pieces in metres. The compound's origin is the fixed slab centre,
// so changing a leaf or removing a lining cannot shift any neighbouring solids.
export function physical(service:PhysicsService,owner:string,group:Group,parts:Part[]){
 function convert(pieces:Part[]){
  const counts=new Map<string,number>()
  let fixed=false
  return pieces.map((p):Shape=>{
   const index=counts.get(p.id)??0
   counts.set(p.id,index+1)
   const id=p.id+'#'+index
   const vertices=[...new Set(p.hull.flat())].map(v=>v.clone().multiplyScalar(.001))
   const box=new Box3().setFromPoints(vertices)
   const share=Number(!fixed&&p.id==='support')
   if(share)fixed=true
   if(vertices.length===8&&vertices.every(v=>['x','y','z'].every(axis=>{
    const k=axis as 'x'|'y'|'z'
    return Math.min(Math.abs(v[k]-box.min[k]),Math.abs(v[k]-box.max[k]))<1e-10
   })))return {id,share,offset:box.getCenter(new V()).toArray(),shape:{kind:'box',half:box.getSize(new V()).multiplyScalar(.5).toArray()}}
   return {id,share,shape:{kind:'hull',vertices:vertices.map(v=>v.toArray())}}
  })
 }
 const shapes=convert(parts)
 const centre=compound(shapes,'hard').center.applyMatrix4(group.matrixWorld)
 const binding=service.registerBody({owner,id:'partition',position:centre.toArray(),orientation:group.quaternion.toArray(),mode:'static',parts:shapes})
 if(!binding.ok)throw Error(binding.reason)
 return {replaceParts(next:Part[],revision:number){
  const result=service.replaceParts(binding.handle,convert(next),revision+1)
  if(!result.ok)throw Error(result.reason)
 },release:binding.remove}
}
