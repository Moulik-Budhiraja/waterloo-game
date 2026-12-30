import {Mesh,MeshStandardMaterial,Vector3,type Object3D} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {weatherCoordinates} from './things/surface-weather-layer/shader.ts'

// Rain dries at a rate tied to the original shape, before its rotation and
// translation. The plain metal and paint have no maps, so keep those metric
// coordinates in the spare UVs when baking each part into its pivot.
function piece(part:Mesh){
  const geometry=part.geometry.clone()
  const {position,uv}=geometry.attributes
  const axis=new Vector3()
  const x=axis.setFromMatrixColumn(part.matrix,0).length()
  const z=axis.setFromMatrixColumn(part.matrix,2).length()
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)*x,position.getZ(i)*z)
  return geometry.applyMatrix4(part.matrix)
}

// The cycle exporter names articulated parts and leaves fixed tubes,
// spokes and fittings with Blender's primitive names. Group those pieces
// after the steering fork has taken ownership of its handlebars.
export function batchCycleTrim(root:Object3D,fork:Object3D){
  const finishes=new Map<MeshStandardMaterial,MeshStandardMaterial>()
  const pivots=['bike','bikeFront','bikeRear','moto','motoFront','motoRear','motoGuest']
  for(const parent of [fork,...pivots.map(name=>root.getObjectByName(name))]){
    if(!parent)continue
    const groups=new Map<MeshStandardMaterial,Mesh[]>()
    for(const part of parent.children){
      if(!(part instanceof Mesh)||part.constructor!==Mesh||part.children.length||!part.visible||
        !/^(Cylinder|Torus|Sphere|Cube)\d*$/.test(part.name)||part.morphTargetInfluences||
        !(part.material instanceof MeshStandardMaterial)||part.material.transparent||
        !part.geometry.hasAttribute('uv')||Object.values(part.material).some(v=>v?.isTexture))continue
      part.updateMatrix()
      if(part.matrix.determinant()<=0)continue
      let group=groups.get(part.material)
      if(!group)groups.set(part.material,group=[])
      group.push(part)
    }
    for(const [material,parts] of groups){
      if(parts.length<2)continue
      const geometry=mergeGeometries(parts.map(piece))
      if(!geometry)continue
      let finish=finishes.get(material)
      if(!finish){
        finish=material.clone()
        weatherCoordinates.add(finish)
        finishes.set(material,finish)
      }
      const mesh=new Mesh(geometry,finish)
      mesh.castShadow=mesh.receiveShadow=true
      parent.remove(...parts)
      parent.add(mesh)
    }
  }
}
