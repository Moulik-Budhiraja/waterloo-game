import {Group,InstancedMesh,LOD,Matrix4,Mesh,Vector3,type WebGLRenderer} from 'three'
import {frames} from './inventory.ts'
import {samples} from './qualified.ts'

// Select once at the render boundary, in the local axes of the fixed plate.
// Never interpolate between two tested bearings or two printed variants.
export function placement(opening:string,renderer:WebGLRenderer){
  const lod=new LOD()
  const eye=new Vector3()
  const measured=samples[opening]??[]
  lod.update=camera=>{
    const {width,height}=renderer.domElement
    let medium=false
    if(lod.children.length===2&&width===1440&&height===900&&renderer.getPixelRatio()===1){
      eye.setFromMatrixPosition(camera.matrixWorld)
      lod.worldToLocal(eye)
      const length=eye.length()
      const px=.24*height*.5*camera.projectionMatrix.elements[5]/length
      eye.normalize()
      medium=measured.some(([limit,n,u,r])=>px<=limit+1e-6&&
        Math.max(Math.abs(eye.z-n),Math.abs(eye.y-u),Math.abs(eye.x-r))<1e-6)
    }
    lod.children[0].visible=!medium
    if(lod.children[1])lod.children[1].visible=medium
  }
  return lod
}

// The four standard 1350 faces have identical geometry, print and finish.
// Keep their original per-mount angle tests. Only switch the shared draw
// when every mount qualifies. A substituted or tactile face stays separate.
export function hallBatch(renderer:WebGLRenderer,retain:(release:()=>void)=>void){
  const root=new LOD(),updates:((removed:Set<string>)=>void)[]=[]
  root.name='DC 1350'
  const probes=frames.map(f=>{
    const probe=placement(f.opening,renderer)
    probe.position.set(f.x,f.y,f.z)
    probe.rotation.y=f.normal*Math.PI/2
    probe.updateMatrix()
    probe.matrixWorldAutoUpdate=false
    probe.addLevel(new Group(),0)
    probe.addLevel(new Group(),1)
    return probe
  })
  root.update=camera=>{
    const reduce=root.children.length===2&&probes.every(probe=>{
      probe.matrixWorld.multiplyMatrices(root.matrixWorld,probe.matrix)
      probe.update(camera)
      return probe.children[1].visible
    })
    root.children[0].visible=!reduce
    if(root.children[1])root.children[1].visible=reduce
  }
  function pack(plate:Group){
    const batch=new Group()
    plate.updateMatrixWorld()
    plate.traverse(o=>{
      if(!(o instanceof Mesh))return
      const mesh=new InstancedMesh(o.geometry,o.material,frames.length)
      const matrices=probes.map(p=>new Matrix4().multiplyMatrices(p.matrix,o.matrixWorld))
      const sync=(removed:Set<string>)=>{
        let count=0
        for(const [i,f] of frames.entries())if(!removed.has(f.id))mesh.setMatrixAt(count++,matrices[i])
        mesh.count=count
        mesh.instanceMatrix.needsUpdate=true
        mesh.computeBoundingSphere()
      }
      sync(new Set())
      updates.push(sync)
      batch.add(mesh)
      retain(()=>mesh.dispose())
    })
    return batch
  }
  return {root,pack,sync:(removed:Set<string>)=>updates.forEach(update=>update(removed))}
}
