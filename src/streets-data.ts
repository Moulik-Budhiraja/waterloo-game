import type {Pt,Ring} from './geo.ts'

export type Drive={
  name:string,p:Ring,speed:number,
  from?:{to:number,s:number},next?:{to:number,s:number},
  // Arc length from p[0]. Negative groups are stop signs (-1) or
  // train crossings (-2, offset is the index in rail-line.crossings).
  stops:[metres:number,group:number,offset:number][]
}
export type Paint={p:Ring,w:number,kind:string,rise?:number,dash?:[number,number,number]}
export type Signal={p:Pt,a:number,span:number,group:number,offset:number,name:string}
export type Post=[x:number,z:number,yaw:number,kind:string,label?:string]
export type Circuit='columbia'|'phillip'|'single'|'two'|'avenue'|'triplex'|'telephone'|'tap'
// Index into cables, pole arrangement, optional top strand elevations
// (metres above local grade, in the same order as the pole coordinates).
export type Supply=[line:number,kind:Circuit,heights?:number[]]
export function shelterSize(label?:string){
  const half=label==='davis'?3.418:label==='double'?4.931:label==='long'?2.857:1.905
  return {half,d:label==='davis'?.939:.846}
}
export type StreetPlan={
  paint:Paint[]
  curbs:Ring[]
  symbols:[x:number,z:number,yaw:number,kind:string][]
  signals:Signal[]
  posts:Post[]
  cables:Ring[]
  supplies?:Supply[]
  patches:{p:Ring,surface:string}[]
}
export type ParkingBank={
  p:Pt,a:number,w:number,n:number,d:number,lot:number,
  color?:'yellow'|'white'|'none',skew?:number,occupancy?:number,
  paired?:boolean,parallel?:boolean,access?:number[],hatch?:number[],skip?:number[]
}

// Both summer 2025 and spring 2026 show a single grate opposite the
// mapped east drain. Register it to the west gutter beside Maple Hills Creek.
export function universityDrain(posts:Post[]):Post[]{
  const x=175.89,z=1229.99
  if(posts.some(([u,v,,kind])=>kind==='drain'&&Math.hypot(u-x,v-z)<2))return posts
  return [...posts,[x,z,-1.31279,'drain']]
}
