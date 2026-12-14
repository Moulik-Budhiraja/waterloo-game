import {clamp,lerp,type Pt} from './geo.ts'

// The Facilities drawing predates construction of the inclined court
// walk. These pairs of outer and inner paver edges follow the steel rail
// posts and grass line in the registered exterior walk. Heights relative
// to BMH are constrained by the upper landing and the grades at the fork.
type EdgePair=[number,number,number,number,number]
export const ramp:EdgePair[]=[
  [39.744,29.123,43.152,29.123,.612],
  [40.344,27.618,43.723,28.451,.612],
  [42.141,25.729,44.684,27.723,.578],
  [43.865,24.261,45.916,26.972,.506],
  [45.721,23.042,47.218,26.237,.436],
  [47.849,21.963,48.949,25.583,.359],
  [50.041,21.202,50.815,25.086,.283],
  [52.473,20.761,52.907,24.757,.201],
  [55.019,20.641,54.865,24.664,.119],
  [57.312,20.858,56.722,24.794,.044],
  [59.529,21.294,58.499,25.071,-.032],
  [61.328,21.908,60.077,25.509,-.089],
  [63.224,22.816,61.667,26.096,-.139],
  [64.793,23.828,63.213,26.871,-.182],
  [66.403,24.463,64.477,27.797,-.204]
]
export const courtCenter:Pt[]=ramp.map(([a,b,x,z])=>[(a+x)*.5,(b+z)*.5])
export const courtLanding=[39.635,29.123,43.152,32.779] as const
export const courtTreads=4,courtRun=1.258,courtBottom=-.067

type Strip={x:number,z:number,dx:number,dz:number,len2:number,left:number,right:number,y:number,rise:number}
const strips:Strip[]=courtCenter.slice(1).map(([u,v],i)=>{
  const [x,z]=courtCenter[i],dx=u-x,dz=v-z
  const [a,b,,,y]=ramp[i],[c,d,,,top]=ramp[i+1]
  return {x,z,dx,dz,len2:dx*dx+dz*dz,left:Math.hypot(a-x,b-z),right:Math.hypot(c-u,d-v),y,rise:top-y}
})

export function courtGrade(x:number,z:number,natural:number){
  const [west,north,east,south]=courtLanding
  if(x<west-.24||x>67.9||z<19.38||z>35.2)return natural
  const dist=Math.max(west-x,x-east,north-z,z-south-courtRun)
  if(dist<=0)return lerp(ramp[0][4],courtBottom,clamp((z-south)/courtRun,0,1))
  let closest=Infinity,height=natural
  for(const s of strips){
    const t=clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)/s.len2,0,1)
    const d=Math.hypot(x-s.x-t*s.dx,z-s.z-t*s.dz)-lerp(s.left,s.right,t)
    if(d<closest){closest=d;height=s.y+t*s.rise}
  }
  if(dist<closest){
    height=lerp(ramp[0][4],courtBottom,clamp((z-south)/courtRun,0,1))
    closest=dist
  }
  return lerp(height,natural,clamp((closest-.078)/.893,0,1))
}
