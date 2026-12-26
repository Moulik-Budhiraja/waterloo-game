import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
import {createResidents} from '../../../src/things/resident-model/index.ts'
import {personalities} from '../../../src/things/personality-traits/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {coverage,programme} from '../../../src/things/hobby-and-sports-gear-home/programme.ts'
import {trials} from '../../../src/things/hobby-and-sports-gear-home/coverage-trials.ts'
import {install,item} from '../../../src/things/hobby-and-sports-gear-home/index.ts'
const data=key=>JSON.parse(readFileSync('public/assets/'+key+'.json'))
const f=furniture(new AbortController().signal),defs=install(f,data('things/'+item+'/catalogue'))
const room={city:'Waterloo',household:'a',unit:'1',seed:421,preview:a=>a.map(()=>[0,0,0])}
const run=(hobbies,options={})=>programme({...room,people:[{id:'a',age:20,hobbies}],...options},defs)
test('both linked households, both cities, storage, draws and every role',()=>{
  const r=createResidents(1023,data('population'))
  const service=coverage(r,personalities(r).service,createInventory(),()=>defs)
  const storage=HomeStorage(f,data('things/storage-and-shelving-home/catalogue'))
  const {results}=trials(service,f,storage,{219956329:'Waterloo',565144326:'Waterloo'})
  assert.equal(results[0].actual.totals.rod['missing provider'],1)
  assert.equal(results[1].actual.rows.length,0)
})
test('one compatible pair per person, no partial kits or implicit practices',()=>{
  assert.equal(run(['shinny','hockey','ice skating']).length,4)
  assert.equal(run(['half-finished knitting','hockey poster']).length,0)
  assert.equal(run([],{people:[{id:'b',age:12,hobbies:['chess']}]}).length,0)
  assert(run(['hockey'],{preview:()=>[[0,0,0]]}).every(r=>r.status==='unmet'))
  assert.equal(run(['garage band'],{draw:0,preview:a=>a.length===2?'unmet':[[0,0,0]]})[0].role,'keyboard')
  assert.deepEqual(run(['sewing','yoga']),run(['yoga','sewing']))
})
test('Inventory original away from home suppresses a second issue',()=>{
  const inventory=createInventory(),r=createResidents(1023,data('population'))
  const service=coverage(r,personalities(r).service,inventory,()=>defs)
  const home={...room,people:[{id:'R',age:22,hobbies:['fishing']}]}
  const [row]=service.programme(home)
  const d=defs.find(d=>d.asset.model===row.model)
  inventory.register(item,1,{units:[{key:row.key,owner:'R',place:{anchor:'away',offsite:true},def:{kind:'rod',size:d.data.size,mass:d.data.dryGrams}}]})
  const [saved]=service.programme(home)
  assert.equal(saved.status,'existing')
  assert.equal(saved.present,false)
  assert.equal(service.audit('Waterloo',[home,home]).totals.rod.issued,1)
})
test('an issued layout stays pinned across a change of interests',()=>{
  const boxes=run(['chess'])
  const stock=Object.fromEntries(boxes.map((a,i)=>[a.key,{id:'game'+i,model:a.model,present:true,insert:true,common:true,compatible:true}]))
  assert.deepEqual(run(['board game nights'],{stock}).map(a=>a.model),boxes.map(a=>a.model))
})
test('retaining full detail for all 224 instances fits both pass budgets',async()=>{
  const {model}=await import('../../../src/things/hobby-and-sports-gear-home/render.ts')
  const original=globalThis.fetch
  globalThis.fetch=async url=>new Response(readFileSync('public'+url))
  try{
    const totals=[0,0,0]
    for(const def of defs)for(const level of [0,1,2]){
      const h=await model(def,{pack:{arrays:[]},attach:()=>()=>{}},new AbortController().signal,0,0,'clean',level)
      try{
        assert.equal(h.cost.textureBytes,0)
        assert.equal(h.mesh.geometry.index.count/3,h.cost.triangles)
        totals[level]+=h.cost.triangles
      }finally{h.release()}
    }
    assert.equal(defs.length,32)
    assert(7*totals[0]+2<=224000)
    assert(totals[0]+2*totals[1]+4*totals[2]+2<=224000)
  }finally{globalThis.fetch=original}
})
test('stage in the first authorized dry bay, with working power and a return route',async()=>{
  const {allocation}=await import('../../../src/things/hobby-and-sports-gear-home/allocation.ts')
  const {room:stage,origin}=await import('../../../src/things/hobby-and-sports-gear-home/index.ts')
  const bay=(kind,x,patch={})=>({id:kind,kind,beneficiary:'a',inspect:items=>items.map(a=>({
    room:stage(a.definition),pose:origin,world:[x,0,0],rating:20000,dry:true,allowed:true,returnPath:true,...patch
  }))})
  const preview=allocation(f,[bay('utility',3),bay('garage',2),bay('entry',1,{returnPath:false})])
  assert.deepEqual(run(['fishing'],{preview})[0].pose,[2,0,0])
  assert.equal(run(['fishing'],{preview:allocation(f,[bay('entry',0,{allowed:false})])})[0].status,'denied')
  for(const watts of [14,15,79,80]){
    const preview=allocation(f,[bay('hobby',0,{power:{watts,connected:true,cable:2000,bend:25}})])
    for(const [role,limit] of [['keyboard',15],['sewing',80]])
      assert.equal(run([role],{preview})[0].status,watts>=limit?'proposed':'unmet')
  }
})
