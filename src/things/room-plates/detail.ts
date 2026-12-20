import {LOD,Vector3,type WebGLRenderer} from 'three'
import {samples} from './qualified.ts'

// Select once at the render boundary, in the local axes of the fixed plate.
// Never interpolate between two tested bearings or two printed variants.
export function placement(opening:string,renderer:WebGLRenderer){
  const lod=new LOD()
  const eye=new Vector3()
  const measured=samples[opening]??[]
  lod.update=camera=>{
    const {width,height}=renderer.domElement
    let medium=false
    if(lod.children.length===2&&width===1440&&height===900&&renderer.getPixelRatio()===1){
      eye.setFromMatrixPosition(camera.matrixWorld)
      lod.worldToLocal(eye)
      const length=eye.length()
      const px=.24*height*.5*camera.projectionMatrix.elements[5]/length
      eye.normalize()
      medium=measured.some(([limit,n,u,r])=>px<=limit+1e-6&&
        Math.max(Math.abs(eye.z-n),Math.abs(eye.y-u),Math.abs(eye.x-r))<1e-6)
    }
    lod.children[0].visible=!medium
    if(lod.children[1])lod.children[1].visible=medium
  }
  return lod
}
