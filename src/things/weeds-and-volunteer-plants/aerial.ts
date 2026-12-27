import type {Group,Scene,WebGLRenderer} from 'three'

// Borrow the same live buffers for the second flight layer. Aerial sheets
// are short-lived, so never let one dispose the ground scene's meshes.
export const flightPlants=new WeakMap<WebGLRenderer,Group>()
export function borrow(renderer:WebGLRenderer,scene:Scene){
 const group=flightPlants.get(renderer),parent=group?.parent
 if(!group||!parent||!group.visible)return
 const i=parent.children.indexOf(group)
 scene.add(group)
 return ()=>{
  parent.add(group)
  parent.children.splice(i,0,parent.children.pop()!)
 }
}
