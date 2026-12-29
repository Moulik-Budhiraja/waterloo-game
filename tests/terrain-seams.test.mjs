import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,MeshLambertMaterial,ShaderLib,Texture} from 'three'
import {Terrain} from '../src/terrain.ts'
import {Graphics} from '../src/graphics.ts'
import {bindMaterial,uniforms} from '../src/things/ambient-light-and-occlusion/shader.ts'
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

test('a tile streamed during a flight shares the lit terrain program through every refit',async()=>{
  const surfaces={take:()=>new BufferGeometry()}
  const terrain=new Terrain({tiles:['0_0','1_0']},{surfaces},new Graphics())
  terrain.image=async()=>new Texture()
  const light=uniforms()
  const shader=m=>{
    const s={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(s)
    return s
  }
  await terrain.load(0,0)
  const a=terrain.tiles.get('0_0').mesh.material
  const clear=seams(surfaces,[root(24,15)])
  const dropA=bindMaterial(a,light,false)
  const key=a.customProgramCacheKey(),first=shader(a)
  assert.equal(first.uniforms.gritCount.value,1)
  assert.equal(first.uniforms.ambientMap,light.ambientMap)

  // A page retires while the plant simulation is paused in the air.
  clear()
  assert.equal(a.customProgramCacheKey(),key)
  assert.equal(first.uniforms.gritCount.value,0)
  await terrain.load(1,0)
  const b=terrain.tiles.get('1_0').mesh.material,dropB=bindMaterial(b,light,false)
  const second=shader(b)
  assert.equal(b.customProgramCacheKey(),key)
  assert.equal(second.fragmentShader,first.fragmentShader)
  assert.equal(second.uniforms.gritCount.value,0)

  const planted=seams(surfaces,[root(260,2)])
  assert.equal(first.uniforms.gritCount.value,0)
  assert.equal(second.uniforms.gritCount.value,1)
  assert.equal(a.customProgramCacheKey(),key)
  assert.equal(b.customProgramCacheKey(),key)
  planted()
  const dense=seams(surfaces,Array.from({length:65},(_,i)=>root(80+i,1)))
  assert.notEqual(a.customProgramCacheKey(),key)
  assert.match(shader(a).fragmentShader,/grit\[128\]/)
  dense()
  assert.equal(a.customProgramCacheKey(),key)
  assert.equal(shader(a).uniforms.ambientMap,light.ambientMap)
  assert.equal(shader(a).fragmentShader,first.fragmentShader)
  dropA();dropB()
  assert.doesNotMatch(a.customProgramCacheKey(),/ambient/)
  terrain.clear()
})
