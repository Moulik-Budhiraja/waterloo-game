import {Mesh,MeshStandardMaterial,Vector3,type Object3D} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The cycle exporter names moving parts and leaves fixed tubes, spokes and
// fittings with Blender's primitive names. Keep the rider, pedals, lights
// and stands separate. Wheel parts must still rotate with their own pivot.
export function batchCycleTrim(root:Object3D){
  const pivots=['bike','bikeFront','bikeRear','moto','motoFront','motoRear','motoGuest']
  for(const name of pivots){
    const parent=root.getObjectByName(name)
    if(!parent)continue
    const groups=new Map<MeshStandardMaterial,Mesh[]>()
    for(const part of parent.children){
      if(!(part instanceof Mesh)||part.constructor!==Mesh||part.children.length||!part.visible||
        !/^(Cylinder|Torus|Sphere|Cube)\d*$/.test(part.name)||part.morphTargetInfluences||
        !(part.material instanceof MeshStandardMaterial)||part.material.transparent||
        !part.castShadow||!part.receiveShadow)continue
      part.updateMatrix()
      if(part.matrix.determinant()<=0)continue
      let group=groups.get(part.material)
      if(!group)groups.set(part.material,group=[])
      group.push(part)
    }
    for(const [material,parts] of groups){
      if(parts.length<2)continue
      const geometry=mergeGeometries(parts.map(part=>part.geometry.clone().applyMatrix4(part.matrix)))
      if(!geometry)continue
      const mesh=new Mesh(geometry,material)
      mesh.castShadow=mesh.receiveShadow=true
      parent.remove(...parts)
      parent.add(mesh)
    }
  }
}
