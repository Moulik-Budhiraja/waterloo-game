import {Quaternion,SkinnedMesh,Vector3} from 'three'
import type {Person} from '../../people.ts'
import type {ActionPoint} from '../../actions.ts'
import {chain} from '../sitting-leaning-lying-poses/solve.ts'
import {pads,unload} from '../sitting-leaning-lying-poses/pads.ts'
import type {Chair} from './fit.ts'

export const deskSeats=new WeakMap<ActionPoint,Chair>()
const loaded=new WeakMap<Person,()=>void>()
export function clearDeskPose(body:Person){
  loaded.get(body)?.()
  loaded.delete(body)
}
// The student's soft bag shares the chest skin. Compress only its rear
// vertices on a private copy, preserving the spine, straps and pooled rig.
export function deskPose(body:Person,q?:ActionPoint){
  const chair=q&&deskSeats.get(q)
  if(!chair||!q||body.body?.controlled){clearDeskPose(body);return}
  const mesh=body.model.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
  if(!mesh)return
  const root=body.group,b=body.bones
  if(!loaded.has(body)){
    const original=mesh.geometry,g=original.clone()
    const {position,skinIndex}=g.attributes
    const chest=mesh.skeleton.bones.indexOf(b.Chest)
    const depth=chair==='racer'?.23:.21
    let rear=0
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===chest)rear=Math.max(rear,position.getZ(i))
    if(rear>depth)for(let i=0;i<position.count;i++){
      const z=position.getZ(i)
      if(skinIndex.getX(i)===chest&&z>.11)position.setZ(i,.11+(z-.11)*(depth-.11)/(rear-.11))
    }
    mesh.geometry=g
    loaded.set(body,()=>{
      unload(body)
      if(mesh.geometry===g)mesh.geometry=original
      g.dispose()
    })
  }
  const sole=[]
  for(const [side,s] of [['L',-1],['R',1]] as const){
    const shin=b['Shin'+side],foot=b['Foot'+side]
    const goal=root.localToWorld(new Vector3(.1*s,0,-.48).divideScalar(root.scale.y))
    goal.y=q.y+.094*root.scale.y
    chain(b['Thigh'+side],shin,foot,goal,new Vector3(.035*s,.25,-1))
    foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(root.getWorldQuaternion(new Quaternion())))
    sole.push(foot.localToWorld(new Vector3(0,-.094,0)).y-q.y)
  }
  root.updateMatrixWorld(true)
  const seat=new Vector3(q.x,q.y+.461,q.z)
  const gaps=pads(body,seat,new Vector3(0,1,0),1,chair==='racer'?.23:.21)
  return {gaps,sole}
}
