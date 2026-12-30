import {barkSuffix} from './instances.ts'
import {Box3,Matrix4,SkinnedMesh,Vector3,type Camera,type Frustum,type Object3D,type InstancedMesh} from 'three'
import type {Part} from './index.ts'
import {eyePlanes} from './ground.ts'

// Every vertex of a normalized, nonnegative skin is a convex combination
// of its bone-transformed positions. Test the union, not the rest pose.
export function skinBounds(mesh:SkinnedMesh){
  const g=mesh.geometry,{position,skinWeight,skinIndex}=g.attributes
  if(!skinWeight||!skinIndex||mesh.morphTargetInfluences||mesh.bindMode!=='attached')return
  const skeleton=mesh.skeleton,bind=mesh.bindMatrix.clone(),v=new Vector3()
  const local=skeleton.bones.map(()=>new Box3())
  const attrs=[position,skinWeight,skinIndex]
  const buffers=attrs.map(a=>'data' in a?a.data:a)
  const versions=buffers.map(a=>a.version)
  for(let i=0;i<position.count;i++){
    let sum=0
    for(let j=0;j<4;j++){
      const weight=skinWeight.getComponent(i,j),bone=skinIndex.getComponent(i,j)
      if(!weight)continue
      if(weight<0||!local[bone])return
      sum+=weight
      local[bone].expandByPoint(v.fromBufferAttribute(position,i).applyMatrix4(bind).applyMatrix4(skeleton.boneInverses[bone]))
    }
    if(Math.abs(sum-1)>1e-5)return
  }
  const temp=new Box3()
  return (out:Box3)=>{
    if(mesh.geometry!==g||mesh.skeleton!==skeleton||!mesh.bindMatrix.equals(bind)||mesh.bindMode!=='attached'||
      g.attributes.position!==position||g.attributes.skinIndex!==skinIndex||g.attributes.skinWeight!==skinWeight||
      buffers.some((a,i)=>a.version!==versions[i]))return false
    out.makeEmpty()
    local.forEach((box,i)=>{if(!box.isEmpty())out.union(temp.copy(box).applyMatrix4(skeleton.bones[i].matrixWorld))})
    out.expandByScalar(.25)
    return !out.isEmpty()
  }
}
export function actorRanges(root:Object3D,camera:Camera,part:Part){
  let enabled=false
  const bindings:{dispose:()=>void,update:(planes:Frustum)=>number}[]=[]
  root.traverse(o=>{
    if(!(o instanceof SkinnedMesh)||!o.geometry.index||o.geometry.groups.length||o.frustumCulled)return
    const bounds=skinBounds(o)
    if(!bounds)return
    const box=new Box3(),g=o.geometry,before=o.onBeforeRender,after=o.onAfterRender
    let clipped=false,restore=false
    o.onBeforeRender=function(...args){
      before.apply(this,args)
      if(enabled&&clipped&&args[2]===camera&&g.drawRange.start===0&&g.drawRange.count===Infinity&&
        bounds(box)&&!eyePlanes(camera).intersectsBox(box)){
        g.setDrawRange(0,0);restore=true
      }
    }
    o.onAfterRender=function(...args){
      if(restore){g.setDrawRange(0,Infinity);restore=false}
      after.apply(this,args)
    }
    bindings.push({dispose(){o.onBeforeRender=before;o.onAfterRender=after},update(planes){
      clipped=bounds(box)&&!planes.intersectsBox(box)
      return clipped?g.index!.count/3:0
    }})
  })
  if(!bindings.length)return
  const source=part.levels[0]
  part.levels.push({...source,level:1,proof:v=>v.pass==='eye'&&v.camera===camera&&['fine','touch'].includes(v.profile)})
  part.apply=n=>enabled=n===1
  return {update(planes:Frustum){
    root.updateWorldMatrix(true,true)
    part.levels[1].triangles=source.triangles-bindings.reduce((n,b)=>n+b.update(planes),0)
  },dispose(){bindings.forEach(b=>b.dispose())}}
}

// Only shorten a consecutive suffix. Earlier slots retain their IDs,
// attributes and instance indices. The animated crown remains untouched.
export function barkRange(mesh:InstancedMesh,camera:Camera){
  const before=mesh.onBeforeRender,after=mesh.onAfterRender
  const matrix=new Matrix4(),box=new Box3(),allowed=new Set<number>()
  const g=mesh.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  const range={total:0,count:0}
  function restore(){
    if(barkSuffix.get(mesh)!==range)return
    mesh.count=range.total
    barkSuffix.delete(mesh)
  }
  mesh.onBeforeRender=function(...args){
    before.apply(this,args)
    if(args[2]!==camera||!allowed.size||mesh.geometry!==g)return
    const planes=eyePlanes(camera)
    range.total=mesh.count
    while(mesh.count&&allowed.has(mesh.count-1)){
      mesh.getMatrixAt(mesh.count-1,matrix)
      box.copy(g.boundingBox!).applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld).expandByScalar(.5)
      if(planes.intersectsBox(box))break
      mesh.count--
    }
    if(mesh.count!==range.total){
      range.count=mesh.count
      barkSuffix.set(mesh,range)
    }
  }
  mesh.onAfterRender=function(...args){
    restore()
    after.apply(this,args)
  }
  return {allowed,dispose(){restore();mesh.onBeforeRender=before;mesh.onAfterRender=after}}
}
