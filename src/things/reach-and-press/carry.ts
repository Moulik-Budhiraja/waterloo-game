import {Matrix4} from 'three'
import type {Person} from '../../people.ts'
import type {Gestures} from '../../gestures.ts'
import {smoothWeight} from '../character-animation/layers.ts'

// The legacy product owner places a mesh in actor space. Preserve that
// mesh's transform relative to its wrist while blending out of the press.
export function carry(actor:Person,owner:Gestures,time:number,settle:()=>void){
  if(owner.projectGrip){settle();return}
  const b=actor.bones,arm=[b.ArmR,b.ForeR,b.HandR]
  const pressed=arm.map(b=>b.quaternion.clone())
  settle()
  const mesh=owner.held
  if(!mesh||mesh.parent!==actor.group)return
  mesh.updateWorldMatrix(true,false)
  b.HandR.updateWorldMatrix(true,false)
  const mount=b.HandR.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  const weight=smoothWeight((.6-time)/.2)
  arm.forEach((joint,i)=>joint.quaternion.slerp(pressed[i],weight))
  b.HandR.updateWorldMatrix(true,false)
  new Matrix4().copy(actor.group.matrixWorld).invert().multiply(b.HandR.matrixWorld)
    .multiply(mount).decompose(mesh.position,mesh.quaternion,mesh.scale)
}
