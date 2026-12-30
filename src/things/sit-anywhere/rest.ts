import {Quaternion,Vector3 as V,type Object3D} from 'three'
import type {Person} from '../../people.ts'
import {smooth} from '../furniture-interactions/motion.ts'
import {reach} from '../character-animation/feet.ts'

export const cycles={
  backed:['neutral','slouch','crossed','elbows'],
  backless:['elbows','neutral','crossed','neutral'],
  stool:['neutral','elbows','neutral','elbows'],
  desk:['neutral','elbows','neutral','slouch'],
  flip:['neutral','slouch','neutral','crossed'],
  low:['elbows','neutral','crossed','elbows'],
  ground:['lean-back','crossed','elbows','neutral']
} as const
export type Profile=keyof typeof cycles
export type Rest=typeof cycles[Profile][number]
export const lateral=(right:number,forward:number,jump:boolean)=>!jump&&Math.abs(right)>.22&&Math.abs(forward)<.72*Math.abs(right)
export function restClock(profile:Profile,visit:number){
  let time=0,blend=0,name:Rest='neutral',last:Rest='neutral',duration=.45
  function tick(dt:number,busy:boolean,clear:(pose:Rest)=>boolean){
    if(!busy)time+=dt
    let next:Rest='neutral'
    if(!busy)for(let j=0;j<4;j++){
      const candidate=cycles[profile][(visit+Math.floor((time+1e-9)/12)+j)%4]
      if(clear(candidate)){next=candidate;break}
    }
    if(next!==name){
      duration=busy?.2:!clear(name)?.1:.45
      last=name;name=next;blend=0
    }else blend+=dt
    return name
  }
  return {tick,get name(){return name},mirror:visit%2===1,
    settle:(fraction:number)=>{blend=duration*Math.min(1,fraction)},
    amount:(pose:Rest)=>Number(last===pose)*(1-smooth(blend,duration))+Number(name===pose)*smooth(blend,duration)}
}

// Two-link solve in the parent frame. The root may have nonuniform character scale.
function limb(a:Object3D,b:Object3D,end:Object3D,goal:V,pole:V){
  const parent=a.parent!,axis=parent.worldToLocal(goal).sub(a.position)
  const u=b.position.length(),v=end.position.length(),{distance:d}=reach(u,v,axis.length())
  axis.normalize()
  const x=(u*u+d*d-v*v)/(2*d)
  const elbow=axis.clone().multiplyScalar(x).addScaledVector(pole.projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,u*u-x*x)))
  a.quaternion.setFromUnitVectors(b.position.clone().normalize(),elbow.clone().normalize())
  b.quaternion.setFromUnitVectors(end.position.clone().normalize(),axis.multiplyScalar(d).sub(elbow).normalize().applyQuaternion(a.quaternion.clone().invert()))
}
export function restPose(actor:Person,clock:ReturnType<typeof restClock>,profile:Profile,floor:number,busy:boolean,anchor:()=>boolean,surface?:(x:number,z:number)=>number){
  const b=actor.bones,k=clock.amount,c=k('crossed'),e=k('elbows'),l=k('lean-back'),s=k('slouch')
  const rad=Math.PI/180
  b.Hips.rotation.x=10*s*rad
  b.Spine.rotation.x=-(4+20*e-22*l-2*c+20*s)*rad
  b.Chest.rotation.x+=.042
  if(!anchor())return
  const ground=profile==='ground'
  const world=(x:number,y:number,z:number)=>actor.group.localToWorld(new V(x,y,z).divide(actor.group.scale))
  for(const side of ['L','R']){
    const sign=side==='L'?-1:1
    const thigh=b['Thigh'+side],shin=b['Shin'+side],foot=b['Foot'+side]
    const cross=(ground||clock.mirror===(side==='L'))?c:0
    const h=floor-actor.group.position.y
    const target=world(sign*(.12-.235*cross),h+.094*actor.group.scale.y+cross*(ground?.045:.56),-.49+.14*cross)
    if(surface){
      const heel=world(sign*.124,0,-.416)
      target.y+=surface(heel.x,heel.z)-floor
    }
    limb(thigh,shin,foot,target,new V(sign*(.05+cross),.25,-1))
    foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(actor.group.getWorldQuaternion(new Quaternion())))
    foot.rotation.z-=sign*cross*1.15
    if(busy)continue
    const arm=b['Arm'+side],fore=b['Fore'+side],hand=b['Hand'+side]
    const goal=world(sign*(.125-.07*e+.125*l),.69-.217*l-.065*e,-.34-.19*e+.483*l)
    if(surface&&l){
      const palm=world(sign*.22,0,.2)
      goal.y+=l*(surface(palm.x,palm.z)-floor)
    }
    limb(arm,fore,hand,goal,
      new V(sign*.28,-1,.1-.6*e))
    if(l)hand.quaternion.slerp(fore.getWorldQuaternion(new Quaternion()).invert().multiply(actor.group.getWorldQuaternion(new Quaternion())).multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),-Math.PI/2)),l)
  }
}
