import test from 'node:test'
import {readFileSync} from 'node:fs'
import {ages,placements} from './family.mjs'
import {collection} from '../../../src/things/toys-and-kids-items/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
const signal=new AbortController().signal
const service=collection(furniture(signal),createInventory(),signal)
const read=file=>JSON.parse(readFileSync('public'+file))
const prior=globalThis.fetch
globalThis.fetch=async file=>({ok:true,json:()=>read(file)})
try{await service.ready()}finally{globalThis.fetch=prior}
test('household placements',()=>placements(service,read('/assets/things/storage-and-shelving-home/catalogue.json')))
test('age, optional draws and duplicate leases',ages)
import {custody} from './family.mjs'
for(const fault of ['','walk','grant','wrist','pane','floor','late','full','race'])test('custody '+fault,()=>custody(service,fault))
import {breaking} from './family.mjs'
test('leg failure, delayed load and checkpoint',()=>breaking(service))

import assert from 'node:assert/strict'
import {demand} from '../../../src/things/toys-and-kids-items/household.ts'
import {fixture} from '../../../src/things/toys-and-kids-items/index.ts'
const p={unit:'A',city:'Waterloo',occupied:true,people:[{id:'child',age:14}],household:'H',tidiness:1}
const ctx={draw:()=>.999,room:()=>fixture(service.catalogue('pack-l')[0]),available:()=>true,
 slots:()=>['coat','desk','cupboard'].map((key,rank)=>({x:rank,z:0,zone:key,key,rank,path:1,
  enclosed:rank===2,dry:rank!==0,route:true,rest:true,approach:true}))}
test('retain the school pack offsite and respect explicit exclusions',()=>{
 const [pack]=demand(p,ctx.draw)
 const [kept]=service.propose({...p,assigned:{[pack.key]:'school'}},ctx)
 assert.equal(kept.id,'school')
 assert.equal(kept.reason,'retained')
 assert.deepEqual(service.propose({...p,excluded:[pack.key]},ctx),[])
 assert.deepEqual(service.propose({...p,occupied:false},ctx),[])
})
test('prefer dry enclosed storage when tidy and refuse unknown support or access',()=>{
 assert.equal(service.propose(p,ctx)[0].at.zone,'cupboard')
 assert.equal(service.propose({...p,tidiness:0},ctx)[0].at.zone,'desk')
 assert.equal(service.propose(p,{...ctx,slots:()=>ctx.slots().map(s=>({...s,route:undefined}))})[0].reason,'access')
 const room=ctx.room()
 room.support.gap=()=>undefined
 assert.equal(service.propose(p,{...ctx,room:()=>room})[0].reason,'blocked')
})
test('seventh shared animal needs another bay',()=>{
 const people=Array.from({length:7},(_,i)=>({id:String(i),age:1}))
 const list=service.propose({...p,people},{...ctx,room:()=>({...fixture(service.catalogue('animal')[0]),support:{
  id:'shelf',pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:()=>0,ancestors:[]}}),
  slots:(_,k)=>k==='common/0'?[{...ctx.slots()[1],parent:'unit'}]:[]}).filter(r=>r.role==='comfort')
 assert.equal(list.filter(r=>r.at).length,6)
 assert.equal(list.at(-1).reason,'slot')
})
import {cities} from './family.mjs'
test('city demand, unload and durable cross-city transfer',async()=>{
 globalThis.fetch=async file=>({ok:true,json:()=>read(file)})
 try{await cities(service)}finally{globalThis.fetch=prior}
})
test('programme join preserves exclusions and offsite stock without duplication',()=>{
 const key=demand(p,ctx.draw)[0].key
 const run=h=>service.reconcile([h,h],()=>ctx,ctx.draw)[0].pieces.map(r=>r.status)
 assert.deepEqual(run(p),['fulfilled'])
 assert.deepEqual(run({...p,excluded:[key]}),['excluded'])
 assert.deepEqual(run({...p,assigned:{[key]:'away'}}),['retained'])
})
