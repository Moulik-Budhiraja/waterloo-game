import {BufferAttribute,Color,InstancedMesh,type BufferGeometry,type Material} from 'three'

const furniture=new Set([0,2,6,7,8,9,10,11,13,14,15,17,18,19,20,21,22,23,169,175,177,178,179,191])
export function furnitureFinish(shape:BufferGeometry){
  const a=shape.attributes.surface
  if(!(a instanceof BufferAttribute)||a.itemSize!==1||a.normalized||!(a.array instanceof Uint8Array))return false
  for(const code of a.array)if(!furniture.has(code))return false
  return true
}

const fixtures=new WeakMap<Material,Material>()
const white=new Color()

// Most outdoor models repeat the same small set of finishes as the
// furniture. Keep signs, custom materials and unknown finishes intact.
export function registerFixtures(walls:Material,short:Material){
  fixtures.set(walls,short)
  fixtures.set(short,short)
}

export function fixtureInstances(shape:BufferGeometry,material:Material|Material[],count:number){
  const short=Array.isArray(material)?undefined:fixtures.get(material)
  if(!count||!short||!furnitureFinish(shape))return new InstancedMesh(shape,material,count)
  const mesh=new InstancedMesh(shape,short,count)
  // Share the tinted program. The first write initializes every row
  // to white, including spare rows in pools that grow during play.
  mesh.setColorAt(0,white)
  return mesh
}
