import type {Vector} from '../player-controller/drive.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'

export type Drift=Vector & {traction:number}
export function brake(v:Drift,time:number){
  const speed=Math.hypot(v.x,v.z),rate=29*Math.max(0,Math.min(1,v.traction))
  const t=rate?Math.min(time,speed/rate):time
  const k=speed?Math.max(0,1-rate*t/speed):0
  const area=(1+k)*t/2
  return {move:{x:v.x*area,z:v.z*area},end:{x:v.x*k,z:v.z*k,traction:v.traction}}
}

export function mismatch(from:Vec,to:Vec,n:Vec,traction:number):Drift{
  const x=from[0]-to[0],y=from[1]-to[1],z=from[2]-to[2]
  const normal=x*n[0]+y*n[1]+z*n[2]
  return {x:x-normal*n[0],z:z-normal*n[2],traction}
}
