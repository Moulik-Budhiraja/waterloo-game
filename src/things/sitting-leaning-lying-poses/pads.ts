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

// Fit the loaded clothing to a local plane without changing shared geometry
// or bone lengths. Measure again after all corrections, including blends.
const regions=new WeakMap<SkinnedMesh,Map<string,number[]>>()
export function contactSkin(person:Person,planes:Record<string,number>,wall:boolean){
  const names=Object.keys(planes)
  if(!names.length)return []
  const mesh=person.model.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
  // Refresh the attached bind inverse even between renders after a controller move.
  mesh.updateMatrixWorld(true)
  const sk=mesh.skeleton,bind=sk.boneInverses
  let list=regions.get(mesh)
  if(!list){
    list=new Map(sk.bones.map(b=>[b.name,[]]))
    const {skinIndex,skinWeight}=mesh.geometry.attributes
    for(let i=0;i<skinIndex.count;i++)if(skinWeight.getX(i)>.5)list.get(sk.bones[skinIndex.getX(i)].name)!.push(i)
    regions.set(mesh,list)
  }
  const local=person.group.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  const p=new V(),axis=new V(0,wall?0:1,wall?-1:0)
  function gap(name:string){
    let min=Infinity
    for(const i of list!.get(name)!)min=Math.min(min,mesh.getVertexPosition(i,p).applyMatrix4(local).dot(axis))
    return min+(wall?1:-1)*planes[name]
  }
  const fitted=sk.boneInverses=bind.slice()
  active.set(person,()=>{if(sk.boneInverses===fitted)sk.boneInverses=bind})
  // Recheck shared seam vertices after the opposing panel moves.
  for(const limit of [.055,.009,.008,.004])for(const name of names){
    const bone=person.bones[name],index=sk.bones.indexOf(bone)
    const bound=name==="Spine"&&limit===.055?.105:name==="Hips"&&limit===.055?.070:limit
    const d=Math.max(-bound,Math.min(bound,.001-gap(name)))
    const offset=axis.clone().transformDirection(person.group.matrixWorld).transformDirection(bone.matrixWorld.clone().invert()).multiplyScalar(d)
    fitted[index]=new Matrix4().makeTranslation(offset).multiply(fitted[index])
  }
  return names.map(gap)
}

// Measure the dressed bind mesh once per geometry. The backpack is part
// of the Chest weights on some skins, absent entirely on others.
const depths=new WeakMap<object,number>()
export function backDepth(person:Person){
  const mesh=person.model.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
  if(!mesh)return .346
  const g=mesh.geometry,cached=depths.get(g)
  if(cached!==undefined)return cached
  const {skinIndex,position}=g.attributes
  const chest=mesh.skeleton.bones.indexOf(person.bones.Chest)
  let depth=0
  for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===chest)depth=Math.max(depth,position.getZ(i))
  depths.set(g,depth)
  return depth
}
