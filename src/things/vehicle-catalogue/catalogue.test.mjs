import test from 'node:test'
import assert from 'node:assert/strict'
import {build,legacy,digestOf} from './data.ts'
import {digest} from './digest.ts'
import {replay} from './lab.ts'
import {descriptor,bundled} from './index.ts'
import {prices} from '../economy/prices.ts'
import {placements,identity} from '../vehicle-framework/index.ts'

async function probe(){
  const controller=new AbortController()
  const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const market=prices(()=>{},[])
  const {service,save}=await descriptor(bundled).setup({signal:controller.signal,onCleanup(){},
    get:id=>id==='save-state'?store:market})
  return {service,save,controller}
}
test('stable canonical rows and pinned digest',async()=>{
  assert.equal(await digestOf(build(1,legacy().reverse())),digest)
  for(const n of [-1,0,.5,NaN,2**53])assert.throws(()=>build(n,legacy()))
  assert.equal(build(Number.MAX_SAFE_INTEGER,legacy()).release,Number.MAX_SAFE_INTEGER)
})
test('all plaza identifiers preserve the same exact row and frozen definition',async()=>{
  const {service:s,save,controller}=await probe()
  assert.deepEqual(save(),{release:1,digest})
  for(const p of placements){
    const r=s.forLegacy('parked',p.alias)
    assert.equal(s.model(r.id,1),r)
    for(const key of [p.record,p.source,identity(p.source)])assert.equal(s.forLegacy('parked',key),r)
    assert.equal(s.model(r.id,2),null)
    assert.equal(s.binding(r).definition.model,p.model)
    assert.throws(()=>{s.binding(r).definition.places.pop()})
    assert.throws(()=>{r.targets.drive=0})
    assert.equal(s.priceRow(r,'Waterloo','new'),'missing')
    assert.equal(s.priceRow(r,'Cambridge','used'),'missing')
    assert.equal(s.priceRow(r,'Waterloo','used').cents,p.body?2200000:749900)
  }
  assert.equal(s.forLegacy('visitor',placements[0].alias),null)
  assert.equal(s.rows({year:2012,equipment:'front-left',fuel:'petrol'}).length,2)
  assert.equal(s.rows({release:2}).length,0)
  assert.throws(()=>s.rows({bogus:true}))
  controller.abort()
  assert.throws(()=>s.release(),{name:'AbortError'})
})
test('validation and isolated economy',async()=>assert.equal((await replay(2)).price.cents,3800000))
test('reload, protected data, late setup and degraded reads',async()=>assert.equal((await replay(3)).stale,0))
test('production entry passes static feature discovery and boots',async()=>{
  const {catalogSource}=await import('../../../tools/things/feature-modules/catalog.mjs')
  assert.match(catalogSource(),/vehicle-catalogue\/thing\.ts/)
  const {default:item}=await import('./thing.ts')
  const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const {service}=await item.setup({signal:new AbortController().signal,onCleanup(){},
    get:id=>id==='save-state'?store:prices(()=>{},[])})
  assert.equal(service.release().status,'ready')
  assert.equal(service.rows().length,6)
})
