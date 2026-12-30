import {Quaternion,Vector3 as V} from 'three'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {up} from './pose.ts'

export function terrain(physics:Pick<PhysicsService,"ray"|"sweep">,H:number){
  function probe(at:V,range=.4*H){
    const hit=physics.ray(at.clone().addScaledVector(up,range).toArray(),at.clone().addScaledVector(up,-range).toArray()).find(h=>h.normal[1]>0.01)
    if(!hit)return
    return {hit,point:new V(...hit.point),normal:new V(...hit.normal),walkable:hit.normal[1]>=Math.cos(Math.PI/6)-1e-7}
  }
  // Keep all four edge samples on the centre plane. Never interpolate across a riser.
  function fit(target:V,limb:V,heading:Quaternion){
    const forward=new V(0,0,.06*H).applyQuaternion(heading),side=new V(.04*H,0,0).applyQuaternion(heading)
    const shift=limb.clone().sub(target).setY(0),length=shift.length()
    shift.normalize()
    for(let i=0;i<=10;i++){
      const d=Math.min(length,.02*H*i)
      const face=probe(target.clone().addScaledVector(shift,d))
      if(face?.walkable&&[forward,side].every(axis=>[-1,1].every(sign=>{
        const edge=probe(face.point.clone().addScaledVector(axis,sign))
        return edge?.walkable&&Math.abs(edge.point.sub(face.point).dot(face.normal))<=.01*H
      })))return face
      if(d===length)break
    }
  }
  return {probe,fit}
}
