import type {Drift} from '../moving-platform-riding/momentum.ts'
import {advanceStroke,releaseStroke} from '../ledge-grab-and-mantle/stroke.ts'
import {lerp,smooth} from '../../geo.ts'
import {Walker,supported,type Input,type Physics} from '../../physics.ts'
import {coveClearance} from '../../park-lake-plan.ts'
import {dt,freeze} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService,Hit,Vec} from '../physics-and-ragdoll/service.ts'
import {target,type Gaits,type Vector} from './drive.ts'
import {span,capsule,type Posture} from './cast.ts'
import {cast,floorAt,height,slide,travel,type Contact} from './sweep.ts'

import {steep,type Floor} from './support.ts'

export type Intent={input:Input,yaw:number,edge:number,pressed?:number}
type Decision={session:number,generation:number,step:number,flight:number,edge:number}
export type AirMove=Decision&{carriage?:Vec,
  airOrigin:number,time:number,pressed:number,lastGround:number,velocity:Vec,input:Input,launchAllowed:boolean,target:Vector,
  grounded:boolean,feet:Vec,heading:number,reach:boolean,shape:Posture
}
// Like travel(), a flight sweep operates only on the disposable proposal.
// Support, transfers, validation and publication stay in the controller.
export type AirSweep=(p:Walker,phys:Physics,service:PhysicsService,target:Vector,shape:Posture,walkOff?:Hit)=>
  {contacts:Contact[],fraction?:number}
export type AirTarget=Decision&{carriage?:Vec,lift?:number,target?:Vector,sweep?:AirSweep,grip?:Walker['mantle']}
export type GroundMove=Vector&{heading:number,interrupted?:boolean}
export type FlightPlan=Decision&{
  walkOff?:Hit,managed?:boolean,beforeMove:(request:Readonly<AirMove>)=>AirTarget|undefined,
  groundMove?:(time:number)=>GroundMove|undefined
}
type Landing={speed:number,origin:number,floor:number,hard:boolean,fraction:number}
export type Candidate={startDrift?:Drift,drift?:Drift,carriage?:Vec,split?:number,abort?:string,request?:ReturnType<typeof target>['request'],attempt?:Vector,driven?:number,metres?:number,
  initial?:Floor,p:Walker,outgoing:number,contacts:Contact[],distance:number,launch:boolean,lift?:number,
  interrupted?:boolean,landing?:Landing,coast?:{gaits:Gaits,drive:Vector},floor:Hit|null,edge:number,ground?:Floor,sliding?:boolean,slip?:number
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
  intent:Intent,outgoing:number,gaits:Gaits,sliding=false,slip=0,plan?:FlightPlan,shape:Posture=capsule,drift?:Drift,carriage?:Vec):Candidate{
  const height=span(shape)
  const p=Object.assign(new Walker(),player,{elapsed:time})
  const {input,yaw,edge}=intent
  const result:Candidate={startDrift:drift,p,outgoing,edge,contacts:[],distance:0,launch:false,floor:null}
  function climb(){
    if(advanceStroke(p,time+dt)){
      // Finish inside this solve. Only continuous drive survives the stroke.
      const rest=Math.max(0,time+dt-p.lastGround)
      const floor=floorAt(phys,service,p)
      const drive=target(p,{...input,jump:false},yaw,rest,gaits)
      const path=travel(p,phys,service,drive.want,drive.full,outgoing,rest,floor,shape,gaits.acceleration,gaits.stride)
      result.ground=path.floor??floor
      result.floor=result.ground.hit
      result.contacts=path.contacts;result.outgoing=path.outgoing
      result.request=drive.request;result.distance=path.distance
      result.attempt=path.attempt;result.driven=path.driven;result.metres=path.metres
      p.speed=Math.hypot(p.vx,p.vz);p.moving=smooth(.04,1.28,p.speed)
      p.phase+=2*Math.PI*(gaits.stride?path.cycles:path.distance/(gaits.walkSpan??1.62))
    }
    return result
  }
  if(p.mantle?.stroke){
    const elapsed=time-p.mantle.start
    const reason=p.mantle.stroke.validate?.(p,elapsed)
    if(!reason)return climb()
    releaseStroke(p,elapsed)
    // Re-enter normal swept flight at the last safe root, without
    // replaying the input that was spent by this climb.
    const fall=propose(p,phys,service,time,{...intent,edge:0,input:{...input,jump:false,jumpHeld:false}},
      outgoing,gaits,false,0,plan,shape)
    fall.abort=reason
    return fall
  }
  let ground=p.grounded||sliding?floorAt(phys,service,p):undefined
  result.initial=ground
  if(ground&&p.y-ground.y>.2+1e-9){
    ground=undefined;p.grounded=false;p.lastGround=-1
  }
  const skidding=!!ground&&steep(ground)
  if(ground){
    p.y=ground.y;p.grounded=!skidding
    p.launchY=ground.sole
  }
  if(skidding)p.lastGround=p.lastJump=p.catchUntil=-1
  // A committed reception can temporarily replace voluntary drive. It
  // still uses travel, the moving-platform solver and final validation.
  const motor=p.grounded&&!phys.riding?plan?.groundMove?.(time):undefined
  const {want,full,request}=target(p,input,yaw,dt,gaits)
  result.request=request
  if(motor&&Number.isFinite(motor.heading)&&Math.hypot(motor.x,motor.z)<=1.8+1e-9){
    p.heading=motor.heading
    const limit=Math.min(p.pace,gaits.cap??Infinity),scale=Math.min(1,limit/(Math.hypot(motor.x,motor.z)||1))
    p.vx=want.x=motor.x*scale;p.vz=want.z=motor.z*scale;p.vy=0
    p.lastJump=p.catchUntil=-1
    result.interrupted=motor.interrupted
  }
  if(p.lastGround>time+1e-12)p.lastGround=-1
  if(!validAge(time,p.lastJump,.15))p.lastJump=-1
  if(time>p.catchUntil)p.catchUntil=-1
  if(input.jump&&!motor&&!phys.riding&&!skidding){
    p.lastJump=Math.min(time,intent.pressed??time)
    if(!p.grounded)p.catchUntil=p.lastJump+.29
  }
  if(p.grounded){p.lastGround=time;p.catchUntil=-1}
  const reach=!p.grounded&&!skidding&&(time<=p.catchUntil||!!input.jumpHeld&&Math.hypot(input.right,input.forward)>.1)
  if(reach&&!plan?.managed&&p.grab(phys)){p.lastGround=-1;return result}
  const launchAllowed=!phys.riding&&validAge(time,p.lastJump,.15)&&validAge(time,p.lastGround,.09)&&headroom(phys,service,p)
  let lift=5.55,drive=want,sweep:AirSweep|undefined
  // A door can restage this pure query. The owner may select a lift
  // and air target, but cannot grant a denied press or bypass a sweep.
  if(plan&&!skidding&&(launchAllowed||!p.grounded)){
    const {session,generation,step,flight}=plan,edge=p.lastJump<0?0:plan.edge
    const answer=plan.beforeMove(freeze<AirMove>({carriage,session,generation,step,flight,edge,time,airOrigin:p.launchY,
      feet:[p.x,p.y,p.z],heading:p.heading,grounded:p.grounded,reach,shape,
      pressed:p.lastJump,lastGround:p.lastGround,velocity:[p.vx,p.vy,p.vz],input:{...input},launchAllowed,target:want}))
    if(answer&&answer.session===session&&answer.generation===generation&&answer.step===step&&
      answer.flight===flight&&answer.edge===edge){
      if(reach&&answer.grip){
        p.mantle=answer.grip
        p.vx=p.vy=p.vz=p.speed=p.moving=0
        p.lastJump=p.lastGround=p.catchUntil=-1
        return p.mantle.stroke?climb():result
      }
      sweep=answer.sweep;result.carriage=answer.carriage
      const {target,lift:requested}=answer
      if(requested!==undefined&&Number.isFinite(requested)&&requested>=0&&requested<=6.32)lift=requested
      if(target&&Math.hypot(target.x,target.z)<=Math.min(full,p.pace)+1e-10)drive=target
    }
  }
  if(launchAllowed&&lift>0){
    if(result.carriage&&p.grounded){
      p.vx+=result.carriage[0];p.vz+=result.carriage[2]
    }
    p.vy=lift;p.lastJump=p.lastGround=p.catchUntil=-1
    p.grounded=false;ground=undefined;result.launch=true;result.lift=lift
  }
  const stride=p.grounded
  const walkOff=result.launch?undefined:plan?.walkOff
  const arc=!ground&&sweep?.(p,phys,service,drive,shape,walkOff)
  const path:{drift?:Drift,floor?:Floor,distance:number,contacts:Contact[],outgoing:number,cycles?:number,attempt?:Vector,driven?:number,metres?:number}=arc?{floor:undefined,contacts:arc.contacts,outgoing,distance:0}:skidding?slide(p,phys,service,want,full,outgoing,dt,ground!,shape):
    travel(p,phys,service,ground?want:drive,full,outgoing,dt,ground,shape,gaits.acceleration,gaits.stride,ground&&!motor?drift:undefined)
  result.drift=path.drift
  result.attempt=path.attempt
  // Locate the change of support under the sole axis, independently
  // of the rounded cap which can already touch the next riser.
  if(ground&&ground.hit?.body!==path.floor?.hit?.body&&
     (carriage||path.floor?.hit&&service.read(path.floor.hit.body)?.mode==='driven')){
    let lo=0,hi=1
    for(let i=0;i<22;i++){
      const f=(lo+hi)/2
      const test=floorAt(phys,service,p,player.x+(p.x-player.x)*f,player.z+(p.z-player.z)*f)
      if(test.hit?.body===ground.hit?.body)lo=f
      else hi=f
    }
    result.split=hi
    if(!path.floor){
      path.distance*=hi
      if(path.cycles)path.cycles*=hi
      p.lastGround=path.distance?time+dt*hi:-1
    }
  }
  ground=path.floor
  if(ground&&steep(ground)){
    result.sliding=true;p.grounded=false
    p.lastGround=p.lastJump=p.catchUntil=-1
  }
  result.contacts=path.contacts
  result.outgoing=path.outgoing
  if(p.support&&!supported(p.support,p.x,p.z,-.31)){
    p.support=undefined;ground=undefined;p.grounded=false
  }
  const {x,z}=p,water=!p.support&&phys.swimmable(x,z)
  if(water){
    p.swimDepth=smooth(0,1.32,coveClearance(x,z))
    p.grounded=false;ground=undefined;result.sliding=false;p.lastGround=-1
  }
  const support=water?{y:p.swimSurface(p.swimDepth),hit:null}:ground??floorAt(phys,service,p)
  if(p.grounded&&p.y-support.y>.2+1e-9)p.grounded=false
  p.land*=Math.exp(-dt*12)
  if(p.grounded){
    p.y=support.y
    p.lastGround=time+dt
  }else if(!result.sliding){
    const from=p.y
    const falling=dt*(1-(result.split??0))
    if(!arc)p.vy-=15.8*falling
    const dy=(p.vy+(plan&&!arc?7.9*falling:0))*falling
    const hit=!arc&&cast(service,[x,from,z],[x,from+dy,z],
      {test:b=>b.owner!=='world'||!b.id.startsWith('terrain/')&&!b.id.startsWith('plan/')},shape)[0]
    const limit=Math.max(from,roof(phys,p)-height)
    if(!arc)p.y=from+dy*(hit?hit.fraction:1)
    if(!arc&&dy>0&&(hit||p.y>=limit)){
      p.y=Math.min(p.y,limit);p.vy=0
    }
    if(dy<0&&hit&&hit.normal[1]>0&&p.y>=support.y&&Math.abs(hit.point[1]-support.y)<.001){
      support.y=p.y;support.hit=hit
    }
    if(water&&p.y<=support.y+.065){
      p.swimming=true;p.y=support.y;p.vy=0
      p.lastJump=p.catchUntil=-1
    }else if(p.y<=support.y+1e-9&&dy<0&&!water&&'normal' in support&&steep(support)){
      p.y=support.y;p.lastGround=p.lastJump=p.catchUntil=-1;result.sliding=true
    }else if(p.y<=support.y+1e-9&&dy<0){
      if(walkOff&&arc&&arc.fraction!==undefined&&arc.fraction<1&&(p.vx||p.vz))result.coast={gaits,drive}
      result.landing={speed:p.vy,origin:p.launchY,floor:support.y,fraction:(arc?arc.fraction:undefined)??Math.max(0,Math.min(1,(support.y-from)/dy)),
        hard:!phys.riding&&p.launchY-support.y>=1.5&&p.vy<=-7}
      p.grounded=true;p.y=support.y;p.lastGround=time+dt;p.catchUntil=-1
      p.land=Math.min(1,-p.vy/5);p.vy=0
    }
  }
  if((p.grounded||result.sliding)&&'normal' in support)result.ground=support
  result.floor=result.ground?.hit??null
  const speed=Math.hypot(p.vx,p.vz,p.grounded?p.vy:0)
  result.slip=skidding?speed:Math.min(speed,Math.max(0,slip-gaits.run*dt/.2))
  p.speed=result.sliding?0:speed-result.slip
  p.running=smooth(2.3,5.4,p.speed)
  p.moving=smooth(.04,1.28,p.speed)
  result.distance=stride&&!motor&&!result.sliding?Math.max(0,path.distance-(slip+result.slip)*dt/2):0
  const share=path.distance?result.distance/path.distance:0
  result.driven=(path.driven??0)*share
  result.metres=(path.metres??0)*share
  p.phase+=2*Math.PI*(path.cycles!==undefined&&gaits.stride?
    path.cycles*share:result.distance/lerp(gaits.walkSpan??1.62,gaits.runSpan??3.79,p.running))
  return result
}
