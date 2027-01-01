import {Vector3 as V,Matrix4 as M} from 'three'
import {reach} from '../character-animation/feet.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Body as Binding,Pose} from '../character-animation/rig.ts'
import {localPose,point,rotationOf,worldPose,roll,pitch,yaw,type Skeleton,type Anatomy} from './anatomy.ts'
import {clamp,delta,vec} from './shapes.ts'
import type {PhysicsService,Support,Handle} from './service.ts'

export function ease(t:number){const u=clamp(t,0,1);return u*u*(3-2*u)}
const standing=1.74,low=.58,r=.29
const filter={sensors:false,actors:false}
// A parcel or a cone slides aside for the limbs. Nobody stands up inside one,
// since one wedged against a wall would hold them there.
const light=15
const firm=(s:PhysicsService)=>({...filter,test:(h:Handle)=>{
  const b=s.motion(h)
  return !(b&&(b.mode==='awake'||b.mode==='sleeping')&&b.mass<light)
}})
export type Floor={p:V,support:Handle,velocity:V,normal:V}
export type Site=Floor&{heading:number,feet:[number,number],palms?:[number,number]}
export function ground(service:PhysicsService,p:V,above=.32,below=.35):Floor|undefined{
  const hit=service.ray([p.x,p.y+above,p.z],[p.x,p.y-below,p.z],filter)[0]
  if(!hit||hit.normal[1]<.65)return
  const moving=service.read(hit.body)
  const velocity=vec(moving?.velocity)
  if(moving)velocity.add(vec(moving.spin).cross(delta(vec(hit.point),vec(moving.position))))
  return {p:vec(hit.point),normal:vec(hit.normal),support:hit.body,velocity}
}
export function clear(service:PhysicsService,from:V,to:V,height=standing,only:typeof filter=firm(service)){
  // The small sole clearance accommodates the contact solver's resting slop.
  const pose=(p:V)=>({position:[p.x,p.y+height/2+.012,p.z] as [number,number,number]})
  return !service.sweep({kind:'capsule',radius:r,halfLength:Math.max(0,height/2-r)},pose(from),pose(to),only)
    .some(h=>h.normal[1]<.65||h.point[1]>Math.max(from.y,to.y)+.115)
}
export function findSite(s:PhysicsService,ctx:Context,origin:V,heading:number,search=true,approve?:(site:Site)=>boolean){
  for(let i=0;i<(search?129:1);i++){
    const radius=Math.ceil(i/16)*.25,angle=heading-(i-1)*Math.PI/8
    const goal=origin.clone().add(new V(-Math.sin(angle)*radius,0,-Math.cos(angle)*radius))
    const floor=ground(s,goal)
    if(!floor)continue
    const {p}=floor
    if(ctx.physics.blocked(p.x,p.y+.06,p.z,r,standing-.06)||ctx.physics.roof(p.x,p.z,p.y)<p.y+standing||
      !clear(s,p,p,standing,filter)||radius&&!clear(s,origin,p,low))continue
    let previous=origin,valid=true
    for(let k=1;k<radius/.125;k++){
      const step=ground(s,origin.clone().lerp(p,k*.125/radius))
      if(!step||Math.abs(previous.y-step.p.y)>.31){valid=false;break}
      previous=step.p
    }
    if(!valid)continue
    const feet:[number,number]=[0,0]
    for(const i of [0,1]){
      const under=(z:number)=>ground(s,new V(i?.109:-.109,0,z).applyQuaternion(yaw(heading)).add(p),.17,.17)
      const toe=under(-.192),heel=under(.082)
      if(!toe||!heel||Math.abs(toe.p.y-heel.p.y)>.09){valid=false;break}
      feet[i]=Math.max(toe.p.y,heel.p.y)-p.y
    }
    const site={...floor,feet,heading}
    if(valid&&(!approve||approve(site)))return site
  }
}
// The arms and crown can extend well past the eventual capsule. Check
// the route between marked poses, on the same floor as the feet.
export function riseClear(s:PhysicsService,site:Site,track:ReturnType<typeof riseTrack>,rig:Anatomy,expand=false){
  // The brace lands well ahead of the shoes. Probe each palm at its own
  // socket before checking the motion, since a step can split either pair.
  const plant=track(site,expand?.18:.4,expand)
  const offset=(side:string)=>{
    const [bone,x,y,z]=rig.h.description.sockets['palm'+side]
    const at=new V(x,y,z).applyMatrix4(plant[bone])
    const floor=ground(s,new V(at.x,site.p.y,at.z),.17,.17)
    const height=floor?floor.p.y-site.p.y:0
    return Math.abs(height)<1e-8?0:height
  }
  site.palms=[offset('L'),offset('R')]
  let previous=track(site,0,expand)
  const centre=(pose:Pose,name:string)=>{
    const origin=point(pose[name])
    return name==='Head'?origin.add(rig.offsets.Head.clone().applyQuaternion(rotationOf(pose.Head))):origin
  }
  for(const t of expand?[.08,.18,.25,.37,.48,.55]:[.1,.2,.26,.4,.55,.75,.95]){
    const next=track(site,t,expand)
    for(const [name,radius] of [['Head',rig.parts.Head.lobes[0].radius],['Chest',.14],['Hips',.1],
      ['HandL',.032],['HandR',.032],['ForeL',.04],['ForeR',.04],['ShinL',.052],['ShinR',.052],
      ['FootL',.046],['FootR',.046]] as const){
      const from=centre(previous,name),to=centre(next,name)
      from.y=Math.max(from.y,site.p.y+radius+.008)
      to.y=Math.max(to.y,site.p.y+radius+.008)
      if(s.sweep({kind:'sphere',radius},{position:from.toArray()},{position:to.toArray()},firm(s))
        .some(h=>h.normal[1]<.65||h.point[1]>site.p.y+.115))return false
    }
    previous=next
  }
  return true
}
export function approach(rig:Anatomy,s:PhysicsService,support:Support,prior:number){
  const normal=vec(support.normal),hips=rig.root('Hips')
  const side=new V(0,0,-1).applyQuaternion(rig.parts.Spine.q).dot(normal)>=0?'up':'down'
  // The line from head to hips points toward the trailing feet.
  const feet=hips.clone().sub(rig.root('Head')).projectOnPlane(normal)
  const heading=feet.length()<.05?prior:Math.atan2(feet.x,feet.z)
  const reach=(sign:number)=>{
    const p=new V(sign*.65,0,0).applyQuaternion(yaw(heading)).add(hips)
    return s.sweep({kind:'sphere',radius:.14},{position:hips.toArray()},{position:p.toArray()},filter)
      .find(hit=>hit.normal[1]<.65)?.fraction??1
  }
  const direction=side==='up'&&reach(1)>reach(-1)?1:-1
  const p=hips.addScaledVector(normal,delta(vec(support.point),hips).dot(normal))
  return {side,heading,direction,p} as const
}
function blend(a:Skeleton,b:Skeleton,t:number){
  const u=ease(t),result:Skeleton={}
  for(const [name,x] of Object.entries(a)){
    const y=b[name]
    result[name]={p:x.p.clone().lerp(y.p,u),q:x.q.clone().slerp(y.q,u),s:x.s.clone().lerp(y.s,u)}
  }
  return result
}
function neutral(h:Binding,actor:Skeleton['Actor'],site:Site){
  const rest:Pose={Actor:new M()}
  for(const [n,m] of Object.entries(h.description.rest))rest[n]=new M().fromArray(m)
  const local=localPose(h,rest)
  local.Actor={p:site.p.clone(),q:yaw(site.heading),s:actor.s.clone()}
  return local
}
// In the crouch the shoe pivots about the toe. Solve translation from
// that fixed patch on every sample, including while the heel comes down.
function squat(h:Binding,start:Skeleton,site:Site,u:number){
  const l=neutral(h,start.Actor,site),bend=1-u,d=Math.PI/180
  const tilt=-72*bend*d
  l.Hips.q=pitch(tilt)
  l.Spine.q=pitch(-35*d*bend)
  l.Head.q=pitch(43*d*bend)
  const sy=l.Actor.s.y,lower=Math.min(...site.feet)/sy
  let y=0,z=0
  for(const side of ['L','R']){
    const sign=side==='L'?-1:1,foot=site.feet[side==='L'?0:1]/sy
    const thigh=(8*bend+3*u)*d,knee=(80*bend+8*u)*d
    const shin=thigh-knee,shoe=-37*d*bend
    const a=l['Shin'+side].p,b=l['Foot'+side].p
    const ankle=a.clone().applyQuaternion(pitch(thigh)).add(b.clone().applyQuaternion(pitch(shin)))
    const toe=new V(0,-.094,-.2).applyQuaternion(pitch(shoe)).add(ankle)
      .add(l['Thigh'+side].p.clone().applyQuaternion(l.Hips.q))
    // Give the lower shoe the full reach. Fold the other knee enough
    // to keep its sole on the higher tread without moving either toe.
    let upper=thigh,leg=shin
    if(foot>lower){
      ankle.y+=foot-lower
      const length=(p:V)=>Math.hypot(p.y,p.z),angle=(p:V)=>Math.atan2(-p.z,-p.y)
      const x=length(a),z=length(b),r=length(ankle)
      const bend=Math.acos(clamp((r*r-x*x-z*z)/(2*x*z),-1,1))
      const aim=angle(ankle)+Math.atan2(z*Math.sin(bend),x+z*Math.cos(bend))
      upper=aim-angle(a);leg=aim-bend-angle(b)
    }
    l['Thigh'+side].q=pitch(upper-tilt)
    l['Shin'+side].q=pitch(leg-upper)
    l['Foot'+side].q=pitch(shoe-leg)
    y+=.5*(lower-toe.y)
    z+=.5*(-.192-toe.z)
    l['Arm'+side].q=pitch(1.55*bend-.1*u).multiply(roll(sign*(.19*bend+.024)))
    l['Fore'+side].q=pitch(.36*bend+.145)
    l['Hand'+side].q=pitch(.4*bend)
  }
  l.Hips.p.set(0,y,z)
  return l
}
// Fit the brace in chest space using animation's measured two-link reach.
// The contact writer cannot run a competing gait or grip on a physical rig.
function palms(h:Binding,l:Skeleton,site:Site,weight:number){
  const local=worldPose(h,{...l,Actor:{p:new V(),q:yaw(0),s:new V(1,1,1)}})
  const inverse=local.Chest.clone().invert(),parent=l.Spine.q.clone().invert().multiply(l.Hips.q.clone().invert())
  for(const side of ['L','R']){
    const sign=side==='L'?-1:1,arm=l['Arm'+side],fore=l['Fore'+side],hand=l['Hand'+side]
    const height=(site.palms?.[side==='L'?0:1]??0)/l.Actor.s.y
    const target=new V(sign*.245,.032+height,-.92).applyMatrix4(inverse).sub(arm.p)
    const a=fore.p.length(),b=hand.p.length()
    const distance=target.length(),{distance:d}=reach(a,b,distance,h.description.limits.elbow)
    if(height<0&&distance>d){
      // A lower step can put the wrist just beyond reach. Draw it toward
      // the shoulder along that step instead of lifting it off the floor.
      const up=new V(0,1,0).applyQuaternion(parent).normalize(),vertical=target.dot(up)
      target.projectOnPlane(up).setLength(Math.sqrt(Math.max(0,d*d-vertical*vertical))).addScaledVector(up,vertical)
    }
    const axis=target.normalize(),pole=new V(.38*sign,0,1).applyQuaternion(parent).projectOnPlane(axis).normalize()
    const x=(a*a+d*d-b*b)/(2*d)
    const elbow=axis.clone().multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-x*x)))
    const upper=yaw(0).setFromUnitVectors(fore.p.clone().normalize(),elbow.clone().normalize())
    const lower=yaw(0).setFromUnitVectors(hand.p.clone().normalize(),axis.multiplyScalar(d).sub(elbow).normalize())
    const wrist=parent.clone().multiply(pitch(Math.PI/2)).multiply(yaw(sign*Math.PI/2))
    arm.q.slerp(upper,weight)
    fore.q.slerp(upper.clone().invert().multiply(lower),weight)
    hand.q.slerp(lower.invert().multiply(wrist),weight)
  }
}
export function prone(h:Binding,start:Skeleton,site:Site,up=false){
  const l=neutral(h,start.Actor,site)
  l.Hips.p.y=up?.35:.18
  l.Hips.q=pitch(up?Math.PI/2:-Math.PI/2)
  for(const side of ['L','R']){
    const sign=side==='L'?-1:1
    l['Arm'+side].q=roll(.18*sign)
    l['Fore'+side].q=pitch(.12)
    l['Foot'+side].q=pitch(-.45)
  }
  return l
}
// Move the coordinate origin out from below the ground. Preserve the
// pelvis world transform so a turn never swings the whole actor around it.
function rebase(h:Binding,pose:Pose,site:Site){
  const l=localPose(h,pose)
  l.Actor.p.copy(point(pose.Hips));l.Actor.p.y=site.p.y
  l.Actor.q=yaw(site.heading)
  const {p,q,s}=l.Root
  const parent=new M().compose(l.Actor.p,l.Actor.q,l.Actor.s).multiply(new M().compose(p,q,s))
  parent.invert().multiply(pose.Hips).decompose(l.Hips.p,l.Hips.q,l.Hips.s)
  l.Hips.q.normalize()
  return l
}
function aboveFloor(world:Pose,site:Site){
  // Keep toes, knuckles and crown on the clear side during the roll.
  let bottom=Infinity
  for(const [n,y,z] of [['Head',.30,0],['HandL',-.18,0],['HandR',-.18,0],
    ['FootL',-.094,-.2],['FootR',-.094,-.2],['FootL',-.094,.074],['FootR',-.094,.074]] as const)
    bottom=Math.min(bottom,new V(0,y,z).applyMatrix4(world[n]).y-
      (n==='Head'?0:(n.startsWith('Hand')?site.palms:site.feet)?.[n.endsWith('L')?0:1]??0))
  if(bottom<site.p.y)for(const m of Object.values(world))m.elements[13]+=site.p.y-bottom
  return world
}
export function lowTrack(h:Binding,pose:Pose,site:Site){
  const start=rebase(h,pose,site)
  return (elapsed:number,speed:number)=>{
    const target=prone(h,start,site)
    target.Hips.p.y=.235
    target.Spine.q=pitch(.05);target.Head.q=pitch(.39)
    for(const side of ['L','R']){
      const sign=side==='L'?-1:1
      const swing=sign*Math.sin(elapsed*9)*Math.min(1,speed/5.8)
      target['Thigh'+side].q=pitch(.31+.08*swing)
      target['Shin'+side].q=pitch(-.65-.16*swing)
      target['Arm'+side].q=pitch(.31-.13*swing).multiply(roll(.72*sign))
      target['Fore'+side].q=pitch(2.26+.22*swing)
      target['Hand'+side].q=pitch(.48)
    }
    const l=elapsed<.4?blend(start,target,elapsed/.4):target
    l.Actor.p.copy(site.p)
    return aboveFloor(worldPose(h,l),site)
  }
}
export function riseTrack(h:Binding,pose:Pose,side:'up'|'down',direction:number){
  return (site:Site,time:number,expanding=false)=>{
    const start=rebase(h,pose,site)
    const u=expanding?ease((time-.18)/.37):ease((time-.4)/.55)
    const stand=squat(h,start,site,u)
    if(expanding){
      // Gather the legs before extending. Direct interpolation from
      // prone drives a straight shin through the support at mid-rise.
      if(time<.31)palms(h,stand,site,1-ease((time-.18)/.13))
      const l=time<.18?blend(start,stand,time/.18):stand
      l.Actor.p.copy(site.p)
      const world=worldPose(h,l)
      return time<.18?aboveFloor(world,site):world
    }
    if(time>=.4){
      if(time<.57)palms(h,stand,site,1-ease((time-.4)/.17))
      return worldPose(h,stand)
    }
    const brace=neutral(h,start.Actor,site)
    brace.Hips.p.y=.46;brace.Hips.q=pitch(-.92)
    brace.Spine.q=pitch(-.56);brace.Head.q=pitch(.58)
    for(const s of ['L','R']){
      const sign=s==='L'?-1:1
      brace['Thigh'+s].q=pitch(1.36).multiply(roll(sign*.18))
      brace['Shin'+s].q=pitch(-2.19)
      brace['Foot'+s].q=pitch(.59)
      brace['Arm'+s].q=pitch(.66).multiply(roll(sign*.22))
      brace['Fore'+s].q=pitch(1.27)
      brace['Hand'+s].q=pitch(.91)
    }
    const plant=.26
    let l:Skeleton
    if(time>=plant)l=blend(brace,stand,(time-plant)/(.4-plant))
    else if(side==='down')l=blend(start,brace,time/plant)
    else{
      const turn=blend(start,brace,.52)
      turn.Hips.q=pitch(-Math.PI/2).multiply(yaw(direction*Math.PI/2))
      turn.Hips.p.y=.34
      turn.Actor.p.add(new V(direction*.12,0,0).applyQuaternion(turn.Actor.q))
      l=time<.1?blend(start,turn,time/.1):blend(turn,brace,(time-.1)/.1)
    }
    if(time>.18)palms(h,l,site,ease((time-.18)/.15))
    const world=worldPose(h,l)
    return aboveFloor(world,site)
  }
}
