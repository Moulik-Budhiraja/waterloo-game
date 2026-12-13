import {clamp,local,type Pt,type Ring} from './geo.ts'
import {entry} from './west-openings.ts'
import type {Layout,Plan} from './layout.ts'

// Common facilities bridge the two ends of the residence. The centre
// opens at a lower grade than the grass court and the east approach.
export const mkvCentre=270412928,mkvHouses=148285604
export const mkvOrigin:Pt=[-843,-127],mkvYaw=.1,mkvBase=5.163
export const mkvWorld=(u:number,v:number)=>local(...mkvOrigin,mkvYaw,u,v)
export const mkvLocal=(x:number,z:number)=>local(0,0,-mkvYaw,x-mkvOrigin[0],z-mkvOrigin[1])
export const mkvEntries:[number,number,number][]=[
  [49.744,-.507,2.654],[-54.96,2.077,2.29],[-11.538,-2.898,1.947]
]
export const mkvCanopies:{p:Ring,y:number}[]=[
  {y:9.969,p:[[-31.442,-3.97],[-31.382,6.187],[-15.715,6.008],[-15.974,5.038],
    [-15.378,-3.197],[-23.817,-3.174],[-24.251,-4.409],[-27.893,-4.392],[-28.415,-4.37]]},
  {y:9.998,p:[[4.347,-5.107],[4.333,7.489],[14.325,8.553],[23.313,7.426],
    [23.706,-2.502],[21.884,-2.582],[21.674,-5.209]]}
]
export function planMkv(l:Layout,plan:Plan){
  if(l.b.id!==mkvCentre||!l.b.visit)return false
  l.origin=mkvOrigin;l.yaw=mkvYaw
  for(const [x,z,w] of mkvEntries)entry(l,plan,mkvWorld(x,z),w)
  return true
}

// Ground returns in the two 2018 scan directions resolve both flights,
// the 6.46 m intermediate landing and the uphill path joining it.
export const mkvEast={
  low:5.197,mid:6.459,top:7.671,first:62.118,pause:65.047,resume:67.938,end:70.721,
  left:-1.869,centre:1.369,right:4.692
}
export const mkvNorth={
  x:-11.538,half:1.139,low:5.181,mid:6.518,top:8.287,
  first:5.017,pause:7.161,resume:7.947,end:10.634
}
export function landing(t:number,s:typeof mkvEast|typeof mkvNorth){
  return s.low+(s.mid-s.low)*clamp((t-s.first)/(s.pause-s.first),0,1)
    +(s.top-s.mid)*clamp((t-s.resume)/(s.end-s.resume),0,1)
}
export function mkvFloor(x:number,z:number){
  if(x< -860||x> -767||z< -146||z> -124)return
  const [u,v]=mkvLocal(x,z),e=mkvEast,n=mkvNorth
  if(u>=49&&u<=72.146&&v>=e.left-.094&&v<=e.right+.082)return landing(u,e)
  if(u>=48.736&&u<=67.397&&v>=-5.477&&v<e.left)return e.mid
  if(Math.abs(u-n.x)<=n.half+.041&&v>=-12.04&&v<=-2.884)return landing(-v,n)
}
