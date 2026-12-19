import {fitting,type Owner} from '../fitting.ts'
import * as T from 'three'
export const doorControl='door-control.glb'
const install=fitting('/assets/'+doorControl)

export function installDoorControl(rooms:T.Group,owner?:Owner){
  return install(rooms,rooms,scene=>{
    const part=(name:string)=>{
      const o=scene.getObjectByName(name)
      if(!o)throw Error('Missing '+name+' in '+doorControl)
      o.traverse(q=>{if(q instanceof T.Mesh){q.userData.shared=true;q.castShadow=q.receiveShadow=true}})
      return o
    }
    const base=part('ControlBase'),face=part('ControlFace'),station=part('Station')
    return (room,place)=>{
      const mount=room.getObjectByName('EIT door control')
      if(!mount||mount.getObjectByName('ControlBase'))return
      const red=station.clone()
      red.position.set(.006,.234,0)
      place(mount,base.clone())
      place(mount,red)
      place(mount.getObjectByName('EIT door control face')!,face.clone())
    }
  },owner)
}
