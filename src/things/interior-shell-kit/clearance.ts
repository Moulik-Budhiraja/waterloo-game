import {Box3,Vector3 as V} from 'three'
import type {Hull,Part} from './fit.ts'
import type {Vec} from './plan.ts'

// The owner brings occupied volumes into the bay's millimetre frame.
export type Obstacle={centre:Vec,size:Vec}
export function occupied({centre,size}:Obstacle){
 if(centre.length!==3||size.length!==3||!centre.every(Number.isFinite)||!size.every(v=>Number.isFinite(v)&&v>0))throw Error('invalid obstacle')
 return new Box3().setFromCenterAndSize(new V(...centre),new V(...size))
}
const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
// Separating axes of the convex stock, the probe and all edge pairs.
// An expansion is a bound on motion, never an inflation of the final pose.
export function intersects(h:Hull,box:Box3,expansion=0){
 const points=h.flat(),centre=box.getCenter(new V()),half=box.getSize(new V()).multiplyScalar(.5)
 function separate(n:V){
  if(n.lengthSq()<1e-18)return false
  const middle=n.dot(centre),radius=half.x*Math.abs(n.x)+half.y*Math.abs(n.y)+half.z*Math.abs(n.z)+(expansion-1e-7)*n.length()
  let lo=Infinity,hi=-Infinity
  for(const p of points){
   const d=n.dot(p)-middle
   lo=Math.min(lo,d);hi=Math.max(hi,d)
   if(lo<radius&&hi> -radius)return false
  }
  return true
 }
 if(axes.some(separate))return false
 for(const face of h){
  const edge=face[1].clone().sub(face[0])
  if(separate(edge.cross(face[2].clone().sub(face[0]))))return false
  for(let i=0;i<face.length;i++){
   const delta=face[(i+1)%face.length].clone().sub(face[i])
   if(axes.some(axis=>separate(new V().crossVectors(delta,axis))))return false
  }
 }
 return true
}
export function sweep(start:number,end:number,partsAt:(degrees:number)=>Part[],obstacles:Obstacle[]){
 if(!obstacles.length||start===end)return end
 const boxes=obstacles.map(occupied)
 // Bound the furthest corner of either hinged stock or the two-link assembly
 // by 900 mm of travel per radian. Search the earlier half first in either direction.
 function visit(a:number,b:number):number{
  const mid=(a+b)/2,travel=Math.abs(a-b)*Math.PI/360*900
  if(!partsAt(mid).some(p=>boxes.some(o=>intersects(p.hull,o,travel))))return b
  if(travel<.001)return a
  const first=visit(a,mid)
  return first===mid?visit(mid,b):first
 }
 return visit(start,end)
}
