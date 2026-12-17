import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gridAngle,unionOrigin,unionGrade,upper,lower} from './union-plan.ts'
import {officeFall} from './life-centre-plan.ts'

// SLC public floors and walking-tour reconstruction in REFERENCES.md.
// Match the existing bulletin frames in slc, great-hall and student-rooms.
// Paper sizes, arrangements and undated student artwork are illustrative.
const half=Math.PI/2
const boards=[
  [lower,-57.349,-13.338,3.975,0,0,3],
  [0,-53.738,-14.877,4.524,0,0,0],
  [0,-71.127,-4.433,5.217,half,0,1],
  ...[-8.412,-1.82,4.913,11.739].map((z,i)=>[upper,-44.103,z,4.61,half,officeFall,i])
]
const installed=new WeakMap<T.Scene,Promise<void>>()

export async function installNotices(scene:T.Scene,rooms?:T.Group){
  let pending=installed.get(scene)
  if(!pending){
    pending=install(scene,rooms)
    installed.set(scene,pending)
    pending.catch(()=>installed.delete(scene))
  }
  return pending
}

async function install(scene:T.Scene,rooms?:T.Group){
  const asset=await new GLTFLoader().loadAsync('/assets/campus-notices.glb')
  const prints=[0,1,2,3].map(i=>{
    const mesh=asset.scene.getObjectByName('Notices'+i)
    if(!(mesh instanceof T.Mesh))throw new Error('Missing SLC print layout '+i)
    mesh.userData.shared=true
    mesh.material.map.anisotropy=4
    return mesh
  })
  function attach(room:T.Object3D){
    const {x,y,z}=room.position
    if(Math.abs(x-unionOrigin[0])>.001||Math.abs(z-unionOrigin[1])>.001||
      Math.abs(room.rotation.y-gridAngle)>.001||room.getObjectByName('SLC notices'))return
    for(const [floor,u,v,w,a,dy,i] of boards){
      if(Math.abs(y-(unionGrade+.025+floor))>.001)continue
      const face=prints[i].clone()
      face.name='SLC notices'
      face.rotation.y=a
      // Existing poster plane is 94 mm from the frame centre.
      face.position.set(u+.096*Math.sin(a),1.613+dy,v+.096*Math.cos(a))
      face.scale.x=(w-.081)/4.5
      room.add(face)
    }
  }
  function observe(group:T.Object3D){
    group.children.forEach(attach)
    group.addEventListener('childadded',e=>attach(e.child))
  }
  if(rooms)observe(rooms)
  else{
    scene.children.forEach(observe)
    scene.addEventListener('childadded',e=>observe(e.child))
  }
}
