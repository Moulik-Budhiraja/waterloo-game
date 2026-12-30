import * as T from 'three'
import {pack,shader} from '../night-light-rendering/field.ts'
import {uniforms} from '../night-light-rendering/material.ts'
import {texture} from '../night-light-rendering/renderer.ts'
import type {Source} from '../night-light-rendering/index.ts'
import {header,lighting} from './stage.ts'

// Linear per-quarter readback. Use the same header, field layout, mask,
// power decode and observer as the street shader, without the display lens.
export function packed(renderer:T.WebGLRenderer,s:Source,eye:number[],point:number[],normal:number[]){
  const field=pack([s]),data=texture(field),u=uniforms()
  u.nightData.value=data
  u.nightGrid.value.fromArray(field.grid)
  u.nightCell.value=field.cell
  u.nightHeaders.value=field.headers
  u.nightGate.value=1
  const material=new T.ShaderMaterial({
    uniforms:{...u,wetVisibility:{value:1},P:{value:new T.Vector3().fromArray(point)},
      N:{value:new T.Vector3().fromArray(normal)}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:header+shader+lighting+`
      uniform vec3 P,N;
      void main(){
        wetN=N;wetG=1.;wetJ=1.;wetDX=wetDY=vec3(0.);
        wetFilm=wetF(cameraPosition-P,N);
        int k=4*int(gl_FragCoord.x);
        vec3 rgb=vec3(0.);
        wetLamp(k,false,P,nightRead(k,false),rgb);
        gl_FragColor=vec4(rgb,1.);
      }`
  })
  const geometry=new T.PlaneGeometry(2,2),mesh=new T.Mesh(geometry,material)
  const camera=new T.Camera()
  camera.position.fromArray(eye)
  mesh.frustumCulled=false
  const target=new T.WebGLRenderTarget(field.samples,1,{type:T.FloatType,depthBuffer:false})
  const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  try{
    renderer.setRenderTarget(target)
    renderer.render(mesh,camera)
    const out=new Float32Array(4*field.samples)
    renderer.readRenderTargetPixels(target,0,0,field.samples,1,out)
    if(!out.every(Number.isFinite)||s.samples.some((_,i)=>out[4*i+3]!==1))throw Error('Invalid packed readback')
    return s.samples.map((_,i)=>[...out.subarray(4*i,4*i+3)])
  }finally{
    renderer.setRenderTarget(prior,face,level)
    target.dispose();geometry.dispose();material.dispose();data.dispose()
  }
}
