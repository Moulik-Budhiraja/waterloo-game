import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as drain} from 'node:timers/promises'
import {checkpoints} from '../../../src/things/feature-modules/storage.ts'
import {accepts} from '../../../src/things/sofas-and-armchairs/history.ts'
import {programmes,furnished} from '../../../src/things/sofas-and-armchairs/room.ts'
import {plan,finish} from '../../../src/things/sofas-and-armchairs/demand.ts'
import {streaming} from '../../../src/things/sofas-and-armchairs/stream.ts'
import {verify} from './verify.mjs'

test('9. isolated issued requests, cross-tile deduplication, accessible seats',()=>{
 const {api,owner:s,tile,dispose}=programmes()
 const handles=tile().map(v=>v.handle)
 tile().forEach(({handle},i)=>assert.equal(handle,handles[i]))
 for(const city of ['Waterloo','Kitchener']){
  const a=s.audit(city)
  console.log(JSON.stringify(a))
  assert.deepEqual([a.units,a.roots,a.filled,a.places],city==='Waterloo'?[1,3,3,5]:[1,1,1,3])
 }
 const {id}=handles[0]
 assert.deepEqual(s.crevices(id,'player').map(v=>v.free),[true,true])
 const r=api.reserve({id,actor:'player',producer:'soft-seating',operation:'one',target:'bay1',expected:s.read(id,'player').revision},
  {profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true})
 assert(r.ok,r.reason)
 assert.deepEqual(s.crevices(id,'player').map(v=>v.free),[false,false])
 assert.equal(s.display('floral').tag.id,'tag')
 api.release(r.token,'cancel')
 handles.forEach(s.release)
 assert.equal(s.stats().roots,0);assert.equal(s.audit('Waterloo').places,5)
 dispose();verify(2)
})
test('9. half-open draws, constrained backtracking and convertible',()=>{
 assert.deepEqual([.249,.25,.85].map(n=>finish('wing',2,()=>n).stock),['reused','standard','premium'])
 assert.deepEqual([0,.05,.4].map(n=>finish('wing',2,k=>k==='wear'?n:0).wear),[0,8,16])
 assert.deepEqual(plan(5,()=>0,g=>g.length===1||g[0]==='track'),['track','loveseat'])
 assert.deepEqual(plan(3,()=>0,()=>true,true),['futon','wing'])
 assert.equal(plan(1,()=>0,()=>true,true),undefined)
})
test('10. active timeout, occupied predecessor, late resolution, rejection, retry and disposal',async()=>{
 const s=streaming(),events=[],b=furnished('track',()=>[]),m=b.motion
 const off=s.on(e=>events.push(e.reason))
 let allocations=0,commits=0
 const loan=()=>{allocations++;return {release(){allocations--}}}
 const stage=(decode=async()=>loan(),materials=async()=>true)=>s.stage(b.id,{decode,materials,clear:()=>!b.read().occupants.length,commit(){commits++}})
 stage();await drain()
 assert(m.begin('resident','bay1'));m.advance(750)
 const old=Promise.withResolvers(),obsolete=Promise.withResolvers()
 stage(()=>old.promise);await drain();s.advance(44999)
 assert.deepEqual(events,['ready']);s.advance(1)
 assert.deepEqual(b.read().occupants,['bay1']);assert.equal(events.at(-1),'timeout')
 stage();await drain();assert.equal(commits,1)
 m.interrupt('resident');m.advance(350);s.advance(350)
 assert.equal(commits,2);assert.equal(allocations,1)
 stage(()=>obsolete.promise);await drain();s.advance(45000)
 old.resolve(loan());obsolete.reject(Error('late'));await drain()
 assert.equal(allocations,1);assert.equal(commits,2)
 let attempts=0
 stage(undefined,async()=>{attempts++;return false});await drain()
 for(const ms of [8000,2000,7999]){s.advance(ms);await drain()}
 assert.equal(s.stats().pending,1);s.advance(1);assert.equal(attempts,2)
 assert.equal(events.at(-1),'materials failed');assert.equal(allocations,1)
 assert.equal(m.snapshot().events.filter(e=>e.event==='contact').length,1)
 s.evict(b.id)
 for(let i=0;i<10;i++){stage();await drain();s.evict(b.id);assert.equal(allocations,0)}
 off();s.dispose();assert.deepEqual(s.stats(),{pending:0,loaded:0,listeners:0});b.dispose()
})
test('10. actual checkpoint guard, denied write, future bytes, partial stroke',()=>{
 let bytes,deny=true
 const store={read:()=>bytes,write:(_,data)=>{if(deny)throw Error('denied');bytes=data}}
 const item={id:'sofas-and-armchairs',version:1,accepts}
 const open=checkpoints(store),slot=open(item,()=>{})
 const b=furnished('futon',()=>[])
 b.receipt({kind:'tea',serial:1,amount:50,part:'pad0'})
 assert(b.motion.begin('player','operate'));b.motion.advance(650);b.motion.interrupt('player')
 const saved=b.checkpoint();b.dispose()
 assert.throws(()=>slot.write(saved.history),/denied/)
 deny=false;slot.write(saved.history)
 const history=checkpoints(store)(item,()=>{}).saved
 const next=furnished('futon',()=>[],{...saved,history})
 assert.equal(next.history().marks.length,1);assert.equal(next.motion.snapshot().joint.slide,215)
 assert.equal(next.collision().front,700);assert.deepEqual(next.read().available,['operate']);next.dispose()
 const future=bytes={version:2,data:'different'}
 checkpoints(store)(item,()=>{}).write(history);assert.equal(bytes,future)
})

import {layout} from '../../../src/things/tables-and-chairs-home/layout.ts'
import {design} from '../../../src/things/tables-and-chairs-home/catalogue.ts'
import {fixture} from '../../../src/things/sofas-and-armchairs/room.ts'
import {box} from '../../../src/things/sofas-and-armchairs/index.ts'
test('9. installed HomeTables lounge proposals need both front and end adjustments',()=>{
 const demo=programmes()
 const tables=layout({kind:'lounge'}).pieces.map(p=>{
  const [w,h,d]=design(p.name,p.era).size
  return box(p.name.split('-')[1]+p.id,p.x,p.z,p.dir?w:d,p.dir?d:w,h)
 })
 const q=fixture('track'),adjusted=structuredClone(tables)
 adjusted[0].center[2]=4.45
 adjusted[1].center[0]=2.525;adjusted[2].center[0]=5.475
 assert.equal(demo.owner.propose(q,[tables],false),undefined)
 assert.deepEqual(demo.owner.propose(q,[tables,adjusted],false)?.tables,adjusted)
 demo.dispose()
})

test('eviction preserves variant and offscreen marks without replaying change notifications',()=>{
 const demo=programmes(),s=demo.owner,events=[]
 const q={part:'pad0',amount:50,serial:1,kind:'tea'}
 const off=s.on(e=>{
  events.push(e.event)
  if(e.event==='changed')assert(!s.mark(e.id,{...q,serial:2},()=>true))
 })
 const [{handle,cover}]=demo.tile()
 s.release(handle)
 assert(s.mark(handle.id,q,()=>true))
 assert(s.mark(handle.id,q,()=>false))
 assert(!s.mark(handle.id,{...q,amount:51},()=>true))
 assert(!s.mark(handle.id,{...q,serial:3},()=>true))
 const next=demo.tile()[0]
 assert.equal(next.handle.id,handle.id)
 assert.equal(s.history(handle.id).marks.length,1)
 assert.deepEqual(s.history(handle.id).cover,cover)
 assert.deepEqual(events,['ready','ready','ready','ready','removed','changed','ready'])
 off();off();demo.dispose()
})
