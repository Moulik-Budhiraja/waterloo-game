import {Matrix4,SkinnedMesh,Vector3 as V} from 'three'
import type {Person} from '../../people.ts'

// The relaxed trouser mesh is deeper than the loaded thigh. Compress only
// its skin weights, leaving the bones, shoe transforms and shared bind data
// alone. SkeletonUtils clones can share the original inverse array.
const active=new WeakMap<Person,()=>void>()
export function unload(person:Person){active.get(person)?.();active.delete(person)}
const cache=new WeakMap<SkinnedMesh,{key:string,bind:Matrix4[],fitted:Matrix4[],gaps:(number|null)[]}>()
const samples=new WeakMap<SkinnedMesh,Map<number,number[]>>()
export function pads(person:Person,seat:V,normal:V,weight:number,depth:number){
  unload(person)
  if(weight<=0)return []
  const mesh=person.model.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
  if(!mesh)return []
  mesh.updateMatrixWorld(true)
  const skeleton=mesh.skeleton,bind=skeleton.boneInverses
  const indices=['Hips','ThighL','ThighR'].map(k=>skeleton.bones.indexOf(person.bones[k]))
  if(indices.includes(-1))return []
  // Reuse the correction during a held pose, including a translating bus.
  const key=[depth,weight,...normal.toArray(),...indices.flatMap(j=>skeleton.bones[j].quaternion.toArray())].map(x=>x.toFixed(5)).join('/')
  const previous=cache.get(mesh)
  if(previous&&previous.key===key&&previous.bind===bind){
    skeleton.boneInverses=previous.fitted
    active.set(person,()=>{if(skeleton.boneInverses===previous.fitted)skeleton.boneInverses=bind})
    return previous.gaps
  }
  let list=samples.get(mesh)
  if(!list){
    list=new Map(indices.map(i=>[i,[]]))
    const {skinIndex,skinWeight}=mesh.geometry.attributes
    for(let j=0;j<skinIndex.count;j++)if(skinWeight.getX(j)>.5)list.get(skinIndex.getX(j))?.push(j)
    samples.set(mesh,list)
  }
  const p=new V(),forward=new V(0,0,-1).applyQuaternion(person.group.quaternion)
  function gap(index:number){
    let min=Infinity
    for(const j of list!.get(index)!){
      mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld).sub(seat)
      const z=p.dot(forward)
      if(z>=-.16&&z<=depth)min=Math.min(min,p.dot(normal))
    }
    return min
  }
  const fitted=skeleton.boneInverses=bind.slice()
  active.set(person,()=>{if(skeleton.boneInverses===fitted)skeleton.boneInverses=bind})
  const gaps=indices.map(index=>{
    const before=gap(index)
    if(!Number.isFinite(before))return null
    const bone=skeleton.bones[index].matrixWorld
    const local=bone.clone().invert()
    const axis=normal.clone().transformDirection(local)
    const pivot=seat.clone().addScaledVector(normal,.18).applyMatrix4(local)
    const {x,y,z}=axis
    const delta=Math.max(-.035,Math.min(.32,(.001-before)/(.18-before)))*weight
    const correction=new Matrix4().set(
      1-delta*x*x,-delta*x*y,-delta*x*z,0,
      -delta*y*x,1-delta*y*y,-delta*y*z,0,
      -delta*z*x,-delta*z*y,1-delta*z*z,0,0,0,0,1)
    correction.setPosition(axis.clone().multiplyScalar(delta*pivot.dot(axis)))
    fitted[index]=correction.multiply(bind[index])
    return gap(index)
  })
  cache.set(mesh,{key,bind,fitted,gaps})
  return gaps
}
