// Full detail only. Keep the true gaps for point probes, including the
// central slot under the nominal centre of a backless sitting footprint.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Raycaster,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const bytes=readFileSync('public/assets/campus-bench.glb')
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld(true)
export function verifyBoards(profile){
  const mesh=scene.getObjectByName(profile.model+'Timber')
  assert(mesh)
  const {count,gap}=profile.slats,[[a,,c]]=profile.triangles
  const width=(a[2]-c[2]-(count-1)*gap)/count
  assert(gap<=.025&&width>0)
  const sample=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,a[1]+.01,z),new Vector3(0,-1,0),0,.02)
    return ray.intersectObject(mesh,true)[0]?.point.y??null
  }
  const boards=[]
  for(let i=0;i<count;i++){
    const begin=c[2]+i*(width+gap),end=begin+width
    for(const x of [-1.2,0,1.2]){
      const y=sample(x,(begin+end)/2)
      assert(y!==null&&Math.abs(y-a[1])<=.003,profile.model+' missing board '+i)
      if(i)assert.equal(sample(x,begin-gap/2),null)
    }
    boards.push([begin,end])
  }
  for(const {center:[x,y,z]} of profile.sockets){
    for(const dz of [-.02,.02]){
      const height=sample(x,z+dz)
      assert(height!==null&&Math.abs(height-y)<=.003,'unsupported socket '+profile.variant)
    }
  }
  return boards
}
