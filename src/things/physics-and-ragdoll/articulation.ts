import {Vector3 as V,Quaternion as Q,Matrix3 as M} from 'three'
import {Body,angular,dt,spinFromMomentum,turn} from './body.ts'
import {axes,clamp,delta} from './shapes.ts'
import type {JointDef} from './impulses.ts'

const rad=Math.PI/180
const cones:Record<string,[number,number]>={Spine:[35,30],Head:[45,55],Arm:[115,80],Thigh:[85,45],Hand:[55,45],Foot:[35,20]}
type Limits={elbow:number,knee:number}
export function bounded(name:string,q:Q,limits:Limits){
  return limit(name.replace(/[LR]$/,''),q,limits,new Q())
}
const twist=new Q(),identity=new Q()
function limit(kind:string,q:Q,limits:Limits,out:Q){
  const hinge=kind==='Fore'||kind==='Shin'
  // Both elbows bend toward -Z. The mirrored knees bend toward +Z.
  const axis=hinge?axes[0]:axes[1]
  const sign=kind==='Shin'?-1:1
  const component=hinge?q.x:q.y
  const signed=component*Math.sign(q.w||1)
  if(hinge){
    const max=kind==='Fore'?Math.min(limits.elbow,145*rad):Math.min(limits.knee,140*rad)
    // Past full extension the clamp gives exactly zero, including the
    // opposite sign of zero for the mirrored knee axis.
    if(sign*signed<=0&&max>=0&&Number.isFinite(q.w))return out.set(sign*0,sign*0,sign*0,1)
    const angle=2*Math.atan2(signed,Math.abs(q.w))
    return out.setFromAxisAngle(axis,sign*clamp(sign*angle,0,max))
  }
  const angle=2*Math.atan2(signed,Math.abs(q.w))
  const [s,t]=cones[kind],swing=out.copy(q).multiply(twist.setFromAxisAngle(axis,-angle))
  const size=2*Math.acos(Math.min(1,Math.abs(swing.w)))
  if(size>s*rad)swing.slerp(identity,1-s*rad/size)
  return swing.multiply(twist.setFromAxisAngle(axis,clamp(angle,-t*rad,t*rad))).normalize()
}
function sum(a:M,b:M,m:M){
  for(let i=0;i<9;i++)m.elements[i]=a.elements[i]+b.elements[i]
  return m
}
const other=new M()
function effective(b:Body,r:V,m:M){
  // m⁻¹ I - [r] I⁻¹ [r]. Retain the zero products too, so a
  // coordinate with no rotation has the same signed zero.
  const {x,y,z}=r,e=b.inverse.elements,im=b.im,t=m.elements
  const ax=0*e[0]-z*e[1]+y*e[2],ay=0*e[3]-z*e[4]+y*e[5],az=0*e[6]-z*e[7]+y*e[8]
  const bx=z*e[0]+0*e[1]-x*e[2],by=z*e[3]+0*e[4]-x*e[5],bz=z*e[6]+0*e[7]-x*e[8]
  const cx=-y*e[0]+x*e[1]+0*e[2],cy=-y*e[3]+x*e[4]+0*e[5],cz=-y*e[6]+x*e[7]+0*e[8]
  t[0]=-(ax*0+ay*z-az*y)+im;t[3]=-(-ax*z+ay*0+az*x);t[6]=-(ax*y-ay*x+az*0)
  t[1]=-(bx*0+by*z-bz*y);t[4]=-(-bx*z+by*0+bz*x)+im;t[7]=-(bx*y-by*x+bz*0)
  t[2]=-(cx*0+cy*z-cz*y);t[5]=-(-cx*z+cy*0+cz*x);t[8]=-(cx*y-cy*x+cz*0)+im
  return m
}
export function anatomicalJoint(a:Body,b:Body,name:string,anchor:V,limits:Limits){
  const la=delta(anchor,a.p).applyQuaternion(a.q.clone().invert())
  const lb=delta(anchor,b.p).applyQuaternion(b.q.clone().invert())
  const def:JointDef={id:'limb/'+b.handle.id+'/'+name,a:a.handle,b:b.handle,kind:'ball',collide:false,
    anchorA:la.toArray(),anchorB:lb.toArray()}
  const left=new V(),right=new V(),inverse=new M(),rotational=new M(),here=new Q()
  const j=new V(),k=new V(),relative=new V(),correction=new V()
  const predicted=new Q(),boundedPose=new Q(),backward=new Q(),change=new V()
  const kind=name.replace(/[LR]$/,'')
  const cone=cones[kind],cosSwing=cone?Math.cos(cone[0]*rad/2):0,tanTwist=cone?Math.tan(cone[1]*rad/2):0
  // Bound the norm of a quaternion change by half the rotation angle.
  // Inside both limits the angular row has exactly zero correction.
  const inside=(q:Q,change:number)=>!!cone&&q.w*q.w+q.y*q.y>(cosSwing+change)**2&&
    Math.abs(q.y)+change<(Math.abs(q.w)-change)*tanTwist
  let drive:Q|undefined
  const offset=(out=new V())=>out.copy(lb).applyQuaternion(b.q).add(b.p).sub(k.copy(la).applyQuaternion(a.q)).sub(a.p)
  const excess=(q:Q)=>angular(q,limit(kind,q,limits,boundedPose),1,change).applyQuaternion(a.q)
  function couple(v:V){
    const impulse=v.applyMatrix3(rotational)
    b.twist(impulse);a.twist(impulse.negate())
  }
  function prepare(){
    left.copy(la).applyQuaternion(a.q);right.copy(lb).applyQuaternion(b.q)
    sum(effective(a,left,inverse),effective(b,right,other),inverse).invert()
    sum(a.inverse,b.inverse,rotational).invert()
    here.copy(backward.copy(a.q).invert()).multiply(b.q)
    if(inside(here,0))correction.setScalar(0)
    else correction.copy(excess(here))
  }
  function reset(){
    if(!a.im||!b.im||!a.moving&&!b.moving||!drive&&a.w.equals(b.w))return
    // Damping only needs the rotational block. Prepare the anchor rows
    // once, at the pose where the first velocity sweep actually runs.
    sum(a.inverse,b.inverse,rotational).invert()
    const damping=relative.subVectors(a.w,b.w).multiplyScalar(.02)
    if(drive){
      here.copy(a.q).invert().multiply(b.q)
      damping.add(angular(here,drive,1,change).applyQuaternion(a.q).multiplyScalar(.6).clampLength(0,.35))
      drive=undefined
    }
    couple(damping)
  }
  function solve(){
    if(!a.im||!b.im||!a.moving&&!b.moving)return
    // Solve all three anchor axes as a block. The impulse acts on both
    // mass centres and the two moment arms, never just on a child.
    const {w:u,v:va,momentum:ma}=a,{w:v,v:vb,momentum:mb}=b
    const x=u.y*left.z-u.z*left.y+va.x-vb.x-(v.y*right.z-v.z*right.y)
    const y=u.z*left.x-u.x*left.z+va.y-vb.y-(v.z*right.x-v.x*right.z)
    const z=u.x*left.y-u.y*left.x+va.z-vb.z-(v.x*right.y-v.y*right.x)
    const e=inverse.elements
    const dx=e[0]*x+e[3]*y+e[6]*z,dy=e[1]*x+e[4]*y+e[7]*z,dz=e[2]*x+e[5]*y+e[8]*z
    va.x-=dx*a.im;va.y-=dy*a.im;va.z-=dz*a.im
    vb.x+=dx*b.im;vb.y+=dy*b.im;vb.z+=dz*b.im
    ma.x+=dy*left.z-dz*left.y;ma.y+=dz*left.x-dx*left.z;ma.z+=dx*left.y-dy*left.x
    mb.x+=right.y*dz-right.z*dy;mb.y+=right.z*dx-right.x*dz;mb.z+=right.x*dy-right.y*dx
    spinFromMomentum(a);spinFromMomentum(b)
    const rx=v.x-u.x,ry=v.y-u.y,rz=v.z-u.z
    if(cone&&inside(here,Math.sqrt(rx*rx+ry*ry+rz*rz)*dt*.5))return
    turn(here,relative.set(rx,ry,rz).applyQuaternion(backward),dt,predicted)
    const outward=excess(predicted).sub(correction)
    if(outward.x*rx+outward.y*ry+outward.z*rz<0&&outward.lengthSq()>1e-14)couple(outward.divideScalar(dt))
  }
  function correct(){
    if(!a.im||!b.im||!a.moving&&!b.moving)return
    const q=predicted.copy(a.q).invert().multiply(b.q)
    const v=inside(q,0)?undefined:excess(q)
    if(v&&v.lengthSq()>1e-14){
      const torque=v.applyMatrix3(rotational).multiplyScalar(.25)
      for(let i=0;i<2;i++){
        const body=i?b:a
        turn(body.q,j.copy(torque).applyMatrix3(body.inverse),body===a?-1:1,body.q)
        body.inertia();spinFromMomentum(body)
      }
    }
    const d=offset(j).multiplyScalar(.25/(a.im+b.im))
    a.p.addScaledVector(d,a.im);b.p.addScaledVector(d,-b.im)
  }
  function aligned(){
    if(drive||offset(j).lengthSq()>1e-20)return false
    const q=here.copy(a.q).invert().multiply(b.q)
    return inside(q,0)||Math.abs(q.dot(limit(kind,q,limits,boundedPose)))>1-1e-14
  }
  return {a,b,def,aligned,broken:false,impulse:0,taut:()=>undefined,solve,correct,reset,prepare,offset,
    error:()=>offset().length(),target:(q:Q)=>{drive=bounded(name,q,limits)}}
}
