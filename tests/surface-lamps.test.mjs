import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib} from 'three'
import {Graphics} from '../src/graphics.ts'
import {bindMaterials,uniforms} from '../src/things/night-light-rendering/material.ts'

test('lit signal faces leave the legacy phase array out of the indoor fragment uniform budget',()=>{
  const gfx=new Graphics(),material=gfx.material(undefined,{uniforms:{}})
  function source(){
    const shader={...ShaderLib.lambert,uniforms:{}}
    material.onBeforeCompile(shader)
    return shader.fragmentShader
  }
  const legacy=source()
  assert.doesNotMatch(legacy,/#define NIGHT_LIGHTS/)
  assert.match(legacy,/#ifndef NIGHT_LIGHTS\s+uniform float junctionLens\[198\];\s+#endif/)
  assert.match(legacy,/float bound=junctionLens\[int\(floor\(code\*\.25\)\)-1\];/)
  bindMaterials(gfx.air,uniforms())
  const lit=source()
  assert.match(lit,/#define NIGHT_LIGHTS[\s\S]*#ifndef NIGHT_LIGHTS\s+uniform float junctionLens/)
  assert.match(lit,/#ifdef NIGHT_LIGHTS\s+float lit=faceLamp.a;\s+#else[^#]*junctionLens\[[^#]*#endif/)
  assert.equal(lit.match(/junctionLens\[/g)?.length,2)
  bindMaterials(gfx.air)
  assert.equal(source(),legacy)
})

test('every luminous finish shares a lookup with its original emitter and reach',()=>{
  const gfx=new Graphics(),material=gfx.material()
  const compile=()=>{
    const s={...ShaderLib.lambert,uniforms:{}}
    material.onBeforeCompile(s)
    return s.fragmentShader
  }
  const day=compile()
  assert.match(day,/return twilight\*occupied;/)
  bindMaterials(gfx.air,uniforms())
  const s=compile()
  assert.match(s,/#define NIGHT_LIGHTS/)
  assert.equal(s.match(/faceLamp=surfaceLens\(vPoint,m\)/g)?.length,1)
  assert.equal(s.match(/nightLenses\(p,tag,radius,m==145\.\?\.95:0\.,head,marker\)/g)?.length,1)
  assert.doesNotMatch(s,/nightWindow\(vPoint|nightFace\(/)
  // Keep all window types, including the seeded treatment on distant pages.
  assert.match(s,/m==3\.\|\|m==12\.\|\|m==47\.\|\|\(m>=29\.&&m<=32\.\)\|\|\(m>=90\.&&m<=98\.\)\|\|\(m>=158\.&&m<=161\.\)/)
  assert.match(s,/nightArea\.zw\)\)\)return vec4\(0\.,0\.,0\.,-1\.\);\s*tag=2;radius=3\.5;/)
  assert.match(s,/if\(lens\.a<0\.\)return nightGate\*occupied;\s*return occupied>0\.\?lens\.a:0\.;/)
  const finishes={}
  for(const [,condition,tag,radius] of s.matchAll(/else if\(([^)]*)\)\{tag=(\d+);radius=([\d.]+);\}/g)){
    for(const [,id] of condition.matchAll(/m==(\d+)\./g))finishes[id]=[+tag,+radius]
  }
  assert.deepEqual(finishes,{
    8:[1,3.5],23:[7,2],144:[3,.18],145:[0,1],167:[7,5],169:[7,5],175:[0,1],177:[0,1],178:[7,2]
  })
  assert.doesNotMatch(s,/nightLens\(vPoint,(?:4|5),/)
  assert.match(s,/if\(m==145\.\)lamp.rgb=max\(max\(head,marker\),lamp.rgb\);/)
  assert.match(s,/totalEmissiveRadiance\+=faceLamp.rgb\*2.53;/)
  bindMaterials(gfx.air)
  assert.equal(compile(),day)
})
