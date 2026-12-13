import {clamp,local} from './geo.ts'
import type {Layout} from './layout.ts'

// The west entrance to Engineering 5 is a floor above the rail crossing.
// Coordinates use the shared E5/E7 plan with +z pointing out of the doors.
export const approach={
  center:-2.314,half:3.912,top:69.411,run:4.926,rest:1.609,
  count:15,rise:2.383,height:10.493
}
export const first=approach.top+approach.run
export const next=first+approach.rest
export const last=next+approach.run
export const low=approach.height-approach.rise*2
export function stairGrade(z:number){
  const {top,height,rise,run}=approach
  return height-rise*(clamp((z-top)/run,0,1)+clamp((z-next)/run,0,1))
}
export function upperPath(x:number){
  return approach.height-clamp((x-1.68)/43,0,1)*2.698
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
  if(u>1.58&&u<=44.66&&v>=65.95-.0493*u&&v<70.35+u*.035)return upperPath(u)
}
