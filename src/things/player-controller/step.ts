import {lerp,smooth} from '../../geo.ts'
import {Walker,supported,type Input,type Physics} from '../../physics.ts'
import {coveClearance} from '../../park-lake-plan.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService,Hit} from '../physics-and-ragdoll/service.ts'
import {target,type Gaits} from './drive.ts'
import {cast,floorAt,height,travel,type Contact} from './sweep.ts'

export type Intent={input:Input,yaw:number,edge:number}
type Landing={speed:number,origin:number,floor:number,hard:boolean}
export type Candidate={
  p:Walker,outgoing:number,contacts:Contact[],distance:number,launch:boolean,
  landing?:Landing,floor:Hit|null,edge:number
}

function roof(phys:Physics,p:Walker){
  return Math.min(phys.roof(p.x,p.z,p.y),phys.soffit?.(p.x,p.z,p.y)??Infinity)
}

function headroom(phys:Physics,service:PhysicsService,p:Walker){
  if(roof(phys,p)<=p.y+2.05)return false
  const {x,y,z}=p
  return !cast(service,[x,y,z],[x,y+2.05-height,z]).length
}

const validAge=(time:number,start:number,duration:number)=>
  start>=0&&time>=start&&time-start<duration-1e-12

// Stage only. The public Walker, ground contacts, sounds, damage and
// activity state must not change while physics can still suspend the tick.
export function propose(player:Walker,phys:Physics,service:PhysicsService,time:number,
  intent:Intent,outgoing:number,gaits:Gaits):Candidate{
  const p=Object.assign(new Walker(),player,{elapsed:time})
  const {input,yaw,edge}=intent
  const result:Candidate={p,outgoing,edge,contacts:[],distance:0,launch:false,floor:null}
  if(p.grounded)p.launchY=p.y
  const {want,full}=target(p,input,yaw,dt,gaits)
  if(!validAge(time,p.lastJump,.15))p.lastJump=-1
  if(time>p.catchUntil)p.catchUntil=-1
  if(input.jump&&!phys.riding){
    p.lastJump=time
    if(!p.grounded)p.catchUntil=time+.29
  }
  if(p.grounded){p.lastGround=time;p.catchUntil=-1}
  else if((time<=p.catchUntil||input.jumpHeld&&Math.hypot(input.right,input.forward)>.1)&&p.grab(phys))return result
  if(!phys.riding&&validAge(time,p.lastJump,.15)&&validAge(time,p.lastGround,.09)&&headroom(phys,service,p)){
    p.vy=5.55;p.lastJump=p.lastGround=p.catchUntil=-1
    p.grounded=false;result.launch=true
  }
  const stride=p.grounded
  const path=travel(p,phys,service,want,full,outgoing,dt)
  result.contacts=path.contacts
  result.outgoing=path.outgoing
  if(p.support&&!supported(p.support,p.x,p.z,-.31)){p.support=undefined;p.grounded=false}
  const {x,z}=p,water=!p.support&&phys.swimmable(x,z)
  if(water){
    p.swimDepth=smooth(0,1.32,coveClearance(x,z))
    p.grounded=false;p.lastGround=-1
  }
  const support=water?{y:p.swimSurface(p.swimDepth),hit:null}:floorAt(phys,service,p)
  if(p.grounded&&p.y-support.y>.2+1e-9)p.grounded=false
  p.land*=Math.exp(-dt*12)
  if(p.grounded){
    p.y=support.y
    p.lastGround=time+dt
  }else{
    p.vy-=15.8*dt
    const from=p.y,dy=p.vy*dt
    const hit=cast(service,[x,from,z],[x,from+dy,z],
      {test:b=>b.owner!=='world'||!b.id.startsWith('terrain/')&&!b.id.startsWith('plan/')})[0]
    const limit=Math.max(from,roof(phys,p)-height)
    p.y=from+dy*(hit?.fraction??1)
    if(dy>0&&(hit||p.y>=limit)){
      p.y=Math.min(p.y,limit);p.vy=0
    }
    if(dy<0&&hit&&hit.normal[1]>.76&&p.y>=support.y){
      support.y=p.y;support.hit=hit
    }
    if(water&&p.y<=support.y+.065){
      p.swimming=true;p.y=support.y;p.vy=0
      p.lastJump=p.catchUntil=-1
    }else if(p.y<=support.y+1e-9&&dy<0){
      result.landing={speed:p.vy,origin:p.launchY,floor:support.y,
        hard:!phys.riding&&p.launchY-support.y>=1.5&&p.vy<=-7}
      p.grounded=true;p.y=support.y;p.lastGround=time+dt;p.catchUntil=-1
      p.land=Math.min(1,-p.vy/5);p.vy=0
    }
  }
  result.floor=p.grounded?support.hit:null
  p.speed=Math.hypot(p.vx,p.vz)
  p.running=smooth(2.3,5.4,p.speed)
  p.moving=smooth(.04,1.28,p.speed)
  result.distance=stride?path.distance:0
  p.phase+=2*Math.PI*result.distance/lerp(1.62,3.79,p.running)
  return result
}
