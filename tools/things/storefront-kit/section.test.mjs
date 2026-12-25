import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {readAsset,partsFor,shapesFor,socketsFor,costFor,loadLevel} from '../../../src/things/asset-pipeline/index.ts'
import {contact,hours,panes,fixed,moving,key,mounts} from '../../../src/things/storefront-kit/index.ts'
import manifest from '../../../public/assets/things/storefront-kit/lester/manifest.json' with {type:'json'}
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' != '))
test('Blender export, hashes, pipeline shapes and sockets',async()=>{
  const asset=readAsset(manifest),state={instance:key}
  const ids=[...fixed,...moving].map(p=>p.id)
  assert.deepEqual(partsFor(asset,state).map(p=>p.id).sort(),ids.sort())
  assert.equal(shapesFor(asset,state).length,ids.length)
  assert.deepEqual(socketsFor(asset,state).map(p=>p.part).sort(),['band',mounts.hours])
  assert.equal(socketsFor(asset,{...state,removed:[mounts.hours]}).length,1)
  assert(costFor(asset,'silver',0,state,1).triangles<8000)
  const original=global.fetch
  try{
    global.fetch=async path=>new Response(readFileSync('public'+path))
    for(const level of [0,1,2]){
      const handle=await loadLevel(asset,'silver',level,new AbortController().signal)
      assert.equal(handle.parts.size,ids.length)
      handle.release();handle.release()
    }
  }finally{global.fetch=original}
})
test('sign seating, light eligibility and permission',()=>{
  near(mounts.case.center[2]-mounts.case.size[2]/2-.275,.005)
  assert.equal(hours(panes,true).id,'bay3')
  assert.equal(hours(panes,false),undefined)
  const field=(w,x)=>({id:String(w),center:[x,1.45,0],size:[w,1,.024]})
  for(const order of [[1,2],[2,1]])assert.equal(hours([field(.399,order[0]),field(.4,order[1])],true,0).id,'0.4')
  assert.equal(hours([field(.4,1),field(.4,-1)],true,0).center[0],-1)
})
test('ray contacts in both directions and empty fully open portal',()=>{
  for(const side of [-1,1]){
    const cast=(x,y,q=0)=>contact(x,y,side*2,-side*2,-q*1.531).hit
    for(const p of panes)assert.equal(cast(...p.center.slice(0,2)),p.id)
    for(const p of fixed)assert(cast(...p.center.slice(0,2)))
    for(const x of [2.013185,3.274185]){
      const s=x<2.64?-1:1
      assert.match(cast(x+s*.001,1.6),/^post/)
      assert.equal(cast(x-s*.001,1.6,0).startsWith('leaf-'),true)
    }
    assert.equal(cast(2.643685,1.6),'leaf-pane')
    assert.equal(cast(2.643685,1.6,1),undefined)
    assert.equal(cast(2.643685,2.285,1),'header')
    assert.equal(cast(2.643685,2.283,1),undefined)
  }
})
