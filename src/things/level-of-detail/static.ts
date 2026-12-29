import {InstancedMesh,SkinnedMesh,Matrix4,Mesh,type Camera,type Frustum,type Material,type Object3D} from 'three'
import {tile} from './ground.ts'
import type {Part} from './index.ts'

const identity=new Matrix4()
// Site cells and exterior wall batches bake their vertices in world space.
// Never touch doors, instanced models, displaced surfaces, or custom ranges.
export function staticRanges(root:Object3D,wall:Material,camera:Camera,part:Part){
  const candidates=root instanceof Mesh?[root]:root.children
  const ranges=candidates.flatMap(mesh=>{
    if(!(mesh instanceof Mesh)||mesh instanceof InstancedMesh||mesh instanceof SkinnedMesh||mesh.type!=='Mesh'||mesh.material!==wall||mesh.morphTargetInfluences||
      mesh.userData.shared||mesh.geometry.groups.length||!mesh.matrixWorld.equals(identity))return []
    const g=mesh.geometry,index=g.index,p=g.attributes.position
    if(!index||index.count<=768||g.drawRange.start||g.drawRange.count!==Infinity)return []
    const iv=index.version,pv=p.version
    const binding=tile(mesh,camera)
    return [{binding,update(planes:Frustum){
      mesh.updateWorldMatrix(true,false)
      if(mesh.geometry!==g||mesh.material!==wall||g.index!==index||index.version!==iv||
        g.attributes.position!==p||p.version!==pv||!mesh.matrixWorld.equals(identity)){
        binding.selected.span=null
        return 0
      }
      const span=binding.update(planes)
      return span?(index.count-span.count)/3:0
    }}]
  })
  if(!ranges.length)return
  const source=part.levels[0]
  const level={...source,level:1,proof:(view:Parameters<typeof source.proof>[0])=>
    view.pass==='eye'&&view.camera===camera&&['fine','touch'].includes(view.profile)}
  part.levels.push(level)
  part.apply=n=>{for(const r of ranges)r.binding.selected.enabled=n===1}
  return {
    update(planes:Frustum){level.triangles=source.triangles-ranges.reduce((n,r)=>n+r.update(planes),0)},
    dispose(){for(const r of ranges)r.binding.dispose()}
  }
}
