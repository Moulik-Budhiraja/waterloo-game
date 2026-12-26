import * as T from 'three'
import {shader,type Uniforms} from '../../../src/things/clouds/shader.ts'
import {screenVertex} from '../../../src/things/sky-and-atmosphere/shader.ts'
import {rgb,type Point,type RGB} from '../../../src/things/sky-and-atmosphere/optics.ts'

export function probe(renderer:T.WebGLRenderer,un:Uniforms){
  const origin={value:new T.Vector3()},direction={value:new T.Vector3()},distance={value:0}
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const material=new T.ShaderMaterial({uniforms:{...un,probeOrigin:origin,probeDir:direction,probeEnd:distance},
    vertexShader:screenVertex,fragmentShader:shader+`
    uniform vec3 probeOrigin,probeDir;
    uniform float probeEnd;
    void main(){gl_FragColor=vapourRay(probeOrigin,probeDir,probeEnd,false);}`,
    depthTest:false,depthWrite:false})
  const mesh=new T.Mesh(geometry,material),camera=new T.OrthographicCamera()
  mesh.frustumCulled=false
  const target=new T.WebGLRenderTarget(1,1,{type:T.FloatType,depthBuffer:false})
  return {read(o:Point,d:RGB,end:number){
    const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
    const data=new Float32Array(4)
    try{
      origin.value.set(o.x,o.y,o.z);direction.value.fromArray(d);distance.value=end
      renderer.setRenderTarget(target)
      renderer.render(mesh,camera)
      renderer.readRenderTargetPixels(target,0,0,1,1,data)
      return {I:rgb(i=>data[i]),T:rgb(()=>data[3])}
    }finally{renderer.setRenderTarget(prior,face,mip)}
  },dispose(){target.dispose();geometry.dispose();material.dispose()}}
}
