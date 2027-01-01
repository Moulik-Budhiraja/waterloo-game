import type {WebGLRenderer} from 'three'
import {openMaterials} from './resources.ts'

// Half the programs on the street change when these textures arrive. Draw
// first without them and all of those compile again, in the middle of play.
// So ask early, and give them a moment before the first view. A slow or lost
// pack still arrives during play.
export function startMaterials(renderer:WebGLRenderer,patience=10000){
 const ref=openMaterials(renderer)
 return async()=>{
  let timer:ReturnType<typeof setTimeout>|undefined
  await Promise.race([ref.ready,new Promise<void>(resolve=>{timer=setTimeout(resolve,patience)})])
  clearTimeout(timer)
  ref.release()
 }
}
