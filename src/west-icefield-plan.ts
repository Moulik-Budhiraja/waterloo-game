import type {Layout,Plan} from './layout.ts'
import {clamp} from './geo.ts'
import {icefieldEntrance as frame} from './grounds.ts'
import {entry} from './west-openings.ts'

export const cifSouth={x:13.843,w:3.133,walk:15.464,inside:51.852,apron:54.284,door:51.082}
// The main lobby, arena and gym exits all read 16.89–16.97 outside.
export const cifBase=16.98
// From the south lot there are two pairs of flights. The raised landing
// between each pair is visible as a distinct metre-wide strip in the laser.
export const stairPairs=[
  {x:cifSouth.x,w:cifSouth.w,z:55.031,pause:57.522,resume:58.469,end:61.173,top:cifSouth.walk,mid:14.184,low:12.726},
  {x:30.836,w:2.038,z:54.931,pause:57.387,resume:58.275,end:61.136,top:15.295,mid:14.011,low:12.568}
]
type Pair=typeof stairPairs[number]
export function stepSurface(s:Pair,v:number){
  return s.top+(s.mid-s.top)*clamp((v-s.z)/(s.pause-s.z),0,1)+
    (s.low-s.mid)*clamp((v-s.resume)/(s.end-s.resume),0,1)
}
export function southFloor(x:number,z:number){
  if(x< -503||x> -458||z< -576||z> -542)return
  const [u,v]=frame.uv(x,z)
  if(Math.abs(u-cifSouth.x)<cifSouth.w*.5+.021&&v>=cifSouth.door-.047&&v<stairPairs[0].z){
    return cifBase+(cifSouth.walk-cifBase)*clamp((v-cifSouth.inside)/(cifSouth.apron-cifSouth.inside),0,1)
  }
  for(const s of stairPairs){
    if(Math.abs(s.x-u)>s.w*.5+.03||v<s.z-(s===stairPairs[0]?0:1.798)||v>s.end+.476)continue
    return stepSurface(s,v)
  }
}
export function icefieldPlan(l:Layout,plan:Plan){
  // Retain the centre and axes of the sports drawings when the south
  // entrance is set back from the outer line of its covered stair.
  l.origin=[frame.origin[0],frame.origin[1]]
  l.yaw=frame.angle-Math.PI
  const z=frame.uv(l.edges[15].x,l.edges[15].z)[1]
  for(const [x,v,w] of [[21.209,2.014,1.793],[-23.927,12.11,2.793],[18.811,-14.914,2.806],
    [cifSouth.x,z,2.416],[-56.909,10.341,2.626],[51.775,8.262,1.986]]){
    entry(l,plan,frame.world(x,v),w)
  }
  return l.doors.length>0
}
