import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BoxGeometry} from 'three'
import {bench,key,fixtures} from './fixtures.mjs'
import {unpack,shells,mipBytes} from './measure.mjs'
import {readAsset,loadLevel,costFor,partsFor,shapesFor,socketsFor,peakCost} from '../../../src/things/asset-pipeline/index.ts'

test('socket, geometry, count, map and schema boundaries',()=>assert.equal(fixtures().length,11))
test('levels stay within the ordinary prop class and match published payloads',()=>{
  const a=bench()
  for(const [level,name] of a.variants[0].outputs.entries()){
    const f=a.files[name]
    assert.equal(unpack(readFileSync('public/assets/things/'+key+'/'+name)).canonical,f.canonical)
    assert.equal(f.triangles,level?148:2558)
    assert(f.contacts.every(c=>Math.abs(c.gap)<=.001))
    assert.equal(a.levels[level].eligible,!level)
  }
  assert.deepEqual(peakCost(a,'yellow'),a.peak.yellow)
  assert.equal(a.peak.yellow.triangles,4*(2558+148*2))
})
test('reader isolates its input and rejects damaged manifests',async()=>{
  const a=bench(),copy=structuredClone(a)
  copy.levels[0].bounds[0]=0
  assert.throws(()=>readAsset(copy),/levels/)
  assert.throws(()=>{a.parts[0].mass=2},TypeError)
  await assert.rejects(loadLevel(a,'unknown',0,new AbortController().signal),/variant/)
  await assert.rejects(loadLevel(a,'yellow',3,new AbortController().signal),/level/)
  await assert.rejects(loadLevel(a,'yellow',0,AbortSignal.abort()),{name:'AbortError'})
})
test('removal and ownership are independent per instance and level',()=>{
  const a=bench(),state={instance:'first',timber:false},other={instance:'second'}
  assert.equal(partsFor(a,state).length,1)
  assert.equal(socketsFor(a,state).length,0)
  assert(shapesFor(a,state).every(s=>s.part==='frame'&&s.instance==='first'))
  assert.equal(socketsFor(a,other).length,3)
  for(const l of [0,1,2]){
    assert.equal(costFor(a,'yellow',l,state,1).triangles,l?124:2278)
    assert.equal(costFor(a,'yellow',l,{...state,present:false},1).triangles,0)
  }
})
test('open, degenerate and out-of-range faces fail independently',()=>{
  for(const [index,pattern] of [[0,/area/],[999,/index/]]){
    const box=new BoxGeometry()
    box.index.setX(1,index)
    assert.throws(()=>shells(box),pattern)
  }
  const box=new BoxGeometry()
  box.setIndex(Array.from(box.index.array).slice(3))
  assert.throws(()=>shells(box),/open boundary/)
})
test('three complete mip chains include the last texel and compressed tail',()=>{
  for(const [side,bc,rgba] of [[512,1048656,4194300],[1024,4194384,16777212],[2048,16777296,67108860]]){
    assert.equal(3*mipBytes(side,side,true),bc)
    assert.equal(3*mipBytes(side,side),rgba)
  }
})

import {samples,reference} from './review.mjs'
import {rotation} from './acceptance.mjs'
import {difference} from './matched.mjs'
test('fixed camera samples include an off-grid endpoint just once',()=>{
  assert.equal(rotation().length,31)
  assert.equal(samples(1.01,2).length,32)
  assert.deepEqual(samples(1.01,2).at(-1),[1.01,2])
  assert.throws(()=>samples(0))
})
test('no fallback or fixture approval in production',()=>{
  for(const entries of [[],[{key:'bench',testOnly:true}],[{key:'bench',withdrawn:true}]]){
    assert.throws(()=>reference(entries,'bench'),{code:'ENOENT'})
  }
})
test('single pixel colour and coverage limits',()=>{
  const pixel=(r,m=255)=>({rgb:[r,0,0,255],mask:[m,0,0,255]})
  assert(difference(pixel(32),pixel(34)).pass)
  assert(!difference(pixel(32),pixel(35)).pass)
  assert(!difference(pixel(32),pixel(32,0)).pass)
  assert(!difference(pixel(32,0),pixel(32,0)).pass)
})
