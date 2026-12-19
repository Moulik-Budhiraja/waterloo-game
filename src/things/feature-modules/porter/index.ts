import {fitting,type Owner} from '../fitting.ts'
import * as T from 'three'
import {porterDesk,porterOrigin,porterYaw} from '../../../porter-plan.ts'

// The library's FAQ puts the self-check at the lift end of the curved desk.
// Centre it on the joint between two sections, clear of the lift wall, and
// face the aisle. Forward on the slab, it keeps the screen in a seated reach.
// Sources and inferred details are in REFERENCES.md.
const joint=10*Math.PI/24
export const selfCheck={...porterDesk(joint,.125),y:1.154,yaw:joint}
const install=fitting('/assets/self-check.glb')

export function installSelfCheck(rooms:T.Object3D,floor:number,owner?:Owner){
  return install(rooms,rooms,scene=>{
    scene.name='Porter self-check'
    scene.traverse(o=>{
      o.userData.shared=true
      // Later steps of the checkout stay ready but hidden behind the first.
      if(/^State[12]/.test(o.name))o.visible=false
      if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true
    })
    return (room,place)=>{
      const {x,y,z}=room.position
      if(Math.abs(x-porterOrigin[0])>.001||Math.abs(z-porterOrigin[1])>.001||
        Math.abs(room.rotation.y-porterYaw)>.001||Math.abs(y-floor)>.001||room.getObjectByName(scene.name))return
      const unit=scene.clone()
      unit.position.set(selfCheck.x,selfCheck.y,selfCheck.z)
      unit.rotation.y=selfCheck.yaw
      place(room,unit)
    }
  },owner)
}
