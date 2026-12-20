import type {Filter,Hit,PhysicsService,Shape,Vec} from '../physics-and-ragdoll/service.ts'

export type Posture=Extract<Shape,{kind:'capsule'}>
export const span=(shape:Posture)=>2*(shape.radius+shape.halfLength)
export const capsule=Object.freeze({kind:'capsule',radius:.29,halfLength:.58} as const)
export const height=2*(capsule.radius+capsule.halfLength)
// Driven EIT leaves accept solid queries. Rigs and the throw clearance
// proxy remain excluded, and the door owner alone moves its hinge.
export const solid:Filter={group:'solid',actors:false,sensors:false}
export type Contact=Hit & {speed:number,blocked:number,at:Vec}
const epsilon=1e-9
export const groundFace=(id:string)=>id.startsWith('terrain/')||id.startsWith('plan/')

// A sweep may stop just before a tangent. Signed distance to a convex
// obstacle is convex along a straight translation. Its derivative is the
// velocity along the outward normal. Bracket the minimum before deciding
// whether this actually enters the solid. Never change the capsule radius.
function refine(dx:number,dy:number,dz:number):NonNullable<Filter['refine']>{
  const derivative=([x,y,z]:Vec)=>dx*x+dy*y+dz*z
  return (t,sample)=>{
    const s=sample(t),rate=derivative(s.normal)
    if(rate>=-1e-12)return
    if(s.gap<=1e-11)return t
    // A vertical support sweep usually ends on the same plane. Try
    // its exact intersection once, retaining the bracket for edges.
    if(dx===0&&dz===0&&dy<0&&rate<dy*.1){
      const at=t-s.gap/rate
      if(at<=1){
        const candidate=sample(at)
        if(Math.abs(candidate.gap)<=1e-12&&derivative(candidate.normal)<dy*.1)return at
      }
    }
    const end=sample(1)
    let lo=t,hi=1
    if(end.gap>=-1e-10){
      if(derivative(end.normal)<-1e-12)return end.gap<=1e-11?1:undefined
      // Only near a grazing corner is the end outside again.
      for(let i=0;i<26;i++){
        const mid=(lo+hi)*.5,q=sample(mid)
        if(q.gap< -1e-10){hi=mid;break}
        if(derivative(q.normal)<0)lo=mid
        else hi=mid
      }
      if(sample(hi).gap>=-1e-10)return
    }
    // Refine the entering root, retaining the last exterior point.
    for(let i=0;i<40&&(hi-lo)*Math.hypot(dx,dy,dz)>1e-12;i++){
      const mid=(lo+hi)*.5
      if(sample(mid).gap<0)hi=mid
      else lo=mid
    }
    return lo
  }
}

export function cast(service:PhysicsService,from:Vec,to:Vec,filter:Filter={},shape:Shape=capsule){
  const [x,y,z]=from,[u,v,w]=to
  const lift=shape.kind==='capsule'?shape.radius+shape.halfLength:0
  const moving=u!==x||v!==y||w!==z
  return service.sweep(shape,{position:[x,y+lift,z]},{position:[u,v+lift,w]},
    {...solid,...filter,refine:moving?refine(u-x,v-y,w-z):(_,sample)=>sample(0).gap< -epsilon?0:undefined})
}

