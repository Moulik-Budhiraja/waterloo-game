// QA station only. Live owners supply both swept frames themselves.
import {Matrix4,Quaternion as Q,Vector3 as V} from 'three'
import {smoothWeight} from '../character-animation/layers.ts'
import {sides,type Body} from '../character-animation/rig.ts'
import type {Target} from '../character-animation/hands.ts'
import type {Family} from './index.ts'
export function station(body:Body,r:Family['motion']['recipe'],pole:number,scale=1,heading=2.45){
  const shoulder=(s:string)=>body.bones['Arm'+s].getWorldPosition(new V())
  const origin=shoulder('R').lerp(shoulder('L'),.5)
  const yaw=new Q().setFromAxisAngle(new V(0,1,0),heading)
  const orientation=yaw.clone().multiply(new Q().setFromAxisAngle(new V(1,0,0),r.handX))
  function targets(t:number):Target[]{
    const f=smoothWeight(1-Math.abs((t%.4)-.2)/.2)
    return sides.map(side=>{
      const sign=side==='R'?1:-1
      const wrist=new V().fromArray(r.targets[0]).lerp(new V().fromArray(r.targets[1]),sign===1?f:1-f)
      wrist.x*=sign;wrist.z*=-1
      wrist.multiplyScalar(scale).applyQuaternion(yaw).add(origin)
      const [,x,y,z]=body.description.sockets['fingertip'+side]
      const frame=new Matrix4().makeRotationFromQuaternion(orientation).setPosition(wrist).multiply(new Matrix4().makeTranslation(x,y,z))
      return {side,socket:'fingertip',object:'station',level:'court',part:'key'+side,revision:1,
        frame,pole:new V(sign*pole,-r.poleDown,0),sweep:()=>undefined}
    })
  }
  return {origin,targets,yaw}
}
