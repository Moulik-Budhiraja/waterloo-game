import {Walker,type Physics} from '../../physics.ts'
import {floorAt,travel} from '../player-controller/sweep.ts'
import type {Resident} from '../../crowd.ts'

// The controller's separation pass runs once per accepted physics tick.
// Sweep the extra segment on a copy so it cannot add velocity or an impulse.
export function advance(p:Walker,phys:Physics,yaw:number,seconds:number,limit=Infinity){
  const service=phys.bodies
  if(!service||!p.grounded||p.mantle||p.swimming)return false
  const speed=Math.max(0,Math.min(2,Math.min(p.pace,limit)-Math.hypot(p.vx,p.vz)))
  const want={x:-Math.sin(yaw)*speed,z:-Math.cos(yaw)*speed}
  const q=Object.assign(new Walker(),p,{vx:want.x,vz:want.z,vy:0})
  const result=travel(q,phys,service,want,2,2,seconds,floorAt(phys,service,q))
  if(result.lost||!q.grounded)return false
  p.x=q.x;p.z=q.z;p.y=q.y
  return !result.contacts.length&&result.distance>=speed*seconds-1e-6
}

// Clip the whole incoming step at a standing capsule. Sliding radially
// around a shoulder here would walk the runner past the moving receiver.
export function clip(p:Walker,x:number,z:number,actors:Resident[]){
  const dx=p.x-x,dz=p.z-z,a=dx*dx+dz*dz
  if(!a)return false
  let f=1
  for(const r of actors){
    if(Math.abs(p.y-r.y)>.8||r.seat)continue
    const u=x-r.x,v=z-r.z,b=u*dx+v*dz,c=u*u+v*v-.69**2
    if(b>=0||b*b<a*c)continue
    f=Math.min(f,Math.max(0,(-b-Math.sqrt(b*b-a*c))/a))
  }
  if(f>=1)return false
  p.x=x+dx*f;p.z=z+dz*f
  return true
}
