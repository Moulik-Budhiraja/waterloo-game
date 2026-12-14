import {boxRing,local,type Pt} from './geo.ts'
import {vPoint,villageYaw} from './west-luther-plan.ts'

export type LawnGame='bocce'|'shuffle'
function lane(id:number,kind:LawnGame,u:number,v:number,turn:number,y:number){
  const [x,z]=vPoint(u,v),a=villageYaw+turn
  const w=kind==='bocce'?3.712:1.802,d=kind==='bocce'?20.642:15.818
  const p=boxRing(x,z,w,d,a)
  const point=(u:number,v:number,side=1)=>local(x,z,a,u*side,(v-d*.5)*side)
  const uv=(x0:number,z0:number):Pt=>local(0,0,-a,x0-x,z0-z)
  const outside=(id===1?1:-1)*(kind==='bocce'?1:-1)
  return {outside,id,kind,u,v,turn,x,z,a,w,d,y,p,point,uv}
}
// Seat and clearance use the same centre, truss depth and bearing.
export const shelters=[
  [-36.194,83.887,1.521,2.424,true],
  [-9.782,85.331,1.521+Math.PI,2.661,true],
  [-36.312,96.237,-.393,2.428,false],
  [-43.573,113.187,-.393+Math.PI,2.384,false]
] as const
export type LawnLane=ReturnType<typeof lane>
export const lanes=[
  lane(1,'bocce',-22.864,82.381,1.521,-1.361),
  lane(2,'bocce',-23.083,86.748,1.521,-1.327),
  lane(1,'shuffle',-41.486,103.763,-.393,-1.693),
  lane(2,'shuffle',-38.276,105.113,-.393,-1.652)
]

// Longitudinal distance is measured from the near edge of the slab.
// The worn triangles extend 3.30 m from the end of the clear strip.
export const shuffle={half:.803,clear:1.931,off:.477,pitch:.932,line:.043,head:.872}
export const shuffleBase=shuffle.clear+shuffle.off
export const shuffleTip=shuffleBase+3*shuffle.pitch
export const ballRelease=.371
export const cueRelease=.514
export const strokeTime=1.18
export function lawnHeight(x:number,z:number,ground:number){
  for(const lane of lanes){
    if(Math.abs(x-lane.x)>12||Math.abs(z-lane.z)>12)continue
    const [u,v]=lane.uv(x,z)
    if(Math.abs(u)<=lane.w*.5&&Math.abs(v)<=lane.d*.5)return lane.y
  }
  return ground
}
