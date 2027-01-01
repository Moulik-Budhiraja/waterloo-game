import type {Cycles} from '../../cycles.ts'
import {fixture} from './contact.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import {rows,type Levels,type BicycleService} from './index.ts'

// The frame pivots around the steering contact, independently of travel yaw.
export function frameAt(x:number,z:number,yaw:number,offset:number,half=.57){
 const angle=yaw+offset
 return {x:x+half*(Math.sin(angle)-Math.sin(yaw)),z:z+half*(Math.cos(angle)-Math.cos(yaw)),yaw:angle}
}
export function contacts(c:Ride,ground?:GroundMaterials){
 const b=c.bike,v=c.vehicles[0]
 if(b.air)return b.pitch
 const pose=frameAt(v.at.x,v.at.y,v.yaw,b.offset,b.wheelbase/2)
 const heights=b.wheels.map((wheel,i)=>{
  const d=(i?-.5:.5)*b.wheelbase,x=pose.x-d*Math.sin(pose.yaw),z=pose.z-d*Math.cos(pose.yaw),y=c.phys.height(x,z)
  const patch=b.patches?.[i]
  const feel=patch||b.bench?fixture(patch??'asphalt'):ground?.at({x,y,z,body:wheel,time:c.p.elapsed,moving:!!c.speed})
  if(feel)wheel.sample(feel)
  return y
 })
 b.pitch=b.bench?0:Math.atan2(heights[0]-heights[1],b.wheelbase)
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
 const radius=b.radii[0],reach=Math.sqrt(radius**2-Math.max(0,radius-rise)**2)
 return {strike:gap>0&&gap<=reach&&rise>(b.air?0:.04),floor:gap<=0?edge.height:0}
}
function unseat(c:Cycles){
 c.saddle(true,true)
 c.mounted=false;c.active=-1;c.rideInput=undefined;c.speed=0
 c.changed()
}
// The solver already has the rider, so only let go of the bike.
export function spill(c:Cycles){
 unseat(c)
 c.bike.fall(c.bike.lean)
 c.save()
}
export function crash(c:Cycles,speed:number){
 const b=c.bike,v=c.vehicles[0]
 unseat(c)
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
export function rimStrike(c:Ride,x:number,z:number,y:number,yaw:number,grade:number){
 const dx=Math.sin(yaw),dz=Math.cos(yaw)
 const radius=c.bike?.radii[0]??.35
 for(const d of [2/7,4/7,.8,33/35,1].map(t=>t*radius)){
  const top=c.phys.height(x-d*dx,z-d*dz)
  const rise=top-y-d*Math.tan(grade)
  if(rise>.04&&rise>radius-Math.sqrt(radius**2-d*d))return true
 }
 return false
}

export type Ride=Pick<Cycles,'bike'|'vehicles'|'phys'|'groundMaterials'|'speed'|'distance'|'charge'|'steering'|'footSide'> &
 {p:{elapsed:number,y:number}}
export type Policy={allowed:boolean,assist:boolean,maximum:number,throttle?:number}
export const unrestricted:Policy={allowed:true,assist:true,maximum:Infinity}
export function solve(ride:Ride,levels:Levels,people:{x:number,y:number,z:number}[],fail:(speed:number)=>false,
 bayLimit=false,policy=unrestricted){
   const v=ride.vehicles[0],bike=ride.bike
   const x=v.at.x,z=v.at.y,s=Math.sin(v.yaw),c=Math.cos(v.yaw)
   const grade=contacts(ride,ride.groundMaterials)
   const oldSpeed=ride.speed,air=bike.air
   const baseline=bike.profile!=='rental'?rows[bike.profile].v:bayLimit?1.66:ride.charge>0?5.55:3
   const assisted=policy.assist&&ride.charge>0
   const limit=Math.min(policy.maximum,!assisted&&bike.profile==='rental'?3:baseline)
   if(levels.throttle||policy.throttle)levels={...levels,throttle:assisted&&bike.profile==="rental"?Math.max(levels.throttle??0,policy.throttle??0):0}
   if(!policy.allowed)levels={pedal:0,brake:1,steer:0}
   const step=bike.step(ride.speed,levels,limit,grade)
   const mid=v.yaw+step.yaw/2,d=step.travel*Math.cos(grade)
   const u=x-d*Math.sin(mid),w=z-d*Math.cos(mid)
   const face=stepFace(bike,ride.distance+d)
   const half=bike.wheelbase/2,pose=frameAt(u,w,v.yaw+step.yaw,bike.offset,half)
   let floor=face.floor
   const blocked=face.strike||!bike.bench&&d>0&&[half,0,-half].some(t=>{
    const a=pose.x-t*Math.sin(pose.yaw),b=pose.z-t*Math.cos(pose.yaw)
    const y=ride.phys.height(a,b),base=air?bike.height:y
    floor=t===half?y:Math.max(floor,y)
    return !Number.isFinite(y)||t===half&&rimStrike(ride,a,b,base,pose.yaw,grade)||(!air&&y-bike.height-t*Math.sin(grade)>.04)||
     ride.phys.blocked(a,base+.04,b,.34,2)||ride.phys.wet(a,b)||
     people.some(p=>Math.abs(base-p.y)<1.8&&Math.hypot(p.x-a,p.z-b)<.77)
   })
   if(blocked){
    bike.cancel()
    if(bike.impact(oldSpeed)){return fail(oldSpeed)}
    if(air&&bike.vertical>0)bike.vertical=0
   }else if(d)bike.touching=false
   ride.steering=bike.bar
   ride.speed=blocked?0:step.speed
   if(!ride.speed&&!bike.foot){
    ride.footSide=[-1,1].find(side=>{
     const fx=x+.27*side*c,fz=z-.27*side*s,y=ride.phys.height(fx,fz)
     return Math.abs(y-ride.p.y)<.12&&!ride.phys.wet(fx,fz)&&!ride.phys.blocked(fx,y+.03,fz,.09,.35)
    })??0
   }
   bike.commit(ride.speed,blocked?0:step.turns)
   bike.motion(ride.speed,blocked?0:step.travel,levels.brake)
   if(!blocked){
    v.at.set(u,w);v.yaw+=step.yaw
    v.roll=bike.wheels[0].roll;ride.distance+=step.travel
    if(step.powered&&assisted&&bike.profile==='rental')ride.charge=Math.max(0,ride.charge-step.travel*.003)
   }
   if(air&&bike.vertical<0&&bike.height<=floor+1e-8){
    if(bike.vertical< -4){return fail(ride.speed)}
    bike.land(floor);contacts(ride,ride.groundMaterials)
   }
   if(bike.balance>=36){return fail(ride.speed)}
   return true
}
