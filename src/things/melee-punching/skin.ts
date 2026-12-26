import {Matrix4,Float32BufferAttribute,SkinnedMesh,Vector3,Triangle,Box3} from 'three'
import type {Person} from '../../people.ts'

export function skin(actor:Person){
  let mesh:SkinnedMesh|undefined
  actor.model.traverse(m=>{if(m instanceof SkinnedMesh&&(!mesh||m.geometry.attributes.position.count===17418))mesh=m})
  return mesh
}

// The item GLB stores only the two Blender shape keys' affected vertices.
export function topology(geometry:import('three').BufferGeometry,expected:number){
  let hash=2166136261
  for(const i of geometry.index!.array)hash=Math.imul(hash^i,16777619)>>>0
  // separatePack removes only the original 2,940 webbing and shell
  // triangles. Vertex order and the hand rest positions remain mandatory.
  const detached=geometry.index!.count===59748&&hash===2248091352
  if(geometry.attributes.position.count!==17418||hash!==expected&&!detached)
    throw Error('Unmatched student.glb topology '+geometry.attributes.position.count+' '+hash)
}

export async function hands(actor:Person,signal:AbortSignal){
  let data:ArrayBuffer
  let generation=0,current:ReturnType<typeof install>|undefined
  const read=async()=>await (await fetch('/assets/things/melee-punching/fists.glb',{signal})).arrayBuffer()
  async function replace(load=read){
    const id=++generation
    const bytes=await load()
    if(id!==generation||signal.aborted)return false
    // Decode and verify against the original before swapping live resources.
    const next=install(actor,signal,bytes,current?.owns()?current.original:undefined)
    data=bytes
    current?.dispose()
    current=next
    return true
  }
  if(!await replace())throw new DOMException('Released','AbortError')
  return {
    get original(){return current!.original},
    close(weight:number,bag=false){
      if(current&&!current.owns()){
        const old=current
        current=install(actor,signal,data)
        old.dispose()
      }
      current?.close(weight,bag)
    },
    patch(right:boolean){return current!.patch(right)},
    async restart(fail:boolean){
      if(!fail)return replace()
      let finish!:(bytes:ArrayBuffer)=>void
      const stale=replace(()=>new Promise(resolve=>{finish=resolve}))
      try{await replace(async()=>new ArrayBuffer(0));throw Error('Bad hand accepted')}
      catch(e){if(!(e instanceof RangeError))throw e}
      finish(await read())
      if(await stale)throw Error('Superseded hand installed')
      return false
    },
    dispose(){generation++;current?.dispose();current=undefined}
  }
}
function install(actor:Person,signal:AbortSignal,bytes:ArrayBuffer,base?:import('three').BufferGeometry){
  const length=new DataView(bytes).getUint32(12,true)
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)))
  const mesh=skin(actor)!
  const original=base??mesh.geometry,pos=original.attributes.position
  topology(original,doc.extras.indexHash)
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
    original,owns:()=>mesh.geometry===geo,
    close(weight:number,bag=false){mesh.morphTargetInfluences![0]=bag?0:weight;mesh.morphTargetInfluences![1]=weight},
    patch(right:boolean){
      actor.group.updateMatrixWorld(true)
      return leading[+right].map(i=>mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld))
    },
    dispose(){if(mesh.geometry===geo){mesh.geometry=original;mesh.morphTargetInfluences=undefined}geo.dispose()}
  }
}

// A rigidly weighted vertex needs one composed transform. Share the
// palette across vertices, retaining Three's path for blends and morphs.
const buffers=new WeakMap<SkinnedMesh,Vector3[]>()
function vertices(m:SkinnedMesh){
  const {position,skinIndex,skinWeight}=m.geometry.attributes
  let points=buffers.get(m)
  if(!points||points.length!==position.count){
    points=Array.from({length:position.count},()=>new Vector3())
    buffers.set(m,points)
  }
  const root=new Matrix4().multiplyMatrices(m.matrixWorld,m.bindMatrixInverse)
  const palette=m.skeleton.bones.map((b,i)=>root.clone().multiply(b.matrixWorld).multiply(m.skeleton.boneInverses[i]).multiply(m.bindMatrix))
  const morph=m.morphTargetInfluences?.some(Boolean)
  for(let i=0;i<points.length;i++){
    if(!morph&&skinWeight.getX(i)===1)points[i].fromBufferAttribute(position,i).applyMatrix4(palette[skinIndex.getX(i)])
    else m.getVertexPosition(i,points[i]).applyMatrix4(m.matrixWorld)
  }
  return points
}

// Cache the posed receiver once per frame, then test the leading skin against
// triangles, including the sleeves. No root-distance award.
export function receiver(actor:Person){
  const m=skin(actor)
  if(!m)return
  actor.group.updateMatrixWorld(true)
  const points=vertices(m)
  const ids=m.geometry.index!.array
  const tri=new Triangle(),near=new Vector3()
  return (patch:Vector3[])=>{
    const box=new Box3().setFromPoints(patch).expandByScalar(.004)
    let gap=.004,point:Vector3|undefined,normal:Vector3|undefined
    for(let i=0;i<ids.length;i+=3){
      const a=points[ids[i]],b=points[ids[i+1]],c=points[ids[i+2]]
      if(Math.max(a.y,b.y,c.y)<box.min.y||Math.min(a.y,b.y,c.y)>box.max.y||
        Math.max(a.x,b.x,c.x)<box.min.x||Math.min(a.x,b.x,c.x)>box.max.x||
        Math.max(a.z,b.z,c.z)<box.min.z||Math.min(a.z,b.z,c.z)>box.max.z)continue
      tri.set(a,b,c)
      if(!box.intersectsTriangle(tri))continue
      for(const p of patch){
        const d=tri.closestPointToPoint(p,near).distanceTo(p)
        if(d<gap){gap=d;point=near.clone();normal=tri.getNormal(new Vector3())}
      }
    }
    if(point)return {point,normal,gap}
  }
}
