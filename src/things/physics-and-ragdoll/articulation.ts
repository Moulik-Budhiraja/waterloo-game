import {Vector3 as V,Quaternion as Q,Matrix3 as M} from 'three'
import {Body,angular,dt,turn} from './body.ts'
import {axes,clamp,delta} from './shapes.ts'
import type {JointDef} from './impulses.ts'

const rad=Math.PI/180
const cones:Record<string,[number,number]>={Spine:[35,30],Head:[45,55],Arm:[115,80],Thigh:[85,45],Hand:[55,45],Foot:[35,20]}
type Limits={elbow:number,knee:number}
export function bounded(name:string,q:Q,limits:Limits){
  const kind=name.replace(/[LR]$/,''),hinge=kind==='Fore'||kind==='Shin'
  // Both elbows bend toward -Z. The mirrored knees bend toward +Z.
  const axis=hinge?axes[0]:axes[1]
  const sign=kind==='Shin'?-1:1
  const component=hinge?q.x:q.y
  const angle=2*Math.atan2(component*Math.sign(q.w||1),Math.abs(q.w))
  if(hinge){
    const max=kind==='Fore'?Math.min(limits.elbow,145*rad):Math.min(limits.knee,140*rad)
    return new Q().setFromAxisAngle(axis,sign*clamp(sign*angle,0,max))
  }
  const [s,t]=cones[kind],swing=q.clone().multiply(new Q().setFromAxisAngle(axis,-angle))
  const size=2*Math.acos(Math.min(1,Math.abs(swing.w)))
  if(size>s*rad)swing.slerp(new Q(),1-s*rad/size)
  return swing.multiply(new Q().setFromAxisAngle(axis,clamp(angle,-t*rad,t*rad))).normalize()
}
function sum(a:M,b:M){
  const m=a.clone()
  for(let i=0;i<9;i++)m.elements[i]+=b.elements[i]
  return m
}
function skew(v:V){return new M().set(0,-v.z,v.y,v.z,0,-v.x,-v.y,v.x,0)}
function effective(b:Body,r:V){
  const m=skew(r).multiply(b.inverse).multiply(skew(r)).multiplyScalar(-1)
  for(const i of [0,4,8])m.elements[i]+=b.im
  return m
}
export function anatomicalJoint(a:Body,b:Body,name:string,anchor:V,limits:Limits){
  const la=delta(anchor,a.p).applyQuaternion(a.q.clone().invert())
  const lb=delta(anchor,b.p).applyQuaternion(b.q.clone().invert())
  const def:JointDef={id:'limb/'+b.handle.id+'/'+name,a:a.handle,b:b.handle,kind:'ball',collide:false,
    anchorA:la.toArray(),anchorB:lb.toArray()}
  const left=new V(),right=new V(),inverse=new M(),rotational=new M(),here=new Q()
  const j=new V(),k=new V(),relative=new V(),correction=new V()
  const kind=name.replace(/[LR]$/,'')
  const cone=cones[kind],cosSwing=cone?Math.cos(cone[0]*rad/2):0,tanTwist=cone?Math.tan(cone[1]*rad/2):0
  // Bound the norm of a quaternion change by half the rotation angle.
  // Inside both limits the angular row has exactly zero correction.
  const inside=(q:Q,change:number)=>!!cone&&q.w*q.w+q.y*q.y>(cosSwing+change)**2&&
    Math.abs(q.y)+change<(Math.abs(q.w)-change)*tanTwist
  let drive:Q|undefined
  const offset=()=>lb.clone().applyQuaternion(b.q).add(b.p).sub(la.clone().applyQuaternion(a.q)).sub(a.p)
  function couple(v:V){
    const impulse=v.applyMatrix3(rotational)
    b.twist(impulse);a.twist(impulse.negate())
  }
  function prepare(){
    left.copy(la).applyQuaternion(a.q);right.copy(lb).applyQuaternion(b.q)
    inverse.copy(sum(effective(a,left),effective(b,right))).invert()
    rotational.copy(sum(a.inverse,b.inverse)).invert()
    here.copy(a.q).invert().multiply(b.q)
    if(inside(here,0))correction.setScalar(0)
    else correction.copy(angular(here,bounded(name,here,limits),1)).applyQuaternion(a.q)
  }
  function reset(){
    if(!a.im||!b.im||!a.moving&&!b.moving||!drive&&a.w.equals(b.w))return
    prepare()
    const damping=delta(a.w,b.w).multiplyScalar(.02)
    if(drive){
      damping.add(angular(here,drive,1).applyQuaternion(a.q).multiplyScalar(.6).clampLength(0,.35))
      drive=undefined
    }
    couple(damping)
  }
  function solve(){
    if(!a.im||!b.im||!a.moving&&!b.moving)return
    // Solve all three anchor axes as a block. The impulse acts on both
    // mass centres and the two moment arms, never just on a child.
    j.crossVectors(a.w,left).add(a.v).sub(b.v).sub(k.crossVectors(b.w,right)).applyMatrix3(inverse)
    a.v.addScaledVector(j,-a.im);b.v.addScaledVector(j,b.im)
    a.twist(k.crossVectors(j,left));b.twist(k.crossVectors(right,j))
    relative.subVectors(b.w,a.w)
    if(inside(here,relative.length()*dt*.5))return
    const predicted=turn(here,relative.applyQuaternion(a.q.clone().invert()),dt)
    const outward=angular(predicted,bounded(name,predicted,limits),1).applyQuaternion(a.q).sub(correction)
    if(outward.dot(delta(b.w,a.w))<0&&outward.lengthSq()>1e-14)couple(outward.divideScalar(dt))
  }
  function correct(){
    if(!a.im||!b.im||!a.moving&&!b.moving)return
    const q=a.q.clone().invert().multiply(b.q)
    const v=inside(q,0)?undefined:angular(q,bounded(name,q,limits),1).applyQuaternion(a.q)
    if(v&&v.lengthSq()>1e-14){
      const torque=v.applyMatrix3(rotational).multiplyScalar(.25)
      for(const body of [a,b]){
        body.q.copy(turn(body.q,torque.clone().applyMatrix3(body.inverse),body===a?-1:1))
        body.inertia();body.w.copy(body.momentum).applyMatrix3(body.inverse)
      }
    }
    const d=offset().multiplyScalar(.25/(a.im+b.im))
    a.p.addScaledVector(d,a.im);b.p.addScaledVector(d,-b.im)
  }
  function aligned(){
    if(drive||offset().lengthSq()>1e-20)return false
    const q=here.copy(a.q).invert().multiply(b.q)
    return inside(q,0)||Math.abs(q.dot(bounded(name,q,limits)))>1-1e-14
  }
  return {a,b,def,aligned,broken:false,impulse:0,taut:()=>undefined,solve,correct,reset,prepare,offset,
    error:()=>offset().length(),target:(q:Q)=>{drive=bounded(name,q,limits)}}
}
