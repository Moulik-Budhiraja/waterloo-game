import {Box3,SkinnedMesh,Vector3} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {loadLevel,readAsset,costFor,partsFor,socketsFor} from '../asset-pipeline/index.ts'
import {pose} from '../animal-rigs-and-locomotion/pose.ts'
import {coat} from './coat.ts'
import type {Dog} from './profile.ts'

type Fit={joints:Record<string,number[]>,lead:number[]}
export async function template(signal:AbortSignal){
  const response=await fetch('/assets/things/dog-breeds/companion/manifest.json',{signal})
  if(!response.ok)throw Error('Missing companion manifest')
  const raw=await response.json(),asset=readAsset(raw),state={instance:'companion'}
  const cost=costFor(asset,'companion',0,state,1)
  if(partsFor(asset,state).length!==1||socketsFor(asset,state).length||cost.triangles>12000||
    cost.colourDraws!==1||cost.shadowDraws!==1||cost.textureBytes)throw Error('Invalid companion cost')
  const level=await loadLevel(asset,'companion',0,signal)
  return {level,cost,fits:raw.fits as Fit[],profile:raw.animal as Parameters<typeof pose>[1],
    digest:asset.files['companion-l0.glb'].sha256}
}
export type Template=Awaited<ReturnType<typeof template>>
export function fit(source:Template,d:Dog,collar=false,wet=0,missingJaw=false){
  const root=clone(source.level.scene),candidate=root.getObjectByName('part__body__fur__l0')
  if(!(candidate instanceof SkinnedMesh))throw Error('Missing companion')
  const mesh=candidate
  root.name='companion/'+d.id
  const g=mesh.geometry=mesh.geometry.clone(),mat=mesh.material=coat(d,wet)
  let disposed=false
  function release(){
    if(disposed)return
    disposed=true
    root.removeFromParent()
    mesh.skeleton.dispose()
    g.dispose()
    mat.dispose()
  }
  try{
    const {position,skinWeight,skinIndex,_zone,_vid}=g.attributes
    const delta=g.morphAttributes.position[d.shape-1]
    const fit=source.fits[d.shape]
    if(!fit||!_zone||!_vid||d.shape&&!delta||!Number.isFinite(wet))throw Error('Invalid shape')
    for(let i=0;i<position.count;i++){
      const p=new Vector3().fromBufferAttribute(position,i)
      if(delta)p.add(new Vector3().fromBufferAttribute(delta,i))
      p.multiplyScalar(d.scale)
      if(!p.toArray().every(Number.isFinite))throw Error('Invalid vertex')
      let sum=0
      for(let j=0;j<4;j++){
        const w=skinWeight.getComponent(i,j)
        if(!(w>=0&&w<=1)||skinIndex.getComponent(i,j)>=mesh.skeleton.bones.length)throw Error('Invalid weight')
        sum+=w
      }
      if(Math.abs(sum-1)>1e-5)throw Error('Invalid weight sum')
      position.setXYZ(i,p.x,p.y,p.z)
    }
    if(!collar){
      const indices=Array.from(g.index!.array).filter(i=>_zone.getX(i)<14)
      g.setIndex(indices)
    }
    g.morphAttributes={}
    mesh.morphTargetInfluences=undefined
    mesh.morphTargetDictionary=undefined
    g.computeVertexNormals()
    g.computeBoundingBox()
    g.computeBoundingSphere()
    // Blender bones share a rest orientation. Convert absolute fitting landmarks
    // into parent-local offsets in traversal order, without scaling a live joint.
    root.traverse(o=>{
      if(o.type!=='Bone')return
      const point=fit.joints[o.name]
      if(!point?.every(Number.isFinite)||missingJaw&&o.name==='jaw')throw Error('Missing '+o.name)
      o.position.copy(o.parent!.worldToLocal(new Vector3().fromArray(point).multiplyScalar(d.scale)))
    })
    root.updateMatrixWorld(true)
    mesh.skeleton.boneInverses=[]
    mesh.skeleton.calculateInverses()
    mesh.bind(mesh.skeleton,mesh.matrixWorld)
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
    const p=structuredClone(source.profile)
    const {H,B,W,mass,walk}=d
    Object.assign(p,{H,B,W,mass,walk})
    for(const leg of p.legs)leg.reach=H*1.22
    const skin=pose(root,p)
    // Passive motion trails the shared body cycle. Always start at bind rotation
    // so a pause or replay cannot accumulate rotations on the free tips.
    const tips=['lear','rear','tail1','tail2'].map(name=>{
      const node=skin.bone(name)
      return {node,rest:node.quaternion.clone()}
    })
    const droop=d.ears.l==='spaniel'?.13:d.ears.l==='drop'?.08:.016
    function body(phase:number,mix:number,run=0,look=0){
      skin.body(phase,mix,run,look)
      const cycle=phase*Math.PI*2
      tips.forEach(({node,rest},i)=>{
        node.quaternion.copy(rest)
        if(i<2)node.rotateX(droop*mix*(1+run)*Math.sin(2*cycle-.55+i*.24))
        else node.rotateY((d.tail==='stub'?.025:.092)*mix*Math.sin(cycle-.54*(i-1)))
      })
    }
    const lead=skin.bone('neck0').worldToLocal(new Vector3().fromArray(fit.lead).multiplyScalar(d.scale))
    const socket=(name:string)=>{
      const bone=skin.bone(name==='lip'?'jaw':'neck0')
      if(name!=='lip'&&(!collar||name!=='lead'))return null
      return {position:bone.localToWorld(name==='lip'?new Vector3():lead.clone()).toArray(),
        orientation:bone.getWorldQuaternion(root.quaternion.clone()).toArray()}
    }
    let previous:Box3|undefined
    function bounds(){
      root.updateMatrixWorld(true)
      mesh.computeBoundingBox()
      const current=mesh.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
      const swept=current.clone()
      if(previous)swept.union(previous)
      previous=current
      return swept
    }
    return {...skin,body,socket,bounds,cost:{...source.cost,triangles:g.index!.count/3},release,revision:d.revision+'/'+source.digest}
  }catch(e){release();throw e}
}
