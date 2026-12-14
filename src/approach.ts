import {clamp,local} from './geo.ts'
import type {Layout} from './layout.ts'

// The west entrance to Engineering 5 is a floor above the rail crossing.
// Coordinates use the shared E5/E7 plan with +z pointing out of the doors.
export const approach={
  center:-2.314,half:3.912,top:68.94,run:4.536,rest:2.736,
  count:15,rise:2.39,drain:.096,height:10.493
}
export const first=approach.top+approach.run
export const next=first+approach.rest
export const last=next+approach.run
export const low=approach.height-approach.drain-approach.rise*2
export function stairGrade(z:number){
  const {top,height,rise,run}=approach
  const apron=approach.drain*clamp((z-66.395)/(top-66.395),0,1)
  return height-apron-rise*(clamp((z-top)/run,0,1)+clamp((z-next)/run,0,1))
}
// A section is the position along the frontage, both path edges, and the
// elevation of the pavement. Surface, collision and terrain use the same
// breakpoints. The sloped return meets the upper walk under the E5 bridge.
type Section=[number,number,number,number]
const rise:Section[]=[
  [1.59,65.879,68.741,10.445],[3.38,65.896,68.886,10.437],
  [4.498,65.919,68.934,10.428],
  [8.343,65.94,69.155,10.101],[13.22,65.989,69.452,9.755],
  [16.055,66.006,69.59,9.582],[20.224,66.042,69.819,9.274],
  [24.348,66.092,70.079,8.986],[29.02,66.132,70.254,8.655],
  [32.261,66.211,70.386,8.338],[34.81,66.555,70.459,8.117],
  [37.778,67.062,70.51,7.949],[39.82,67.39,70.584,7.901]
]
const lower:Section[]=[
  [1.59,81.706,83.412,low],[5.249,79.744,82.141,5.813],
  [11.134,78.266,80.708,6.152],[17.38,76.684,79.131,6.565],
  [23.13,75.356,77.805,6.898],[29.471,73.772,76.182,7.327],
  [35.128,72.36,74.755,7.688],[37.778,71.726,74.11,7.857],
  [39.82,70.584,73.633,7.901]
]
const link:Section[]=[
  [39.82,67.39,73.633,7.901],[43.362,67.936,72.868,7.768],
  [46.212,68.733,72.036,7.468],[49.566,69.262,71.609,7.106],
  [54.41,69.525,71.933,6.771],[58.988,69.777,72.117,6.344],
  [62.318,69.928,72.225,6.01]
]
const west:Section[]=[
  [-50.174,68.058,70.421,6.017],[-32.725,68.026,70.387,5.981],
  [-26.322,68.059,70.396,5.974],[-24.552,68.069,71.597,5.939],
  [-19.44,73.236,76.549,5.806],[-14.331,78.083,81.434,5.681],
  [-11.651,80.594,83.665,5.62],[-9.466,81.448,84.116,5.61],
  [-6.203,81.513,84.056,low]
]
export const accessStrips=[rise,lower,link,west]
export function sectionAt(route:Section[],x:number){
  if(x<route[0][0]||x>route[route.length-1][0])return
  let i=1
  while(route[i][0]<x)i++
  const [u,a,b,y]=route[i-1],[v,c,d,h]=route[i],t=(x-u)/(v-u)
  return {left:a+t*(c-a),right:b+t*(d-b),y:y+t*(h-y)}
}
export function upperPath(x:number){
  return sectionAt(rise,clamp(x,1.59,39.82))!.y
}
export function accessHeight(x:number,z:number){
  for(const route of accessStrips){
    const r=sectionAt(route,x)
    if(r&&z>=r.left-.014&&z<=r.right+.014)return r.y
  }
}
export function crossingGrade(z:number){
  return low-(low-5.609)*clamp((z-89.33)/4.67,0,1)-.181*clamp((z-108)/4.9,0,1)
}
export function exteriorFloor(l:Layout,x:number,z:number) {
  const [u,v]=local(0,0,-l.yaw,x-l.origin[0],z-l.origin[1])
  if(u>=-70.21&&u<=-38.61&&v>-5.8&&v<=37.77&&(u< -45.77||v>23.66))return l.b.base-.018
  // The recessed three-door vestibule is wider than the rail stair.
  // Its outer wings meet the return paths before the first nosing.
  if(u>=-6.288&&u<=4.518&&v>=63.207&&v<=66.384)return approach.height
  if(v<62)return
  if(Math.abs(u-approach.center)<=approach.half+.045){
    if(v>=65.63&&v<=last)return stairGrade(v)
    if(v>last&&v<=112.9)return crossingGrade(v)
  }
  if(v<84.21)return accessHeight(u,v)
}
