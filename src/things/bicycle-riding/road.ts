import type {Cycles} from '../../cycles.ts'
import {fixture} from './contact.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import type {BicycleService} from './index.ts'

// The frame pivots around the steering contact, independently of travel yaw.
export function frameAt(x:number,z:number,yaw:number,offset:number){
 const angle=yaw+offset
 return {x:x+.57*(Math.sin(angle)-Math.sin(yaw)),z:z+.57*(Math.cos(angle)-Math.cos(yaw)),yaw:angle}
}
export function contacts(c:Cycles,ground?:GroundMaterials){
 const b=c.bike,v=c.vehicles[0]
 if(b.air)return b.pitch
 const pose=frameAt(v.at.x,v.at.y,v.yaw,b.offset)
 const heights=b.wheels.map((wheel,i)=>{
  const d=i?-.57:.57,x=pose.x-d*Math.sin(pose.yaw),z=pose.z-d*Math.cos(pose.yaw),y=c.phys.height(x,z)
  const patch=b.patches?.[i]
  const feel=patch||b.bench?fixture(patch??'asphalt'):ground?.at({x,y,z,body:wheel,time:c.p.elapsed,moving:!!c.speed})
  if(feel)wheel.sample(feel)
  return y
 })
 b.pitch=b.bench?0:Math.atan2(heights[0]-heights[1],1.14)
 if(!b.bench)b.height=(heights[0]+heights[1])/2
 return b.pitch
}
// Distance is measured from the initial front axle. Test the leading arc
// against a riser, then use the top face only under an axle that crossed.
export function stepFace(b:BicycleService,d:number){
 const edge=b.obstacle
 if(!edge)return {strike:false,floor:0}
 const gap=edge.distance-d
 const rise=edge.height-b.height
 const reach=Math.sqrt(.35**2-Math.max(0,.35-rise)**2)
 return {strike:gap>0&&gap<=reach&&rise>(b.air?0:.04),floor:gap<=0?edge.height:0}
}
export function crash(c:Cycles,speed:number){
 const b=c.bike,v=c.vehicles[0]
 c.saddle(true,true)
 c.mounted=false;c.active=-1;c.rideInput=undefined;c.speed=0
 c.changed()
 c.p.vx=-Math.sin(v.yaw)*speed;c.p.vz=-Math.cos(v.yaw)*speed;c.p.vy=b.vertical
 b.fall(b.lean)
 if(!c.phys.bodies?.falls?.playerDown(true)){
  for(const side of [-1,1]){
   const x=v.at.x+side*Math.cos(v.yaw),z=v.at.y-side*Math.sin(v.yaw),y=c.phys.height(x,z)
   if(!c.phys.blocked(x,y+.04,z)&&!c.phys.wet(x,z)){c.p.teleport(x,y,z,v.yaw);break}
  }
 }
 c.save()
}
export function recover(c:Cycles){
 const b=c.bike
 if(!b.fallen)return
 if(b.fallTicks<48){
  if(++b.fallTicks===48)c.save()
 }else if(b.fallTicks===48&&!c.phys.bodies?.falls?.player){
  b.fallTicks++;b.event('recovered')
 }
 if(!b.lifting)return
 const v=c.vehicles[0],x=v.at.x,z=v.at.y
 if(c.near()!==0||!c.enabled()||b.locked||!c.helmet||!c.resident.lease||c.resident.inventory.bagKg>7||
    c.people().some(a=>Math.abs(a.y-c.p.y)<1.7&&Math.hypot(a.x-x,a.z-z)<.75)||
    c.phys.outdoor.blocked(x,c.phys.height(x,z)+.04,z,.35,1.8)){
  b.lifting=0;b.event('cancelled');return
 }
 if(--b.lifting)return
 if(!c.saddle(false)){b.event('refused');return}
 b.fallen=0;b.touching=false;b.event('mounted')
 c.active=0;c.mounted=true;c.steering=c.distance=0
 c.sync();c.changed();c.save()
}

// A curb can hit the rubber before it reaches the vertical axle line.
// Subtract the tangent of the road so a continuous incline is not a step.
export function rimStrike(c:Cycles,x:number,z:number,y:number,yaw:number,grade:number){
 const dx=Math.sin(yaw),dz=Math.cos(yaw)
 for(const d of [.1,.2,.28,.33,.35]){
  const top=c.phys.height(x-d*dx,z-d*dz)
  const rise=top-y-d*Math.tan(grade)
  if(rise>.04&&rise>.35-Math.sqrt(.35**2-d*d))return true
 }
 return false
}
