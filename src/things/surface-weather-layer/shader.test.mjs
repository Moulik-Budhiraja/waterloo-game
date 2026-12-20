import assert from 'node:assert/strict'
import test from 'node:test'
import {ShaderLib} from 'three'
import {Graphics} from '../../graphics.ts'
import {Film} from './film.ts'
import {pack} from './render.ts'

test('late and existing materials keep a live uniform table through fallback and rebind',()=>{
  const gfx=new Graphics()
  const early=gfx.material()
  const compile=m=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    return shader
  }
  const binding={report:assert.fail}
  gfx.surfaceStage.set(binding)
  assert.doesNotMatch(compile(early).fragmentShader,/swFilm/)
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const late=gfx.material({})
  const shaders=[early,late].map(compile)
  for(const shader of shaders){
    assert.match(shader.fragmentShader,/swFilm/)
    assert.match(shader.fragmentShader,/swReflect\(swWater\)/)
    assert.match(shader.fragmentShader,/snowpack/)
    assert.equal(shader.uniforms.swStart,gfx.surfaceStage.uniforms.swStart)
  }
  gfx.surfaceStage.set()
  const original=compile(late)
  assert.match(original.fragmentShader,/baseWet=wetness\*outside\*exposure/)
  assert.doesNotMatch(original.fragmentShader,/swFilm/)
  gfx.surfaceStage.set(binding)
  const wet=new Film(0,1),u=gfx.surfaceStage.uniforms
  pack(wet,u.swHistory.value,u.swStart.value)
  assert.equal(original.uniforms.swStart.value[0],1)
  assert.equal(compile(late).uniforms.swStart,original.uniforms.swStart)
  early.dispose();late.dispose()
})
