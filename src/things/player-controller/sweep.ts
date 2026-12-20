import {CENTER,edgeRadius,RADIUS} from '../../geo.ts'
import type {Physics,Walker} from '../../physics.ts'
import type {Filter,Hit,PhysicsService,Shape,Vec} from '../physics-and-ragdoll/service.ts'
import {dot,hitTime,length,project,scale,segment,type Vector} from './drive.ts'

export const capsule=Object.freeze({kind:'capsule',radius:.29,halfLength:.58} as const)
export const height=2*(capsule.radius+capsule.halfLength)
// Driven EIT leaves accept solid queries. Rigs and the throw clearance
// proxy remain excluded, and the door owner alone moves its hinge.
export const solid:Filter={group:'solid',actors:false,sensors:false}
export type Contact=Hit & {speed:number,blocked:number,at:Vec}
const epsilon=1e-9
const groundFace=(id:string)=>id.startsWith('terrain/')||id.startsWith('plan/')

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
    for(let i=0;i<26&&(hi-lo)*Math.hypot(dx,dy,dz)>1e-9;i++){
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

// Thin floor finishes (mats and metal sills) are present in the room
// mesh above the level plan. Keep the lower hemisphere on their actual
// surface. The allowance is total height above the plan, never per tick.
const finish=.02
const finishNormal=1-finish/capsule.radius
const roomFaces:Filter={test:(body,part)=>body.owner==='world'&&part==='room'}

// Heightfield contacts use the connected plan (which includes authored
// stair ramps). Query additional solid tops in the same physics revision.
export function floorAt(phys:Physics,service:PhysicsService,p:Walker){
  const {x,y,z}=p
  const floor=p.support?.top??phys.height(x,z)
  if(p.grounded&&y>floor+epsilon&&y<=floor+finish+epsilon){
    const hit=cast(service,[x,y,z],[x,floor,z],roomFaces)[0]
    if(hit&&hit.normal[1]>=finishNormal)return {y:y+(floor-y)*hit.fraction,hit}
  }
  const extra=service.ray([x,y+.001,z],[x,Math.min(y-.02,floor-.001),z],
    {...solid,accepts:['solid']}).find(hit=>hit.normal[1]>.999999&&hit.point[1]>floor)
  return extra?{y:extra.point[1],hit:extra}:{y:floor,hit:null}
}

function fence(phys:Physics,p:Walker,move:Vector){
  const x=p.x+move.x,z=p.z+move.z
  const r=Math.hypot(x-CENTER[0],z-CENTER[1])
  if(r>RADIUS&&r>edgeRadius(x,z)){
    let a=0,b=1
    for(let i=0;i<24;i++){
      const t=(a+b)/2,u=p.x+t*move.x,v=p.z+t*move.z
      if(Math.hypot(u-CENTER[0],v-CENTER[1])>edgeRadius(u,v))b=t
      else a=t
    }
    return scale(move,a)
  }
  if(phys.wet(x,z)&&!phys.wet(p.x,p.z)&&!phys.swimmable(x,z)){
    if(!phys.wet(p.x,z))return {x:0,z:move.z}
    if(!phys.wet(x,p.z))return {x:move.x,z:0}
    return {x:0,z:0}
  }
  return move
}

const solids:Filter={test:(body)=>body.owner!=='world'||!groundFace(body.id)}
export function travel(p:Walker,phys:Physics,service:PhysicsService,want:Vector,full:number,outgoing:number,h:number){
  let time=h,distance=0,v={x:p.vx,z:p.vz}
  const planes:Vector[]=[],contacts:Contact[]=[]
  if(!p.grounded){
    const k=1-Math.exp(-4*h)
    v={x:v.x+(want.x-v.x)*k,z:v.z+(want.z-v.z)*k}
  }
  for(let advance=0;advance<8&&time>1e-12;advance++){
    const start=project(v,planes),target=project(want,planes)
    const part=p.grounded?segment(start,target,full,outgoing,time):
      {duration:time,end:start,move:scale(start,time),rate:outgoing}
    const {duration,move,end}=part
    v=end
    if(length(move)<1e-13){time-=duration;outgoing=part.rate;continue}
    const bounded=fence(phys,p,move)
    if(bounded!==move){
      if(move.x!==bounded.x)v={...v,x:0}
      if(move.z!==bounded.z)v={...v,z:0}
    }
    const {x,y,z}=p
    const u=x+bounded.x,w=z+bounded.z
    let hits=cast(service,[x,y,z],[u,y,w],solids)
    if(p.grounded&&hits.length&&hits.every(hit=>hit.body.owner==='world'&&
      hit.part==='room'&&hit.normal[1]>=finishNormal)){
      const top=phys.height(x,z)+finish
      if(top>y&&top+height<=phys.roof(x,z,y)&&top+height<=phys.roof(u,w,y)&&
        !cast(service,[x,y,z],[x,top,z],solids).length&&
        !cast(service,[x,top,z],[u,top,w],solids).length){
        p.y=top
        hits=[]
      }
    }
    const first=hits[0],f=first?.fraction??1
    const dx=bounded.x*f,dz=bounded.z*f
    const surfaces=phys.plan.terrain.surfaces
    if(p.grounded&&!phys.current&&!p.support&&surfaces&&
      surfaces.sweepGround([x,z],[x+dx,z+dz],{y,step:.2+1e-9}).some(q=>q.blocked)){
      v={x:0,z:0};break
    }
    p.x+=dx;p.z+=dz
    distance+=Math.hypot(dx,dz)
    if(!first){outgoing=part.rate;time-=duration;continue}
    const normal=(hit:Hit)=>{
      const [x,,z]=hit.normal
      return scale({x,z},1/(Math.hypot(x,z)||1))
    }
    const t=hitTime(start,end,normal(first),f)
    time-=duration*t
    v={x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t}
    for(const hit of hits){
      if((hit.fraction-f)*length(bounded)>1e-7)break
      const n=normal(hit)
      planes.push(n)
      contacts.push({...hit,at:[p.x,y,p.z],fraction:1-time/h,speed:Math.max(0,-dot(v,n)),
        blocked:Math.max(0,-dot(move,n)*(1-f))})
    }
    v=project(v,planes)
    if(length(v)<epsilon&&length(project(want,planes))<epsilon)break
  }
  p.vx=v.x;p.vz=v.z
  return {distance,outgoing,contacts}
}
