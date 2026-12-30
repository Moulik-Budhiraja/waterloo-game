import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import type {Aerial} from '../../aerial.ts'
import type {Lens} from '../../lens.ts'

// A moving sheet owns only its geometry. Borrow a second dome instance
// and the current table, restoring the sheet before it can be disposed.
export function flightPass(gfx:Graphics,worlds:WeakSet<T.Scene>){
  const dome=new T.Mesh(gfx.sky.geometry,gfx.sky.material)
  dome.frustumCulled=false
  dome.renderOrder=gfx.sky.renderOrder
  return (view:Aerial,sun:T.DirectionalLight,ambient:T.HemisphereLight,
    lens:Lens,renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,target:T.WebGLRenderTarget|null)=>{
    const {scene}=view
    const {background,fog}=scene
    const sky=view.sky,sunlight=view.sun
    const intensity=sunlight.intensity,fill=sky.intensity
    const color=sunlight.color,high=sky.color,low=sky.groundColor
    sky.color=ambient.color;sky.groundColor=ambient.groundColor;sky.intensity=ambient.intensity
    sunlight.color=sun.color;sunlight.intensity=sun.intensity
    dome.material=gfx.sky.material
    dome.position.copy(camera.position)
    scene.background=null;scene.fog=null
    worlds.add(scene)
    scene.add(dome)
    try{lens.draw(renderer,scene,camera,target)}
    finally{
      scene.remove(dome)
      worlds.delete(scene)
      scene.background=background;scene.fog=fog
      sky.color=high;sky.groundColor=low;sky.intensity=fill
      sunlight.color=color;sunlight.intensity=intensity
    }
  }
}
