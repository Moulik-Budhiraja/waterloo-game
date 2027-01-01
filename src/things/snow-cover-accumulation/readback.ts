import {FloatType,ShaderMaterial,WebGLRenderTarget} from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {graphics} from '../material-library/bridge.ts'
import {sampling} from '../material-library/shader.ts'
import {rainHeight} from '../../shelter.ts'
import {stage} from '../surface-weather-layer/shader.ts'
import type {Context} from '../feature-modules/index.ts'
import type {field} from './field.ts'

// A detached float target, only used by localhost probes outside measured draws.
export function readback(ctx:Context,depth:ReturnType<typeof field>,p:{x:number,y:number,z:number},road:boolean){
  const {air,surfaceStage}=ctx.gfx
  const renderer=graphics.get(ctx.gfx)!.renderer
  const take=(window as unknown as {__take?:{seed:number}}).__take,seed=take?.seed
  const previous=renderer.getRenderTarget()
  const target=new WebGLRenderTarget(1,1,{type:FloatType,depthBuffer:false})
  const material=new ShaderMaterial({
    uniforms:{...surfaceStage.uniforms,roofs:air.roofs,roofCentre:air.roofCentre,hit:{value:[p.x,p.y,p.z]},paved:{value:Number(road)}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:sampling+rainHeight+stage+`
      uniform vec3 hit;
      uniform float paved;
      void main(){
        scRoad=paved;
        vec4 raw=swLayer(hit,1.,hit.xz,0.,vec2(1.e6));
        gl_FragColor=vec4(raw.w,swWeights(raw.x,raw.y,raw.z,raw.w,.5).w,swThrough(hit),roofAt(hit.xz));
      }`
  })
  material.onBeforeCompile=shader=>depth.compile(shader)
  const quad=new FullScreenQuad(material)
  try{
    const values=new Float32Array(4)
    surfaceStage.prepare?.()
    renderer.setRenderTarget(target)
    quad.render(renderer)
    renderer.readRenderTargetPixels(target,0,0,1,1,values)
    const [depthM,weight,through,roof]=values
    return {depthM,weight,through,roof}
  }finally{
    renderer.setRenderTarget(previous)
    quad.dispose();material.dispose();target.dispose()
    if(take&&seed!==undefined)take.seed=seed
  }
}
