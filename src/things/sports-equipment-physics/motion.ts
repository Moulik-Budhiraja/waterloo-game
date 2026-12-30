import {strokes,type Stroke,type implement} from './tools.ts'
import type {Pose} from '../physics-and-ragdoll/service.ts'
import {Matrix4,Quaternion as Q,Vector3 as V} from 'three'
import type {Body,Side} from '../character-animation/rig.ts'
import {fitContact,type Target} from '../character-animation/hands.ts'
import {smoothWeight as smooth} from '../character-animation/layers.ts'
import type {Handle,Vec} from '../physics-and-ragdoll/service.ts'
import {vec,clamp} from '../physics-and-ragdoll/shapes.ts'
import type {Profile} from './profiles.ts'

export type Motion=Stroke|'catch'|'pickup'|'drop'|'pass'|'set'|'pitch'|'spiral'|'disc'|'stone'|'toss'
export type Aim={heading:number,pitch?:number,bank?:number,velocity?:Vec,support?:Vec,speed?:number,elevation?:number,spin?:Vec}
export type Request={
  actor:string,body:Body,object:Handle,serial:string,revision:number,side:Side,motion:Motion,
  aim:()=>Aim,allowed:()=>boolean,commit:(action:'held'|'released')=>boolean,
  reaction:(impulse:Vec,angular:Vec,point:Vec)=>void,
  // Owner geometry in contact coordinates, with dominant grip first.
  implement?:ReturnType<typeof implement>,writeTool?:(pose:Pose|null)=>void,heightRatio?:number,
  patch?:()=>V, // world receiving palm
  interrupt?:(age:number)=>string|undefined
}
const up=new V(0,1,0),east=new V(1,0,0),north=new V(0,0,-1)
export function plan(p:Profile,m:Motion){
  if(Object.hasOwn(strokes,m)){
    const [kind,,hit,end]=strokes[m as Stroke]
    if(p.kind!==kind)return
    return {two:false,receive:false,long:false,release:.2,end,hit}
  }
  const valid={pitch:'baseball',spiral:'football',stone:'stone',disc:'disc',toss:'tennis'} as Record<string,string>
  const two=['basketball','volleyball','soccer'].includes(p.kind)
  if(valid[m]&&valid[m]!==p.kind||m==='set'&&!['basketball','volleyball'].includes(p.kind)||
    m==='pass'&&p.kind==='stone')return
  const receive=m==='catch'||m==='pickup',long=m==='pitch'||m==='spiral'
  const release=long?1.26:m==='stone'?.49:m==='drop'?0:.2
  return {two,receive,long,release,end:receive?.4:long?1.86:m==='stone'?1:release+.3}
}
export function aimFrame(a:Aim){
  const q=new Q().setFromAxisAngle(up,a.heading)
  const right=east.clone().applyQuaternion(q),forward=north.clone().applyQuaternion(q)
  const bank=clamp(a.bank??0,-Math.PI/2,Math.PI/2)
  return {right,forward,q,disc:q.clone().multiply(new Q().setFromAxisAngle(north,bank))}
}
export function launch(p:Profile,m:Motion,a:Aim){
  const {right,forward,disc}=aimFrame(a)
  const [speed,angle,rate]=m==='set'?(p.kind==='basketball'?[8,55,12]:[7,70,2]):
    m==='pitch'?[30,4,150]:m==='spiral'?[20,22,60]:m==='stone'?[2.5,0,1]:
    m==='toss'?[4.6,90,0]:[10,12,p.kind==='disc'?55:0]
  const pitch=m==='stone'?0:m==='toss'?Math.PI/2:clamp((a.elevation??angle*Math.PI/180)-(a.pitch??0),-4*Math.PI/9,4*Math.PI/9)
  const axis=forward.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(up,Math.sin(pitch))
  const spin=a.spin?vec(a.spin):(m==='spiral'?axis.clone():p.kind==='disc'?up.clone().applyQuaternion(disc):
    m==='stone'?up.clone():right).multiplyScalar(rate)
  const velocity=vec(m==='stone'?a.support:a.velocity).addScaledVector(axis,a.speed??speed)
  if(!(velocity.length()<=100&&spin.length()<=1500))throw Error('invalid launch')
  return {velocity:velocity.toArray(),spin:spin.toArray(),axis}
}
export function grip(r:Request,p:Profile,t:number,a:Aim){
  const {body,side,motion:m}=r,sign=side==='R'?1:-1
  const {two,long,release}=plan(p,m)!
  const {q,right,forward,disc}=aimFrame(a)
  const shoulder=body.bones['Arm'+side].getWorldPosition(new V())
  const middle=shoulder.clone().lerp(body.bones['Arm'+(side==='L'?'R':'L')].getWorldPosition(new V()),.5)
  const u=smooth(t/(release||1))
  const point=(x:number,y:number,z:number)=>middle.clone().addScaledVector(right,x*sign).addScaledVector(up,y).addScaledVector(forward,z)
  let center=point(two?0:.23,-.19,.31)
  if(m==='set')center.lerp(point(.055,.385,.29),u)
  else if(long){
    const peak=point(.61,.19,-.13)
    center.lerp(peak,smooth(t/1)).lerp(point(.29,.33,.32),smooth((t-1)/.26))
    if(m==='spiral')q.setFromUnitVectors(north,launch(p,m,a).axis)
  }else if(m==='stone'){
    center=body.root!.getWorldPosition(new V()).addScaledVector(right,.25*sign).addScaledVector(forward,.68+.14*u)
    center.y+=.0575
  }else if(m==='toss'||m==='serve'){
    center.lerp(body.root!.getWorldPosition(new V()).addScaledVector(right,-.2*sign*(r.heightRatio??1)).addScaledVector(forward,.35*(r.heightRatio??1)).addScaledVector(up,1.5*(r.heightRatio??1)),u)
  }else center.lerp(point(two?0:.22,.04,.47),u)
  const orientation=p.kind==='disc'?disc:q
  return {center,orientation}
}
export function fit(r:Request,p:Profile,t:number,a:Aim,center:V,orientation:Q,sweep:Target['sweep'],weight=1){
  const {side,body,motion:m,object}=r,{two,release,receive}=plan(p,m)!
  const hands:Side[]=[side]
  if(two&&(receive||t<=release-.05+1e-9))hands.push(side==='R'?'L':'R')
  return hands.map(s=>{
    const sign=s==='R'?1:-1
    const offset=two||p.kind==='football'?new V(sign*p.radius,0,0):p.kind==='disc'?new V(0,-.014,.132):
      p.kind==='stone'?new V(0,.1,0):p.kind==='shuttle'?new V(0,0,.06):new V(0,0,p.radius)
    // The rig hand box extends just past the palm socket. Leave the
    // fingers behind the approach plane until the final fit.
    if(m==='serve')offset.z+=.0049
    if(receive&&!two)offset.z+=.0049+.12*(1-smooth(t/.2))
    const palm=center.clone().add(offset.applyQuaternion(orientation))
    const hand=aimFrame(a).q.multiply(new Q().setFromAxisAngle(east,m==='stone'?0:two?2.45:receive||m==='serve'?0:1.57))
    if(!two&&p.kind!=='stone')hand.multiply(new Q().setFromAxisAngle(new V(0,1,0),-sign*Math.PI/2))
    const frame=new Matrix4().makeRotationFromQuaternion(hand).setPosition(palm)
    const result=fitContact(body,{side:s,socket:p.kind==='stone'?'grip':'palm',level:String(r.revision),
      object:object.id,part:p.kind,revision:r.revision,frame,sweep},weight)
    return {side:s,status:result.status,error:result.position,angle:result.angle,palm:palm.toArray()}
  })
}
