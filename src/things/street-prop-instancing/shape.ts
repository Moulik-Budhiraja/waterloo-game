import {Vector3,type Matrix4} from 'three'
import {Outline} from '../../physics.ts'
import type {V} from '../../mesh.ts'

export type Shape={radius:number,base:number,height:number}
export const hydrantShape:Shape={radius:.175,base:-.15,height:.922}
// An upright circle around the mount. A lean widens it to hold the shape.
export function solid(shape:Shape,[x,y,z]:V,lean?:Matrix4){
  let {radius}=shape,cx=x,cz=z
  if(lean){
    const a=new Vector3(0,shape.base,0).applyMatrix4(lean),b=new Vector3(0,shape.base+shape.height,0).applyMatrix4(lean)
    cx=(a.x+b.x)/2;cz=(a.z+b.z)/2;radius+=Math.hypot(b.x-a.x,b.z-a.z)/2
  }
  return new Outline().circle(cx,cz,radius,y+shape.base,shape.height)
}
