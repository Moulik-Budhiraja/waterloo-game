import {Quaternion,Vector3 as V} from 'three'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {up} from './pose.ts'

type Vec=[number,number,number]
export type Path={
  keys?:{time:number,position:Vec}[]
  glide?:[number,number][]
  loaded?:boolean
  target?:'ground'|'water'|'air'
}
export const rad=Math.PI/180
export const ease=(x:number)=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)}
export const turn=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
export function plan(path:Path,start:V,yaw:number,inverted:boolean){
  const load=inverted||path.loaded?0:.05
  const cruise=new V(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(Math.cos(35*rad)).setY(Math.sin(35*rad))
  const keys=path.keys??[{time:load,position:start.toArray()},
    {time:load+1,position:start.clone().addScaledVector(cruise,12).toArray()}]
  if(keys.length<2||keys.some(k=>!Number.isFinite(k.time)||k.position?.length!==3||!k.position.every(Number.isFinite)))return
  const points=keys.map(k=>({t:k.time,p:new V(...k.position)}))
  if(Math.abs(points[0].t-load)>1e-8||points[0].p.distanceTo(start)>.005)return
  const segments=points.slice(1).map(({t,p},i)=>{
    const a=points[i],v=p.clone().sub(a.p).divideScalar(t-a.t)
    return {a,b:p,t,v,yaw:Math.hypot(v.x,v.z)>1e-8?Math.atan2(v.x,v.z):yaw}
  })
  if(segments.some(s=>s.t<=s.a.t||!(s.v.length()<=30+1e-8)))return
  const {t:end,p:target}=points.at(-1)!
  const glide=path.glide?.map(([a,b])=>({a,b}))??[]
  if(glide.some(({a,b})=>!(a>=load&&b>a&&b<=end)))return
  return {load,segments,end,target,glide,inverted,medium:path.target??(path.keys?'ground':'air')}
}

// A continuous clearance envelope covers both banks of feathers, the bill
// and the trailing tail. The lower stroke is limited separately by the deck.
export function corridor(physics:Pick<PhysicsService,"ray"|"sweep">,H:number,W:number,B:number,span:number,roost?:import('../physics-and-ragdoll/body.ts').Handle){
  return (a:V,b:V,yaw:number)=>{
    const orientation=new Quaternion().setFromAxisAngle(up,yaw).toArray()
    const pose=(v:V)=>({position:v.clone().addScaledVector(up,H+.33*span).toArray(),orientation})
    const half:Vec=[span+W*.15,H+.33*span-.005,Math.max(B*1.55,W*3.1)]
    return !physics.sweep({kind:'box',half},pose(a),pose(b),roost&&b.y<=a.y?{ignore:[roost]}:undefined).length
  }
}
