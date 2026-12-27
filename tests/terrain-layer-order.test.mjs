import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib} from 'three'
import {Graphics} from '../src/graphics.ts'
import {bindMaterials,uniforms} from '../src/things/night-light-rendering/material.ts'
import {binding} from '../src/things/wet-reflections-at-night/stage.ts'
import {bindMaterial,uniforms as ambient} from '../src/things/ambient-light-and-occlusion/shader.ts'

test('terrain samples active layers in order using the full pixel footprint',()=>{
  const gfx=new Graphics(),ground=gfx.material({}),state=binding(gfx)
  const compile=()=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    ground.onBeforeCompile(shader)
    return shader.fragmentShader
  }
  const check=source=>{
    const layers=source.slice(source.indexOf('Finish city=Finish('),source.indexOf('value+=city.colour;'))
    assert.equal(layers.match(/accumulate\(city,/g)?.length,1)
    assert.match(layers,/cityX=dFdx\(p\),cityY=dFdy\(p\)[\s\S]+while\(cityLayers!=0\)/)
    assert.match(layers,/street<=0\.\?0:1.*interlock<=0\.\?0:2.*walkWeight<=0\.\?0:4.*grassWeight<=0\.\?0:8/)
    assert.match(layers,/cityLayers&-cityLayers;\s*cityLayers-=bit;/)
    assert.match(layers,/layer=bit==1\?2:bit==2\?3:bit==4\?0:9;/)
    // A neighbouring pixel can take a different number of iterations.
    // All nested samplers must receive the already computed gradients.
    const calls=source.slice(source.indexOf('uint mlByte('),source.indexOf('outF.wear+=weight;'))
    assert.deepEqual(calls.match(/\b(?:texture\w*|fwidth|dFd[xy])\s*\(/g),['textureGrad(','textureGrad('])
    assert.doesNotMatch(calls,/\bdiscard\b/)
    assert.match(calls,/textureGrad\(mlBase,q,dx,dy\),detail=textureGrad\(mlDetail,q,dx,dy\)/)
  }
  assert.doesNotMatch(compile(),/cityLayers/)
  gfx.finishes.update({pack:{arrays:[null,null]}})
  check(compile())
  bindMaterials(gfx.air,uniforms())
  gfx.surfaceStage.set({report:assert.fail})
  state.live=true
  const restore=bindMaterial(ground,ambient(),true,gfx.air)
  try{
    const surface=compile()
    check(surface)
    assert.match(surface,/swGrain=clamp\(field/)
    assert.match(surface,/wetJoint=seam/)
  }finally{
    restore()
    state.live=false
    gfx.finishes.update()
    assert.doesNotMatch(compile(),/cityLayers/)
    ground.dispose()
  }
})
