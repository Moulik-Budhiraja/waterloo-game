import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {allowed,describe,validate,prepare,plan} from '../../../src/things/bar-counters-and-taps/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
const root='public/assets/things/bar-counters-and-taps/'
const good={separation:1.6,backing:'solid',aperture:1.128,drain:2.4}
test('all variants fit only approved supports and openings',()=>{
  for(const name of readdirSync(root)){
    const d=describe(JSON.parse(readFileSync(root+name+'/manifest.json')))
    assert.ok(validate(d,good).ok,name)
    assert.ok(d.data.roles.every(p=>p.grams>0))
    assert.equal(d.data.roles.reduce((n,p)=>n+p.grams,0),d.data.dryGrams)
    assert.ok(!validate(d,{...good,aperture:0}).ok)
  }
  for(const change of [{drain:2.401},{aperture:0},{backing:'glass'},{separation:1.599}])
    assert.equal(allowed({...good,...change}),false)
})
test('loaded run retries without grants or duplicate fixtures',async t=>{
  let fail=true
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path),{status:fail&&path.includes('pub-tower/house')?503:200}))
  const controller=new AbortController(),owner=furniture(controller.signal)
  const load=()=>prepare(plan(),controller.signal,0,owner)
  await assert.rejects(load(),/503/)
  fail=false
  const kit=await load()
  assert.equal(kit.triangles,kit.geometry.index.count/3)
  assert.ok(kit.triangles<168000)
  console.log(kit.triangles,kit.geometry.attributes.position.count)
  kit.geometry.dispose()
  controller.abort()
  await assert.rejects(load(),{name:'AbortError'})
})
import {stage} from '../../../src/things/bar-counters-and-taps/qa.ts'
import {Group,Box3,Vector3} from 'three'
test('assembled scale, header pitch and exact moving lip at both stops',async t=>{
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  const room={group:new Group()}
  let closed
  for(const name of ['tower-1','tower-2','tower-3','tower-4','tower-5','tower-6','well','open','mix','corner','rail']){
    const view=await stage(room,name==='open'?'well':name,name==='open')
    try{
      const bounds=new Box3().setFromObject(view.scene,true)
      const size=bounds.getSize(new Vector3())
      assert.ok(Math.abs(size.z-(name==='corner'?.8:1.5))<.00001)
      if(name.startsWith('tower')){
        assert.ok(Math.abs(view.length-.16*Number(name.slice(-1)))<.00001)
        assert.ok(Math.abs(bounds.max.y-1.5)<.00001)
      }
      if(name==='well')closed=view.lip
      if(name==='open')assert.ok(Math.abs(closed-view.lip-.25)<.00001)
    }finally{view.release()}
  }
})
