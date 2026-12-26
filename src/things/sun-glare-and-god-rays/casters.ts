import * as T from 'three'
import type {Host} from '../exposure-and-tonemapping/binding.ts'

// Use the walking map only when its actual frustum contains the whole
// column and filter. Detached eyes can be well outside that footprint.
type View={eye:T.Vector3,light:T.Vector3,world:T.Matrix4,inverse:T.Matrix4}
export function covers(camera:T.OrthographicCamera,eye:T.Vector3,light:T.Vector3,view?:View){
  const axis=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,2)
  const p=eye.clone().applyMatrix4(camera.matrixWorldInverse)
  if(axis.distanceTo(light)>=.0001)return false
  const margin=(v:T.Vector3)=>Math.min(v.x-camera.left,camera.right-v.x,
    v.y-camera.bottom,camera.top-v.y,-v.z-camera.near,camera.far+v.z)
  if(margin(p)>=33)return true
  if(!view||margin(p)<.8)return false
  // Every normalized 32 m ray ends on or before the 32 m axial plane.
  // The convex hull of its four corners and the eye therefore bounds
  // the full march, including rolled or off-axis perspective projections.
  const transform=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,view.world)
  for(const x of [-1,1])for(const y of [-1,1]){
    const q=new T.Vector3(x,y,0).applyMatrix4(view.inverse)
    if(!(q.z<0)||!(margin(q.multiplyScalar(-32/q.z).applyMatrix4(transform))>=.8))return false
  }
  return true
}
export function casters({renderer,scene,atmosphere}:Host,mesh:T.Mesh){
  // A private shadow camera only. Never install this light in the world.
  const spare=new T.DirectionalLight()
  spare.name='Solar column'
  spare.shadow.mapSize.setScalar(1024)
  Object.assign(spare.shadow.camera,{left:-34,right:34,bottom:-34,top:34,near:.5,far:270})
  const idle=mesh.onBeforeRender
  function prepare(view:View){
    const {eye,light}=view
    const sun=atmosphere.sun
    if(sun.castShadow&&sun.shadow.map&&sun.shadow.autoUpdate&&renderer.shadowMap.enabled&&
      covers(sun.shadow.camera,eye,light,view))return sun.shadow
    spare.position.copy(eye).addScaledVector(light,160)
    spare.target.position.copy(eye)
    spare.updateMatrixWorld();spare.target.updateMatrixWorld()
    spare.shadow.camera.up.set(0,Math.abs(light.y)>.999999?0:1,Math.abs(light.y)>.999999?1:0)
    // Reuse Three's caster traversal including custom depth materials,
    // skinned meshes, instances and leaf alpha tests in a live render state.
    mesh.onBeforeRender=()=>{
      mesh.onBeforeRender=idle
      const shadow=renderer.shadowMap
      const {enabled,needsUpdate}=shadow
      try{
        shadow.enabled=shadow.needsUpdate=true
        shadow.render([spare],scene,meshCamera)
      }finally{shadow.enabled=enabled;shadow.needsUpdate=needsUpdate}
    }
    return spare.shadow
  }
  const meshCamera=new T.Camera()
  return {prepare,reset(){mesh.onBeforeRender=idle},dispose(){spare.dispose()},
    get bytes(){return spare.shadow.map?1024*1024*8:0}}
}
