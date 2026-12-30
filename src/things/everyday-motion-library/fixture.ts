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
      const k=r.keys.findIndex((a,i)=>i>0&&t<=a+1e-9)-1
      const j=2*k+Number(sign===1)
      const wrist=r.effort?new V().fromArray(r.targets[j]).lerp(new V().fromArray(r.targets[j+2]),
        smoothWeight((t-r.keys[k])/(r.keys[k+1]-r.keys[k]))):new V().fromArray(r.targets[0]).lerp(new V().fromArray(r.targets[1]),sign===1?f:1-f)
      if(!r.effort)wrist.x*=sign
      wrist.z*=-1
      wrist.multiplyScalar(scale).applyQuaternion(yaw).add(origin)
      const socket=r.family==='hug'?'palm':r.family==='typing'||r.family==='walk-text'&&side==='R'?'fingertip':'grip'
      const [,x,y,z]=body.description.sockets[socket+side]
      const frame=new Matrix4().makeRotationFromQuaternion(orientation).setPosition(wrist).multiply(new Matrix4().makeTranslation(x,y,z))
      return {side,socket,object:r.family==='washing'?(sign<0?'plate':'sponge'):r.family,level:'court',part:socket+side,revision:1,
        frame,pole:new V(sign*pole,-r.poleDown,0),sweep:()=>undefined}
    })
  }
  return {origin,targets,yaw}
}

// Capture opposed shoulder midpoints once, before either actor starts moving.
// Detached wrap review can instead supply patches measured on the other back.
export function embrace(body:Body,other:Body,heading:number,pole:number,back?:number[]){
  const orientation=new Q().setFromAxisAngle(new V(0,1,0),heading)
  return sides.map((side):Target=>{
    const high=side==='R'
    const wrist=body.bones['Arm'+side].getWorldPosition(new V())
    const opposed=other.bones[high?'ArmL':'ArmR'].getWorldPosition(new V())
    if(back===undefined)wrist.lerp(opposed,.5)
    else wrist.copy(opposed).add(new V(0,0,-back[Number(high)]).applyQuaternion(orientation))
    wrist.y-=high?.06:.19
    const [,x,y,z]=body.description.sockets['palm'+side]
    const frame=new Matrix4().makeRotationFromQuaternion(orientation).setPosition(wrist).multiply(new Matrix4().makeTranslation(x,y,z))
    return {side,socket:'palm',level:'court',object:other.id,part:high?'high':'low',revision:1,
      frame,pole:new V(high?pole:-pole,-.30,0),sweep:()=>undefined}
  })
}
