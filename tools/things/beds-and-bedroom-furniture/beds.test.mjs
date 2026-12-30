import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {station,variants,student,fold} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
const read=k=>JSON.parse(readFileSync('public/assets/things/beds-and-bedroom-furniture/'+k+'/bed.json'))
function setup(k,tidy,c){
 const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
 const b=read(k)
 return {b,...station(api,b,tidy,c)}
}
for(const k of variants)test(k,()=>{
 const s=setup(k),{b}=s
 const points=s.def.data.points
 for(const [i,p] of points.entries()){
  for(const e of p.entry){
   const sign=e.endsWith('west')?-1:1
   for(const [opts,expected] of [[{wall:0},true],[{wall:-.001},false],[{gap:.001},true],[{gap:.002},false],[{gap:-.001},false],[{returning:false},false]])
    assert.equal(s.fit(p.id,{...opts,sign}),expected,JSON.stringify([k,p.id,sign,opts]))
  }
  if(p.id==='upper'){
    assert(s.fit(p.id,{ceiling:2520}));assert(!s.fit(p.id,{ceiling:2519}));assert(!s.fit(p.id,{ladder:false}))
  }
  if(p.id==='lower')assert(s.fit(p.id,{ladder:false}))
  if(p.verb==='sit')continue
  if(p.profiles[0]!=='adult')assert(!s.request('P',p.id))
  if(b.places[i][1]!==461)assert(!s.fit(p.id,{provider:461}))
 }
 s.advanceTo(100)
 for(const [i,p] of points.slice(0,b.places.length).entries())assert(s.request(i?'R2':'P',p.id,p.profiles[0]))
 s.advanceTo(110);assert(!s.request('third',points[0].id,points[0].profiles[0]))
 const low=k==='floor'
 s.advanceTo(low?2440:1990)
 assert.equal(s.inspect().record.occupants.length,b.places.length)
 assert.deepEqual(s.events.filter(e=>e.actor==='P').map(e=>e.time),low?[100,850,1100,1300,1780,2440,2440,2440]:[100,650,850,1330,1990,1990,1990])
 s.advanceTo(low?2600:2200)
 for(const a of s.active.keys())assert(s.exit(a))
 s.advanceTo(low?4640:3690);assert.equal(s.active.size,0);s.release()
})
test('selection, folds and receipt replay',()=>{
 assert.deepEqual([.149,.15].map(d=>student(d)),['floor','single'])
 for(const d of [.149,.15])assert.equal(student(d,true),'high')
 assert.deepEqual([0,1/3,2/3,1].map(fold),[600,250,0,0])
 const s=setup('wide');s.advanceTo(100);assert(s.request('P','west'));s.advanceTo(2200);assert(s.exit('P'))
 s.advanceTo(5000);assert.deepEqual(s.folds,[600,0]);assert(s.make(0,'made'));s.advanceTo(5010);assert(!s.make(0,'made'));assert.deepEqual(s.folds,[0,0]);s.release()
})
test('daybed span',()=>{
 const s=setup('day');s.advanceTo(100);assert(s.request('P','seat-a'));s.advanceTo(900)
 assert(!s.request('R2','centre'));s.advanceTo(1000);assert(s.exit('P'));s.advanceTo(1400)
 assert(s.request('P','centre'));for(const seat of ['seat-a','seat-b'])assert(!s.request('R2',seat));s.release()
})
test('cancel after load releases the contract and a blocked exit holds once',()=>{
 const faults={},s=setup('single',1,faults)
 assert(s.request('P','centre'))
 s.advanceTo(600);faults.blocked=true;s.advanceTo(610)
 assert.deepEqual(s.inspect().record.occupants,[])
 faults.blocked=false;assert(s.request('P','centre'));s.advanceTo(2600)
 assert(s.exit('P'));faults.returning=false;s.advanceTo(4600)
 assert.equal(s.events.filter(e=>e.event==='exitBlocked').length,1)
 assert.deepEqual(s.inspect().record.occupants,['centre'])
 faults.returning=true;s.advanceTo(6090);assert.deepEqual(s.inspect().record.occupants,[]);s.release()
})
