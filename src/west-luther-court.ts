import {clamp,inRing,local,type Pt,type Ring} from './geo.ts'
import {vLocal,sunTerrace as t} from './west-luther-plan.ts'

// The paved garden in front of the Atrium Suites is sunken. Survey
// returns at either side of the diagonal stair are 1.09 m apart.
export const top=-1.994,low=-3.087,steps=7,run=.306,width=3.557
export const stair={x:-61.368,z:-15.94,yaw:.761}
export const patioPoint=(u:number,v:number)=>local(stair.x,stair.z,stair.yaw,u,v)
export const gazebo:Pt=[-69.421,-23.452]
export const pergolas:Pt[]=[[-54.121,-16.138],[-54.112,-9.781]]
export const courtPad:Ring=[[-73.66,-11.126],[-54.118,-11.126],
  [-54.118,-25.364],[-66.898,-27.65],[-71.936,-27.538],[-73.66,-26.125]]
export const bed:Ring=[
  patioPoint(-width/2,-steps*run/2),[-68.842,-15.498],[-68.921,-19.438],
  [-66.967,-21.366],[-62.307,-20.471],patioPoint(width/2,-steps*run/2)
]
export const courtHole:Ring=[patioPoint(-width/2,steps*run/2),...bed,patioPoint(width/2,steps*run/2)]
export function stairHeight(depth:number){
  return low+(top-low)*clamp(depth/(run*steps)+.5,0,1)
}
export function courtLevel(x:number,z:number,ground:number){
  const [a,b]=vLocal(x,z)
  if(!inRing(a,b,courtPad))return ground
  if(!inRing(a,b,courtHole))return top
  const [u,v]=local(0,0,-stair.yaw,a-stair.x,b-stair.z)
  return Math.abs(u)>width/2?low:stairHeight(v)
}
export function courtCeiling(x:number,z:number){
  const [u,v]=vLocal(x,z)
  if(Math.abs(u-t.x)<t.w*.5&&v>t.z&&v<t.z+t.d+.091)return 1.611-(v-t.z)*.288
  const du=Math.abs(u-gazebo[0]),dv=Math.abs(v-gazebo[1])
  if(du<2.443&&dv<2.443&&du+dv<3.398)return top+2.441
  for(const [a,b] of pergolas)if(Math.abs(u-a)<4.94&&Math.abs(v-b)<.951)return .228
  if(u> -32.178&&u< -28.29&&Math.abs(v+11.535)<4.367)return 1.137
  if(u>4.024&&u<6.55&&Math.abs(v+11.535)<4.28)return 3.312
}
