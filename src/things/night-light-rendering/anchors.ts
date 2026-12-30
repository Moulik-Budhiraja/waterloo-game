import type {BufferGeometry,Object3D} from 'three'

// A lamp can be registered after its mesh is already in the scene.
export let lampRevision=0
class Registrations<K extends object,V> extends WeakMap<K,V>{
  set(key:K,value:V){
    // Cycles renew the same registration every draw. Only membership
    // changes affect the list. The collector reads the current value.
    const added=!super.has(key)
    super.set(key,value)
    if(added)lampRevision++
    return this
  }
  delete(key:K){
    if(!super.delete(key))return false
    lampRevision++
    return true
  }
}

// Sparse vertex offsets only. The mesh still owns its exact local positions,
// normals, linear colour and UV frame. A box or tube has just one socket.
export const anchors=new Registrations<BufferGeometry,number[]>()
export const buildings=new WeakMap<Object3D,number>()
export const socketsByOwner=new WeakMap<Object3D,string>()
export const animated=new Registrations<Object3D,'stage'|'spill'|'neon'|'crossing'|'cycle'|'spray'|'coach'>()
export function panel(kind:number){
  return kind===3||kind===12||kind===23||kind>=29&&kind<=32||kind===47||
    kind>=90&&kind<=98||kind>=158&&kind<=161||kind===167||kind===169||kind===178
}
