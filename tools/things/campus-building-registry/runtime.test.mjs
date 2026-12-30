import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createService} from '../../../src/things/placement-data/service.ts'
import {loadHeader,directory} from '../../../src/things/campus-building-registry/directory.ts'
import {owner,display} from '../../../src/things/campus-building-registry/identity.ts'
import {area,interruption} from './probe.mjs'
import {crossing,expanded} from './fixtures.mjs'
import {pack,verifyPack} from './pack.mjs'

async function fixture(t,input){
 const dir=fs.mkdtempSync(join(tmpdir(),'campus-qa-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const api=await pack(dir,dir,input)
 const requests=[]
 t.mock.method(globalThis,'fetch',url=>{
  const bytes=fs.readFileSync(join(dir,url))
  requests.push([url,bytes.length])
  return Promise.resolve(new Response(bytes))
 })
 const ctrl=new AbortController()
 const placements=createService({signal:ctrl.signal})
 for(const name of ['places','entrances'])placements.register(owner,name)
 const header=await loadHeader(ctrl.signal)
 const remote=directory(header,ctrl.signal)
 t.after(()=>ctrl.abort())
 return {dir,api,placements,header,remote,requests}
}
test('crossing, level filtering, rollback and final removal',async t=>{
 const {placements,header}=await fixture(t,crossing())
 await area(placements,header)
 assert(placements.inspect().every(l=>!l.cells.length&&!l.readers))
})
test('shared requests, both abort orders, recovery and obsolete completions',async t=>{
 const {placements,header}=await fixture(t)
 await interruption(placements,header)
 assert(placements.inspect().every(l=>!l.cells.length&&!l.readers))
})
test('verified controls, direct remote IDs, empty posting and ranked offline parity',async t=>{
 const {api,remote,requests}=await fixture(t)
 for(const [code,x,z,building,stories,levels] of [['PHR',3477.94,1905.87,2084479,9,10],['IHB',3462.73,1965.42,2084473,3,4],['IA',3292.19,2026.90,2013863,null,0]]){
  const n=requests.length,r=(await remote.resolve(code)).record
  assert.equal(requests.length-n,1)
  assert.deepEqual(r.anchor,[x,z])
  assert.deepEqual([r.floorCount,r.municipal.BUILDINGID,r.levelIds.length],[stories,building,levels])
  assert.equal(api.byFootprint('kitchener',building).id,r.id)
  assert(api.inArea([x,z,x+.01,z+.01]).some(a=>a.id===r.id))
  assert.deepEqual((await remote.lookup(r.id)).record,r)
  assert(Object.isFrozen(r.anchor))
 }
 for(const s of [' e7 ','PSE','Engineering 7','HLTH','EXP','St. Paul’s University College','REV','School of Pharmacy','Arts Quad','NO-SUCH-CODE']){
  const r=await remote.resolve(s),offline=api.resolve(s)
  assert.deepEqual([r.status,r.record?.id],[offline.status,offline.record?.id])
  if(r.record)assert.deepEqual(display(r.record,'0013C'),api.display(offline.record,'0013C'))
 }
 assert.equal((await remote.resolve('BMH',{kind:'building'})).record.id,api.bySource(95).id)
 assert.equal((await remote.resolve('MC',{savedId:api.bySource(317).id})).record.code,'PSE')
 assert.equal((await remote.resolve('REV')).record.members.length,25)
 await assert.rejects(remote.resolve('  '),/empty/)
 assert.equal(remote.pending(),0)
})
test('expanded directory is addressable and public release matches source',async t=>{
 const {remote,dir}=await fixture(t,expanded())
 assert.equal((await remote.resolve('COPY-IA')).record.anchor[0],3292.19+32768)
 await verifyPack('public',dir)
})

test('every non-excluded ID and exact name agrees with the offline release',async t=>{
 const {api,remote,requests}=await fixture(t)
 const keys=new Set()
 for(const r of api.data.directory){
  const hit=await remote.lookup(r.id)
  if(r.status==='excluded'){
   assert.equal(hit.status,'missing')
   continue
  }
  assert.equal(hit.record.id,r.id)
  assert.deepEqual(display(hit.record),api.display(r))
  for(const name of [r.name,r.short,r.code,...r.formerCodes??[],...r.formerNames??[],...r.aliases??[]])
   if(name)keys.add(name)
 }
 const ids=r=>[r.status,r.record?.id,r.candidates?.map(c=>c.id)]
 for(const key of keys)assert.deepEqual(ids(await remote.resolve(key)),ids(api.resolve(key)),key)
 assert(requests.every(([,bytes])=>bytes<=65536))
 assert.equal(remote.pending(),0)
})

test('staging defers reads, queued cancellation issues no request, stop drains the serial queue',async t=>{
 const {header}=await fixture(t)
 const ctrl=new AbortController(),a=new AbortController(),b=new AbortController()
 const started=Promise.withResolvers(),held=Promise.withResolvers()
 let count=0
 const api=directory(header,ctrl.signal,async(url,{signal})=>{
  count++
  started.resolve(signal)
  return held.promise
 })
 api.begin()
 const one=api.resolve('PHR',{},a.signal),two=api.resolve('IA',{},b.signal)
 assert.equal(api.pending(),2)
 b.abort()
 await assert.rejects(two,{name:'AbortError'})
 assert.equal(count,0)
 api.end()
 const active=await started.promise
 const three=api.resolve('IHB')
 ctrl.abort()
 await Promise.all([one,three].map(p=>assert.rejects(p,{name:'AbortError'})))
 assert(active.aborted)
 assert.equal(api.pending(),0)
 assert.equal(count,1)
 held.reject(Error('cancelled transport'))
})
