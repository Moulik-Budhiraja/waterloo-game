import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {supply} from './furniture.ts'
import {URL_BASE} from './graphics.ts'

// Blender keeps the moving, breakable and combustible parts separate. Rooms
// draw them together, with one instanced call for every fountain on a floor.
export function fountainShape(root:T.Object3D){
  const pieces:T.BufferGeometry[]=[]
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const g=new T.BufferGeometry(),from=o.geometry as T.BufferGeometry
    const tone=from.getAttribute('color'),kind=from.getAttribute('_surface')
    const rgb=new Float32Array(tone.count*3),surface=new Uint8Array(tone.count)
    for(let i=0;i<tone.count;i++){
      rgb.set([tone.getX(i),tone.getY(i),tone.getZ(i)],i*3)
      surface[i]=Math.round(kind.getX(i))
    }
    for(const key of ['position','normal','uv'])g.setAttribute(key,from.getAttribute(key).clone())
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    g.setAttribute('surface',new T.BufferAttribute(surface,1))
    g.setIndex(from.getIndex()!.clone())
    pieces.push(g.applyMatrix4(o.matrixWorld))
  })
  const shape=mergeGeometries(pieces)
  shape.computeBoundingSphere()
  return shape
}
// The lobby chair and table in Porter, with one instanced call for each.
export async function loadLounge(){
  try{
    const {scene}=await new GLTFLoader().loadAsync(URL_BASE+'lounge-seating.glb')
    for(const [part,name] of [['Chair','seat-tub'],['Table','table-lounge']])
      supply(name,fountainShape(scene.getObjectByName(part)!))
  }catch(error){console.warn('Could not load the lounge seating',error)}
}
export async function loadFountain(){
  try{
    const {scene}=await new GLTFLoader().loadAsync(URL_BASE+'fountain.glb')
    supply('fountain',fountainShape(scene))
  }catch(error){console.warn('Could not load the drinking fountain',error)}
}
