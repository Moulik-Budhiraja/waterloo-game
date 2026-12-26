import assert from 'node:assert/strict'
import test from 'node:test'
import {ShaderLib} from 'three'
import {Graphics} from '../../graphics.ts'
import {bindMaterials,uniforms} from '../night-light-rendering/material.ts'
import {source,resolve} from '../night-light-rendering/photometry.ts'
import {pack} from '../night-light-rendering/field.ts'
import {binding} from './stage.ts'
import {lamp} from './kernel.ts'
import {mirror,intercept} from '../../../tools/things/wet-reflections-at-night/checks.mjs'

const fixture={id:'ring',key:'ring',face:'lamp',kind:'point',position:{x:0,y:4,z:0},world:'waterloo',
  level:0,rangeM:11.2,candela:357.51832,kelvin:3000,evidence:{position:'test'}}
test('expanded lamp bins preserve diffuse range and omit other faces',()=>{
  const head=source('air',fixture,1)
  const field=pack([head])
  assert.deepEqual(field.grid.slice(0,2),[-24,-24])
  assert(field.data[13]<0)
  assert(Math.abs(field.data[3]-11.2**2)<.0001)
  assert.equal(resolve([head],{x:15,y:0,z:0}).lux,0)
  for(const face of ['head','window','signal','sign','bulb',undefined]){
    const other=source('other',{...fixture,face},1)
    assert.equal(lamp(other),false)
    assert.equal(pack([other]).grid[0],-11.2)
  }
})
test('slopes keep the mirror intercept on the receiver',()=>{
  const hit={point:[-5,1,3],normal:[0,.8,.6]},eye=[-2,3,5]
  const L=mirror(hit,eye)
  for(const [i,value] of intercept(hit,eye,L).entries())assert(Math.abs(value-hit.point[i])<1e-10)
})
test('only coated field shaders bind once and preserve the fallback',()=>{
  const gfx=new Graphics(),state=binding(gfx)
  const ground=gfx.material({}),wall=gfx.material()
  const compile=m=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    return shader.fragmentShader
  }
  bindMaterials(gfx.air,uniforms())
  state.live=true
  assert(!compile(ground).includes('#define WET_STREET'))
  gfx.surfaceStage.set({report:assert.fail})
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const shader=compile(ground)
  assert(shader.includes('#define WET_STREET'))
  assert(shader.includes('wetJ=wetActive'))
  assert(shader.includes('wetJoint=seam'))
  assert(shader.includes('wetFilm*wetFace'))
  assert.equal(shader.match(/outgoingLight\+=nightLocal/g).length,1)
  assert(!compile(wall).includes('#define WET_STREET'))
  assert.equal(state.bound.size,1)
  state.live=false
  assert(!compile(ground).includes('#define WET_STREET'))
  ground.dispose();wall.dispose()
  assert.equal(state.materials.size,0)
})
