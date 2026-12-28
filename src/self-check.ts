import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {porterDesk,porterOrigin,porterYaw} from './porter-plan.ts'

// The library's FAQ puts the self-check at the lift end of the curved desk.
// Centre it on the joint between two sections, clear of the lift wall, and
// face the aisle. Forward on the slab, it keeps the screen in a seated reach.
// Sources and inferred details are in REFERENCES.md.
const joint=10*Math.PI/24
export const selfCheck={...porterDesk(joint,.125),y:1.154,yaw:joint}
type Prepare=(unit:T.Group)=>void
const installed=new WeakMap<T.Object3D,Promise<void>>()

export function installSelfCheck(rooms:T.Object3D,floor:number,prepare?:Prepare){
  let pending=installed.get(rooms)
  if(!pending){
    pending=install(rooms,floor,prepare)
    installed.set(rooms,pending)
    pending.catch(()=>installed.delete(rooms))
  }
  return pending
}
async function install(rooms:T.Object3D,floor:number,prepare?:Prepare){
  const {scene}=await new GLTFLoader().loadAsync('/assets/self-check.glb')
  scene.name='Porter self-check'
  scene.traverse(o=>{
    o.userData.shared=true
    // Later steps of the checkout stay ready but hidden behind the first.
    if(/^State[12]/.test(o.name))o.visible=false
    if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true
  })
  const attach=(room:T.Object3D)=>{
    const {x,y,z}=room.position
    if(Math.abs(x-porterOrigin[0])>.001||Math.abs(z-porterOrigin[1])>.001||
      Math.abs(room.rotation.y-porterYaw)>.001||Math.abs(y-floor)>.001||room.getObjectByName(scene.name))return
    const unit=scene.clone()
    unit.position.set(selfCheck.x,selfCheck.y,selfCheck.z)
    unit.rotation.y=selfCheck.yaw
    room.add(unit)
    // The lobby loads before it comes into view. Every later copy shares
    // the same materials, including the double-sided display.
    prepare?.(unit)
    prepare=undefined
  }
  const refresh=()=>rooms.children.forEach(attach)
  refresh()
  // three.js reuses one event object for every add. Adding here while other
  // room installers are still listening would clear their copy of the child.
  rooms.addEventListener('childadded',()=>queueMicrotask(refresh))
}
