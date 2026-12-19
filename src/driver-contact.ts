import {Quaternion,Vector3,type Bone,type Object3D} from 'three'
import {lerp,local,smooth} from './geo.ts'
import {reach,wrist} from './gestures.ts'
import type {Person} from './people.ts'
import type {Physics,Walker} from './physics.ts'
import type {Car} from './stalls.ts'
import {widths} from './road-contact.ts'

// All positions are sampled from the same reversible clock, including retreat.
function approach(car:Car,p:Walker,t:number,end:number){
  const step=smooth(0,.19,t)*smooth(.84,.59,t)
  const [x,z]=local(car.x,car.z,car.a,-widths[car.body]-.29-1.09*smooth(.19,.59,t),
    -.045+.42*end*smooth(.35,.64,t))
  return [lerp(p.x,x,step),lerp(p.z,z,step)]
}

export function clearPull(car:Car,p:Walker,phys:Physics,end:number){
  for(let i=0;i<=28;i++){
    const [x,z]=approach(car,p,i*.03,end)
    if(phys.blocked(x,p.y+.15,z,.245,1.55)||phys.wet(x,z)||Math.abs(phys.height(x,z)-p.y)>.24)return false
  }
  return true
}

function aim(bone:Bone,child:Bone,point:Vector3,weight:number){
  const direction=point.clone().sub(bone.getWorldPosition(new Vector3()))
    .applyQuaternion(bone.parent!.getWorldQuaternion(new Quaternion()).invert()).normalize()
  bone.quaternion.slerp(new Quaternion().setFromUnitVectors(child.position.clone().normalize(),direction),weight)
}

// Solve the knee in the forward plane. The shoe sole is 94 mm below the ankle.
function plant(person:Person,side:string,x:number,y:number,z:number,weight:number){
  const b=person.bones,thigh=b['Thigh'+side],shin=b['Shin'+side],foot=b['Foot'+side]
  const scale=person.group.scale.y
  const hip=thigh.getWorldPosition(new Vector3()),ankle=new Vector3(x,y+.096*scale,z)
  const line=ankle.clone().sub(hip),d=line.length()
  line.normalize()
  const a=shin.position.length()*scale,h=foot.position.length()*scale
  const along=(a*a-h*h+d*d)/(2*d)
  const knee=new Vector3(0,0,-1).applyQuaternion(person.group.quaternion)
  knee.addScaledVector(line,-line.dot(knee)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along)))
  knee.add(hip).addScaledVector(line,along)
  aim(thigh,shin,knee,weight)
  aim(shin,foot,ankle,weight)
  foot.quaternion.slerp(shin.getWorldQuaternion(new Quaternion()).invert().multiply(person.group.quaternion),weight)
}

export function extract(driver:Person,player:Person,car:Car,p:Walker,phys:Physics,t:number,end:number){
  if(player.body?.controlled)return
  const [x,z]=approach(car,p,t,end)
  player.group.position.set(x,phys.height(x,z),z)
  // Step into the doorway, brace, then step back. Keep the supporting
  // shoe at its previous foothold until the other leg takes the load.
  const stance=smooth(0,.15,t)*smooth(.84,.73,t)
  player.bones.Hips.position.y-=.115*stance
  for(const side of ['L','R']){
    const lead=side==='R'
    const times=lead?[0,.145,.31,.515,.73,.84]:[.145,.235,.235,.32,.56,.73]
    const [a,b,c,d,e,f]=times
    const step=smooth(a,b,t),back=smooth(c,d,t),release=smooth(e,f,t)
    const [nearX,nearZ]=approach(car,p,lead?.22:.32,end)
    const [farX,farZ]=approach(car,p,lead?.55:.44,end)
    const [fx,fz]=local(lerp(lerp(lerp(p.x,nearX,step),farX,back),p.x,release),
      lerp(lerp(lerp(p.z,nearZ,step),farZ,back),p.z,release),car.a,0,lead?.11:-.11)
    const lift=.22*(step*(1-step)+back*(1-back)+release*(1-release))
    plant(player,side,fx,phys.height(fx,fz)+lift,fz,stance)
  }
  const grip=smooth(0,.19,t)*smooth(.79,.63,t)
  player.bones.Spine.rotation.x-=grip*lerp(.69,.21,smooth(.29,.66,t))
  const b=driver.bones
  const brace=smooth(.2,.39,t)
  const rise=smooth(.59,.84,t)
  b.Hips.position.y=lerp(b.Hips.position.y,lerp(.745,.942,rise),brace)
  driver.group.position.y=lerp(driver.group.position.y,phys.height(driver.group.position.x,driver.group.position.z),brace)
  for(const side of ['L','R']){
    const lead=(side==='L')===(end>0)
    const step=lead?smooth(.608,.8,t):smooth(.436,.61,t)
    const [fx,fz]=local(car.x,car.z,car.a,lerp(lead?-1.32:-1.18,-1.87,step),
      lerp(lead?.345:.09,Math.abs(end)+(lead?.105:-.105),step)*Math.sign(end))
    const lift=(lead?.085:.19)*4*step*(1-step)
    plant(driver,side,fx,phys.height(fx,fz)+lift,fz,lead?brace:smooth(.28,.43,t))
  }
  const relax=smooth(.53,.84,t)
  for(const side of ['L','R']){
    b['Arm'+side].rotation.x*=1-relax
    b['Fore'+side].rotation.x=lerp(b['Fore'+side].rotation.x,.15,relax)
  }
  const target=driver.bones.ArmL.localToWorld(new Vector3(-.025,-.048,0))
  player.group.worldToLocal(target)
  reach(player,true,target.x,target.y+.025,target.z+.134+.32*smooth(.63,.72,t),grip)
  wrist(player,true,0,0,grip)
  reach(player,false,-.2,1.13,-.48,grip)
}

// First E. Approach the rear edge of the panel, step back as it swings,
// then release and recover the starting stance before offering the pull.
export const latch=.72,opened=1.86
type Start=Pick<Walker,'x'|'z'>
export function openingStep(car:Car,p:Start,t:number){
  const [u,v]=local(0,0,-car.a,p.x-car.x,p.z-car.z)
  // Never step back into the open panel, even when starting by the mirror.
  const [ex,ez]=local(car.x,car.z,car.a,u,Math.max(.14,v))
  const recover=t>1.16
  const k=smooth(0,.64,t)*smooth(opened,1.22,t)
  const back=smooth(.64,1.09,t)
  const [x,z]=local(car.x,car.z,car.a,-widths[car.body]-.46-.905*back,.32-.47*back)
  return [lerp(recover?ex:p.x,x,k),lerp(recover?ez:p.z,z,k)]
}
export function canOpen(car:Car,p:Walker,phys:Physics){
  const [u,v]=local(0,0,-car.a,p.x-car.x,p.z-car.z)
  // Limit the two approach steps to the distance the planted legs can span.
  if(Math.hypot(u+widths[car.body]+.46,v-.32)>1.02||v>.76||v<-.61)return false
  if(!p.grounded||p.swimming||Math.abs(p.y-phys.height(p.x,p.z))>.08)return false
  for(let i=0;i<=48;i++){
    const [x,z]=openingStep(car,p,opened*i/48)
    if(phys.blocked(x,p.y+.15,z,.3,1.55)||phys.wet(x,z)||Math.abs(phys.height(x,z)-p.y)>.09)return false
  }
  return true
}

export function openPanel(player:Person,car:Car,p:Start,phys:Physics,t:number,leaf:Object3D){
  if(player.body?.controlled)return
  const [x,z]=openingStep(car,p,t)
  player.group.position.set(x,phys.height(x,z),z)
  const stance=smooth(0,.05,t)*smooth(opened,1.81,t)
  const grip=smooth(.39,latch,t)*smooth(1.39,1.19,t)
  player.bones.Hips.position.y-=.148*smooth(.02,.24,t)*smooth(1.84,1.61,t)+.056*grip
  player.bones.Spine.rotation.x-=.26*grip
  const [ex,ez]=openingStep(car,p,opened)
  const [nx,nz]=openingStep(car,p,.65),[bx,bz]=openingStep(car,p,1.16)
  for(const side of ['L','R']){
    const lead=side==='L'
    const times=lead?[0,.31,.864,1.16]:[.31,.63,.60,.864]
    const [a,b,c,d]=times
    const step=smooth(a,b,t),back=smooth(c,d,t)
    // A close start by the mirror puts the return point over 1.3 m away.
    // Land partway, pass over that fixed foot, then bring it alongside.
    const first=smooth(1.19,1.43,t),pass=smooth(1.43,1.64,t),close=smooth(1.64,opened,t)
    const release=lead?.46*first+.54*close:pass
    const swing=lead?first*(1-first)+close*(1-close):pass*(1-pass)
    const [fx,fz]=local(lerp(lerp(lerp(p.x,nx,step),bx,back),ex,release),
      lerp(lerp(lerp(p.z,nz,step),bz,back),ez,release),car.a,0,lead?-.11:.11)
    const lift=.21*(step*(1-step)+back*(1-back)+swing)
    plant(player,side,fx,phys.height(fx,fz)+lift,fz,stance)
  }
  // Front chrome pull in tools/vehicles.py. Offset the wrist outward
  // from the face so that the fingers land on the bar.
  const target=leaf.localToWorld(new Vector3(-widths[car.body]-.113-.115*smooth(1.08,1.25,t),[.944,1.089,.972,.917][car.body]-.029,.033))
  // Bias the elbow away from the moving glass and paint.
  const {ArmL:arm,ForeL:fore,HandL:hand}=player.bones
  const shoulder=arm.getWorldPosition(new Vector3())
  const line=target.clone().sub(shoulder),distance=line.length()
  line.normalize()
  const a=fore.position.length(),b=hand.position.length()
  const along=(a*a-b*b+distance*distance)/(2*distance)
  const elbow=new Vector3(-.65,-.8,-.4).transformDirection(leaf.matrixWorld)
  elbow.addScaledVector(line,-elbow.dot(line)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along)))
  elbow.add(shoulder).addScaledVector(line,along)
  aim(arm,fore,elbow,grip)
  aim(fore,hand,target,grip)
  wrist(player,false,0,leaf.parent!.rotation.y,grip)
}
