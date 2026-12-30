import {pads} from './pads.ts'
import {Bone,Quaternion,Vector3 as V} from 'three'
import type {Person} from '../../people.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {reach} from '../character-animation/feet.ts'
import type {Support} from './index.ts'
import type {tracks} from './tracks.ts'

export function chain(a:Bone,b:Bone,end:Bone,target:V,pole:V){
  const axis=a.parent!.worldToLocal(target).sub(a.position)
  const u=b.position.length(),v=end.position.length(),d=reach(u,v,axis.length()).distance
  axis.normalize()
  const along=(u*u+d*d-v*v)/(2*d)
  const joint=axis.clone().multiplyScalar(along).addScaledVector(pole.projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,u*u-along*along)))
  a.quaternion.setFromUnitVectors(b.position.clone().normalize(),joint.clone().normalize())
  b.quaternion.setFromUnitVectors(end.position.clone().normalize(),axis.multiplyScalar(d).sub(joint).normalize().applyQuaternion(a.quaternion.clone().invert()))
}
const ease=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)}
export function channel(keys:number[][],ms:number){
  const i=ms<=120?0:ms<=250?1:2,a=keys[i],c=keys[i+1]
  const u=ease((ms-a[0])/(c[0]-a[0]))
  return {travel:a[1]+(c[1]-a[1])*u,pitch:a[2]+(c[2]-a[2])*u}
}
export function fit(actor:Person,track:typeof tracks[number],s:Pick<Support,'height'|'floor'|'rung'|'normal'|'depth'>,ms:number,time:number,busy=0){
  const {number:n,variant:v,keys}=track
  const b=actor.bones,root=actor.group,scale=root.scale.y
  const {travel:w,pitch}=channel(keys,ms),settle=ease((ms-250)/200)
  const y=(s.height-root.position.y)/scale
  const worldNormal=s.normal?.clone().normalize()??new V(0,1,0)
  const lateral=worldNormal.clone().applyQuaternion(root.getWorldQuaternion(new Quaternion()).invert()).x
  const tilt=-Math.asin(Math.max(-1,Math.min(1,lateral)))
  b.Hips.position.set(-.098*Math.sin(tilt*w),.934+(.098*Math.cos(tilt*w)+y-.934)*w,-.03*w)
  b.Hips.rotation.set(0,0,tilt*w)
  b.Spine.rotation.x=-pitch*Math.PI/180
  b.Chest.rotation.x=.008*Math.sin(time*.00265)
  const point=(x:number,h:number,z:number)=>root.localToWorld(new V(x,h,z))
  const shoes:number[]=[],feet:number[][]=[],knees:number[][]=[]
  for(const [side,sign] of [['L',-1],['R',1]] as const){
    const thigh=b['Thigh'+side],shin=b['Shin'+side],foot=b['Foot'+side]
    const cross=n===1&&v&&sign<0?settle:0
    const turn=n===10?ease((ms-(sign<0?250:350))/100):1
    const swing=Math.sin(Math.PI*turn)
    const hang=n===6||n===18||n===3&&s.rung===undefined
    const x=sign*.116+.25*cross+(n===4&&v?.115*settle:0)+.25*(1-turn)*w
    const z=-.45*w+.12*cross+.12*(1-turn)*w
    const goal=point(x,0,z)
    const ground=s.floor(goal.x,goal.z)
    // Probe both ends of the sole independently on crowned paving.
    const heel=point(x,0,z+.074),toe=point(x,0,z-.204)
    const slope=hang||s.rung!==undefined?0:Math.atan2(s.floor(toe.x,toe.z)-s.floor(heel.x,heel.z),.278*scale)
    const target=n===3&&s.rung!==undefined?s.rung:hang?s.height-.41*scale:ground
    const lift=[3,6,18].includes(n)?.06*Math.sin(Math.PI*settle):0
    goal.y=root.position.y+(target-root.position.y)*(hang||n===3?settle:w)+(.094+.56*cross+.15*swing+lift)*scale
    chain(thigh,shin,foot,goal,new V(sign*(.035+cross),.25,-1))
    foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(root.getWorldQuaternion(new Quaternion())))
    foot.rotation.x+=slope*w
    foot.rotation.z+=cross*1.15
    const sole=foot.localToWorld(new V(sign*.004,-.094,0))
    feet.push(sole.toArray());knees.push(shin.getWorldPosition(new V()).toArray())
    shoes.push(sole.y-(n===3&&s.rung!==undefined?s.rung:s.floor(sole.x,sole.z)))
    if(busy&(sign<0?1:2))continue
    const arm=b['Arm'+side],fore=b['Fore'+side],hand=b['Hand'+side]
    const brace=n===18&&(!v||sign<0)||n===6||v&&(n===5||sign<0&&(n===3||n===7))
    const elbow=n===2&&v
    const wrist=point(sign*(brace?.25:elbow?.08:.145),y+(brace?.035:elbow?.26:.226),brace?n===6&&v?.13:-.03:elbow?-.545:-.34)
    const qa=arm.quaternion.clone(),qb=fore.quaternion.clone()
    chain(arm,fore,hand,wrist,new V(sign*.24,-1,elbow?-.65:.1))
    arm.quaternion.slerp(qa,1-w);fore.quaternion.slerp(qb,1-w)
    if(brace){
      const palm=fore.getWorldQuaternion(new Quaternion()).invert().multiply(root.getWorldQuaternion(new Quaternion()))
      palm.multiply(new Quaternion().setFromAxisAngle(new V(0,0,1),sign*Math.PI/2))
      palm.multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),Math.PI/2))
      hand.quaternion.slerp(palm,w)
    }
  }
  const pose=sampleBody(actor.body!,time/1000)
  const seat=new V(0,-.098,.03).applyMatrix4(pose.Hips)
  const normal=worldNormal
  const gaps=[seat.y-s.height,...['L','R'].map(side=>{
    const pad=new V(0,0,.084).applyMatrix4(pose['Thigh'+side])
    return pad.sub(seat).dot(normal)+seat.y-s.height
  })]
  const skin=pads(actor,seat,normal,ease((w-.72)/.28),s.depth??.30)
  const bearings=skin.map(value=>value===null?Infinity:value+gaps[0])
  return {skin,seat:seat.toArray(),gaps:skin.length?bearings:gaps,shoes,feet,knees,pitch,ms}
}
