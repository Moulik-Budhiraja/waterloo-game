import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshLambertMaterial} from 'three'
import {seams} from '../src/things/weeds-and-volunteer-plants/seams.ts'

function root(x,z){
  return {x,z,hit:{},path:[[x,z],[x+.18,z+.03],[x+.36,z-.04],[x+.60,z+.02]]}
}
function compile(material){
  const shader={uniforms:{},fragmentShader:'#include <lights_lambert_fragment>'}
  material.onBeforeCompile(shader)
  return shader
}

test('empty and split pavement share one program with independent, live fissure data',()=>{
  const a=new MeshLambertMaterial(),b=new MeshLambertMaterial()
  const previous=shader=>{shader.uniforms.keep={value:17}}
  a.onBeforeCompile=b.onBeforeCompile=previous
  const key=a.customProgramCacheKey()
  const ground={terrain:{tiles:new Map([
    [0,{key:'0_0',mesh:{material:a}}],[1,{key:'1_0',mesh:{material:b}}]
  ])}}
  const clear=seams(ground,[root(70,22),{...root(400,22),hit:null}])
  const first=compile(a),second=compile(b)
  assert.equal(a.customProgramCacheKey(),b.customProgramCacheKey())
  assert.equal(first.fragmentShader,second.fragmentShader)
  assert.equal(first.uniforms.keep.value,17)
  assert.equal(first.uniforms.gritCount.value,1)
  assert.equal(second.uniforms.gritCount.value,0)
  assert.ok(first.uniforms.grit.value instanceof Float32Array)
  assert.deepEqual([...first.uniforms.grit.value.slice(0,2)],[70,22])
  assert.equal(first.uniforms.grit.value.length,4*64)
  clear()
  assert.equal(a.customProgramCacheKey(),key)
  assert.equal(a.onBeforeCompile,previous)
  assert.equal(first.uniforms.gritCount.value,0)

  // Refit without calling the compiler, just like a cached renderer.
  const move=seams(ground,[root(269,20),root(255.9,30)])
  assert.equal(first.uniforms.gritCount.value,1)
  assert.equal(second.uniforms.gritCount.value,2)
  assert.equal(first.uniforms.grit.value[0],Math.fround(255.9))
  assert.equal(second.uniforms.grit.value[0],269)
  move()
  const dense=seams(ground,Array.from({length:65},(_,i)=>root(80+i,1)))
  assert.equal(first.uniforms.grit.value.length,4*128)
  assert.notEqual(a.customProgramCacheKey(),b.customProgramCacheKey())
  assert.match(compile(a).fragmentShader,/grit\[128\]/)
  assert.equal(first.uniforms.gritCount.value,65)
  dense()
  const empty=seams(ground,[])
  assert.equal(a.customProgramCacheKey(),b.customProgramCacheKey())
  assert.equal(first.uniforms.grit.value.length,4*64)
  assert.equal(first.uniforms.gritCount.value,0)
  assert.equal(second.uniforms.gritCount.value,0)
  empty()
})
