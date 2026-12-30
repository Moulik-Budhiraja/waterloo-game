import * as T from 'three'
import type {Frame} from './index.ts'
import {records} from './generated.ts'

export const trial=(pixels:number)=>pixels>=100?0:pixels>=24?1:2
// No global equivalence certificate exists for either simplified silhouette.
export const chosen=(pixels:number,verified=false)=>verified?trial(pixels):0
export function projected(frame:Frame,c:T.PerspectiveCamera,origin:T.Vector3){
 const [w,d,h]=records[frame].params
 const x=[-w/2000,w/2000],z=[-d/2000,d/2000]
 if(frame==='left'||frame==='right'){x[frame==='left'?0:1]=frame==='left'?-2:2;z[1]=1.155}
 const corners=x.flatMap(a=>z.flatMap(b=>[0,h/1000].map(y=>new T.Vector3(a,y,b).add(origin).project(c).x)))
 return (Math.max(...corners)-Math.min(...corners))*480
}
// For static FrontSide draws only. Keep grazing triangles conservatively.
// Rebuild on view, transform or deformation changes, never reuse for a light.
export function frontIndices(g:T.BufferGeometry,eye:T.Vector3){
 const index=g.index!,p=g.attributes.position,kept:number[]=[]
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),v=a.clone()
 for(let i=0;i<index.count;i+=3){
  const x=index.getX(i),y=index.getX(i+1),z=index.getX(i+2)
  a.fromBufferAttribute(p,x);b.fromBufferAttribute(p,y);c.fromBufferAttribute(p,z)
  if(b.sub(a).cross(c.sub(a)).dot(v.subVectors(eye,a))>=-1e-9)kept.push(x,y,z)
 }
 return kept
}
