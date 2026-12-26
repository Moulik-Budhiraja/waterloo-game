import * as T from 'three'
import {screenVertex} from '../sky-and-atmosphere/shader.ts'
import type {Point} from '../sky-and-atmosphere/optics.ts'
import {shader,type Uniforms} from './shader.ts'

// All mapped roofs end below the lowest natural cloud. Once a descending
// ray crosses 170 m its remaining path to any of those surfaces is empty.
// Cache the complete finite segment on a stereographic lower hemisphere.
export function columns(renderer:T.WebGLRenderer,un:Uniforms){
  const origin={value:new T.Vector3()},map={value:null as T.Texture|null}
  const geometry=new T.BufferGeometry(),camera=new T.OrthographicCamera()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const material=new T.ShaderMaterial({uniforms:{...un,cloudOrigin:origin},vertexShader:screenVertex,
    depthTest:false,depthWrite:false,fragmentShader:shader+`
    uniform vec3 cloudOrigin;
    void main(){
      vec2 uv=(gl_FragCoord.xy-256.)/254.;
      float r=dot(uv,uv);
      vec3 d=vec3(2.*uv.x,r-1.,2.*uv.y)/(1.+r);
      gl_FragColor=vapourRay(cloudOrigin,d,(cloudOrigin.y-170.)/max(.00001,-d.y),false);
    }`})
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  let key='',target:T.WebGLRenderTarget|undefined
  return {map,prepare(p:Point,version:string,low:number){
    if(p.y<=low){map.value=null;key='';return}
    const next=[p.x,p.y,p.z,version].join('/')
    if(key===next)return
    const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
    try{
      target??=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false})
      origin.value.set(p.x,p.y,p.z)
      renderer.setRenderTarget(target)
      renderer.render(mesh,camera)
      map.value=target.texture;key=next
    }finally{renderer.setRenderTarget(prior,face,mip)}
  },dispose(){target?.dispose();geometry.dispose();material.dispose();map.value=null;key=''}}
}
