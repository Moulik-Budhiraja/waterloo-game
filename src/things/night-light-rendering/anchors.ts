import type {BufferGeometry,Object3D} from 'three'

// Sparse vertex offsets only. The mesh still owns its exact local positions,
// normals, linear colour and UV frame. A box or tube has just one socket.
export const anchors=new WeakMap<BufferGeometry,number[]>()
// A display can mask its placeholder triangles while retaining the same
// vertices. The sockets and the lighting revision still belong to the room.
const originals=new WeakMap<BufferGeometry,number>()
export const socketGeometry=(g:BufferGeometry)=>originals.get(g)??g.id
export function shareSockets(body:BufferGeometry,mask:BufferGeometry){
  const ids=anchors.get(body)
  if(!ids)return
  anchors.set(mask,ids)
  originals.set(mask,socketGeometry(body))
}
export const buildings=new WeakMap<Object3D,number>()
export const socketsByOwner=new WeakMap<Object3D,string>()
export const animated=new WeakMap<Object3D,'stage'|'spill'|'neon'|'crossing'|'cycle'|'spray'|'coach'>()
export function panel(kind:number){
  return kind===3||kind===12||kind===23||kind>=29&&kind<=32||kind===47||
    kind>=90&&kind<=98||kind>=158&&kind<=161||kind===167||kind===169||kind===178
}
