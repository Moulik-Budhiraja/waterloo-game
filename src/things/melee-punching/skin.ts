import {Float32BufferAttribute,SkinnedMesh,Vector3,Triangle,Box3} from 'three'
import type {Person} from '../../people.ts'

export function skin(actor:Person){
  let mesh:SkinnedMesh|undefined
  actor.model.traverse(m=>{if(m instanceof SkinnedMesh)mesh=m})
  return mesh
}

// The item GLB stores only the two Blender shape keys' affected vertices.
export async function hands(actor:Person,signal:AbortSignal){
  const bytes=await (await fetch('/assets/things/melee-punching/fists.glb',{signal})).arrayBuffer()
  const length=new DataView(bytes).getUint32(12,true)
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)))
  const mesh=skin(actor)!
  const original=mesh.geometry,pos=original.attributes.position
  let hash=2166136261
  for(const i of original.index!.array)hash=Math.imul(hash^i,16777619)>>>0
  if(hash!==doc.extras.indexHash||pos.count!==17418)throw Error('Unmatched student.glb topology')
  const geo=original.clone()
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=[];geo.morphAttributes.normal=[]
  const leading:number[][]=[]
  for(const m of doc.meshes){
    const p=m.primitives[0],offset=(n:number)=>28+length+doc.bufferViews[n].byteOffset
    const ids=new Uint16Array(bytes,offset(p.attributes._INDEX),doc.accessors[p.attributes._INDEX].count)
    const rest=new Float32Array(bytes,offset(p.attributes.POSITION),ids.length*3)
    ids.forEach((id,i)=>{for(let k=0;k<3;k++)if(pos.getComponent(id,k)!==rest[i*3+k])throw Error('Unmatched student.glb hand')})
    for(const attr of ['position','normal'] as const){
      const delta=new Float32Array(bytes,offset(p.targets[0][attr.toUpperCase()]),ids.length*3)
      const target=new Float32Array(pos.count*3)
      ids.forEach((id,i)=>target.set(delta.subarray(i*3,i*3+3),id*3))
      geo.morphAttributes[attr]!.push(new Float32BufferAttribute(target,3))
    }
    leading.push(m.extras.leading)
  }
  signal.throwIfAborted()
  mesh.geometry=geo;mesh.updateMorphTargets()
  return {
    close(weight:number,bag=false){mesh.morphTargetInfluences![0]=bag?0:weight;mesh.morphTargetInfluences![1]=weight},
    patch(right:boolean){
      actor.group.updateMatrixWorld(true)
      return leading[+right].map(i=>mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld))
    },
    dispose(){if(mesh.geometry===geo){mesh.geometry=original;mesh.morphTargetInfluences=undefined}geo.dispose()}
  }
}

// Cache the posed receiver once per frame, then test the leading skin against
// triangles, including the sleeves. No root-distance award.
export function receiver(actor:Person){
  const m=skin(actor)
  if(!m)return
  actor.group.updateMatrixWorld(true)
  const points=Array.from({length:m.geometry.attributes.position.count},(_,i)=>m.getVertexPosition(i,new Vector3()).applyMatrix4(m.matrixWorld))
  const ids=m.geometry.index!.array
  const tri=new Triangle(),near=new Vector3()
  return (patch:Vector3[])=>{
    const box=new Box3().setFromPoints(patch).expandByScalar(.004)
    let gap=.004,point:Vector3|undefined,normal:Vector3|undefined
    for(let i=0;i<ids.length;i+=3){
      tri.set(points[ids[i]],points[ids[i+1]],points[ids[i+2]])
      if(!box.intersectsTriangle(tri))continue
      for(const p of patch){
        const d=tri.closestPointToPoint(p,near).distanceTo(p)
        if(d<gap){gap=d;point=near.clone();normal=tri.getNormal(new Vector3())}
      }
    }
    if(point)return {point,normal,gap}
  }
}
