import {clamp,local,type Pt,type Ring} from './geo.ts'

// Arts Lecture Hall has three grade doors but two entrance elevations.
// The first floor cuts the rakes at the rear of all four teaching rooms.
export const alOrigin:Pt=[15.15925548,125.931627],alYaw=-1.111266745
export const alWorld=(x:number,z:number)=>local(...alOrigin,alYaw,x,z)
export const alLocal=(x:number,z:number)=>local(0,0,-alYaw,x-alOrigin[0],z-alOrigin[1])
export const alHeights=[-3.343,0,3.278,6.355],west=-.813
export const alOutline:Ring=[
  [-19.33,-21.12],[-19.33,-2.88],[-18.11,-2.88],[-18.11,-.91],[-17.2,-.91],[-17.2,5.45],
  [-18.11,5.45],[-18.11,7.13],[-19.33,7.13],[-19.33,21.59],[-6.34,21.59],[-6.34,20.07],
  [6.695,20.07],[6.695,21.59],[19.69,21.59],[19.69,7.13],[18.46,7.13],[18.46,5.45],
  [17.55,5.45],[17.55,-.91],[18.46,-.91],[18.46,-2.88],[19.69,-2.88],[19.69,-21.12],
  [2.63,-21.12],[2.63,-19.05],[-2.29,-19.05],[-2.29,-21.12]
]
export const alDoors=[[4,3.189,4.333],[18,3.171,4.333],[11,6.515,3.458]]
export const alLanding=(x:number,z:number)=>{
  const [u,v]=alLocal(x,z)
  if(v>7.13&&(u< -4.075||u>4.206))return west
  if(v<8.949||v<11.633&&u>1.184&&u<4.182)return 0
  return west*clamp((v-8.949)/1.224,0,1)
}
export const alGrade=5.421
