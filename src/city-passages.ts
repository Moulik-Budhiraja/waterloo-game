import {local,segments,type Pt} from './geo.ts'
import type {CoveredPassage} from './city-data.ts'
import type {Edge} from './layout.ts'

// A passage has one axis, irrespective of which end is visible. Positive
// u is distance into the passage, positive v runs along the street wall.
export function passageFrame(p:[Pt,Pt]){
  const [[from,,length,yaw]]=[...segments(p)]
  const at=(u:number,v:number)=>local(...from,yaw,u,v)
  const uv=([x,z]:Pt)=>local(0,0,-yaw,x-from[0],z-from[1])
  return {from,length,yaw,at,uv}
}

export function passageGap(e:Edge,q:CoveredPassage){
  const {uv,length}=passageFrame(q.p)
  const [x,z]=uv(e.a),[a,b]=uv(e.b)
  if(Math.abs(b-z)<.03)return
  const sign=b>z?1:-1
  const first=Math.max(0,(-sign*q.half-z)/(b-z)),last=Math.min(1,(sign*q.half-z)/(b-z))
  if(first>=last-.0001)return
  const mid=x+(a-x)*(first+last)*.5
  if(mid<-.26||mid>length+.26)return
  return {left:e.length*(first-.5),right:e.length*(last-.5),street:mid<length*.5}
}

export const iconColumns=(length:number)=>[.533,length*.255,length*.5,length*.745,length-.533]
export const iconPier=3.738,iconPierSize=.925,iconPortal=6.53
