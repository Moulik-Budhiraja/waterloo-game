import {Quaternion,Vector3,type Bone} from 'three'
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

export function extract(driver:Person,player:Person,car:Car,p:Walker,phys:Physics,t:number,end:number,handleZ:number){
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
  const handle=.65*smooth(-.36,-.13,t)*smooth(.19,0,t)
  player.bones.Spine.rotation.x-=.35*handle
  for(const right of [true,false])reach(player,right,right?.23:-.22,1.18,handleZ,handle)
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
