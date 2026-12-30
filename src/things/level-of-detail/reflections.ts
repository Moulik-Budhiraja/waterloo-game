import type {Camera} from 'three'
import type {Reflector} from 'three/examples/jsm/objects/Reflector.js'

// Both Engineering mirrors can be visible through each other. Sampling the
// peer's last texture makes the result depend on the previous camera pose.
// Three hides the active plane during its draw. Allow just the other plane
// to refresh, at its original resolution, with no third bounce.
const active=new WeakMap<Camera,Camera>()
export function courtReflection(plane:Reflector,main:Camera){
  const draw=plane.onBeforeRender
  plane.onBeforeRender=function(...args){
    const camera=args[2]
    if(camera===main){
      active.set(plane.camera,main)
      try{draw.apply(plane,args)}finally{active.delete(plane.camera)}
    }else if(active.get(camera)===main&&camera!==plane.camera){
      // The first bounce installed an oblique near plane. Reflector needs
      // the original projection when computing the second clipping plane.
      const eye=camera.clone()
      eye.projectionMatrix.copy(main.projectionMatrix)
      eye.projectionMatrixInverse.copy(main.projectionMatrixInverse)
      args[2]=eye
      draw.apply(plane,args)
    }
  }
}
