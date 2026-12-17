import type {Pt,Ring} from './geo.ts'
import type {Paint} from './streets-data.ts'

// Spring 2026 orthophoto, Princess west of Albert. The observed
// parallel lines stop short of both gutters and the southeast grate.
export const princessCrossing:Paint[]=[
  {kind:'white',w:.15,p:[[1408.46,373.42],[1411.28,377.52]]},
  {kind:'white',w:.15,p:[[1406.73,374.6],[1409.55,378.7]]}
]

// The green lane runs beside the pedestrian bars. Carry the surveyed
// direction through the junction and join the existing stripe at both ends.
export function princessBike(item:Paint):Paint[]|undefined{
  if(item.kind!=='cycle')return
  const i=item.p.findIndex(([x,z])=>x===1412.99&&z===374.83)
  if(i<0)return
  const a:Pt=[1410.98,371.89],b:Pt=[1413.8,375.99]
  const inset=(d:number):Ring=>[a,b].map(([x,z])=>[x-.824*d,z+.5667*d])
  return [
    {...item,p:[...item.p.slice(0,i),a]},
    {kind:'green',p:inset(.82),w:1.64},
    {kind:'cross',p:[a,b],w:.15,dash:[1,1,0]},
    {kind:'cross',p:inset(1.64),w:.15,dash:[1,1,0]},
    {...item,p:[b,...item.p.slice(i+1)]}
  ]
}

// Split on the existing curb axis so the raised section tapers into
// the flush landing without moving either street edge.
export function princessLanding(line:Ring):{raised:Ring,flush:Ring}|undefined{
  const start=line[0],end=line.at(-1)!
  const north=start[0]===1407.79&&start[1]===372.08
  if(!north&&!(end[0]===1412.24&&end[1]===378.49))return
  const [x,z]=north?start:end,[u,v]=north?line[1]:line.at(-2)!
  const t=2.50/Math.hypot(u-x,v-z)
  const split:Pt=[x+(u-x)*t,z+(v-z)*t]
  return north?{raised:[split,...line.slice(1)],flush:[start,split]}:
    {raised:[...line.slice(0,-1),split],flush:[split,end]}
}

// Replace the round ends of the mapped footpath inside the curb lines.
// The local origin is halfway between the four surveyed paint endpoints.
export function princessSurface(x:number,z:number){
  if(x<1405||x>1413||z<371||z>381)return
  const dx=x-1409.005,dz=z-376.06
  const along=Math.abs(.5667*dx+.824*dz),across=Math.abs(.824*dx-.5667*dz)
  if(along<3.95&&across<1.15)return along<2.56?'asphalt':'concrete'
}

export const princessMask=`
if(p.x>1405.&&p.x<1413.&&p.y>371.&&p.y<381.){
  vec2 q=p-vec2(1409.005,376.06);
  vec2 d=abs(vec2(dot(q,vec2(.5667,.824)),dot(q,vec2(.824,-.5667))));
  float edge=max(.015,.5*fwidth(d.x));
  float area=1.-smoothstep(-edge,edge,max(d.x-3.95,d.y-1.15));
  float apron=smoothstep(2.56-edge,2.56+edge,d.x);
  r=mix(r,1.-apron,area);g*=1.-area;b=mix(b,apron,area);
}
`
