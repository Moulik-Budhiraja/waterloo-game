import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Break,plume} from './break.ts'
import {kit,paper,lighter,pod} from './kit.ts'
const run=(opts,t,cancel=false)=>{
  const b=new Break(opts)
  b.advance(t,()=>true,()=>{},cancel)
  return b
}
const times=(b,name)=>b.events.filter(e=>e.marker===name).map(e=>e.time)
test('one hitch crosses each marker once, through landing and recovery',()=>{
  const b=run({},44)
  for(const [m,t] of Object.entries({click:.9,lit:1.08,ready:1.48,start:3.48,mouth:4.02,consumed:5.28,breathStart:5.68,
    breathEnd:6.4,released:42.8,landed:43.2,closed:43.4}))assert.equal(times(b,m)[0],t,m)
  assert.deepEqual(b.events.filter(e=>e.marker==='consumed').map(e=>e.length),[70,56,42,28])
  assert.equal(b.charges,99)
  b.advance(44,()=>false,assert.fail)
  assert.equal(times(b,'birth').length,24)
  assert.equal(times(run({discard:150},44),'stored')[0],43.2)
})
test('revocation precedes coincident contact, preserves prior consumption',()=>{
  for(const [t,n] of [[1.8,4],[1.81,3],[2.2,3]]){
    const b=run({direct:true},t,true)
    assert.equal(b.remaining,n);assert.equal(b.waste,n);assert.equal(b.lit,false)
    assert.deepEqual(times(b,'birth'),[])
  }
  assert.equal(times(run({direct:true},2.33,true),'birth').length,2)
  assert.deepEqual(times(run({},1.08,true),'lit'),[])
})
test('pod expiry and depletion',()=>{
  const b=run({direct:true,pod:true},6.04)
  assert.equal(b.remaining,2);assert.deepEqual(times(b,'birth'),[2.74,3.04,3.34,3.64,3.94,4.24])
  assert.equal(plume(1.8,true,3).alpha,0)
  assert.equal(plume(.3,false,1).forward,.18)
  assert.equal(run({pod:true,direct:true,pulls:0},5).remaining,0)
})
test('inventory hand reservations, issuer update and replay',()=>{
  for(const setup of [{},{pod:true},{short:true}]){
    const k=kit(setup)
    assert.equal(k.inventory.get(k.unit).grip,1)
    if(!setup.pod){assert.equal(k.inventory.get(lighter).grip,1);k.putAway(lighter)}
    k.putAway(k.unit)
    if(!setup.pod)k.spent(28)
    const replay=kit(setup,k.inventory.save())
    assert.equal(replay.inventory.get(k.unit).grip,0)
    assert.equal(replay.inventory.get(setup.pod?pod:paper).def.size[0],setup.pod?100:28)
    k.grips.dispose();replay.grips.dispose()
  }
})

import {pairedReady,threshold,lifetime} from './break.ts'
import {Batch} from './loading.ts'
test('wind samples through ignition, retry and heavy rain',()=>{
  assert.deepEqual([0,3.99,4,7.99,8,11.99,12,25].map(threshold),[50,50,350,350,800,800,1000,1000])
  assert.deepEqual([-70,-.01,0,5,5.01,70].map(lifetime),[4.8,4.8,3.6,3.6,1.8,1.8])
  for(const [speed,lit] of [[3.99,[1.08]],[4,[1.68]],[7.99,[1.68]],[8,[]],[25,[]]]){
    const b=new Break({strikes:speed===25?[999,999]:[349,350]})
    b.advance(46,()=>true,()=>{},false,()=>({speed}))
    assert.deepEqual(times(b,'lit'),lit)
    assert.equal(b.charges,100-lit.length)
    assert.deepEqual(times(b,'closed'),[lit.length?lit[0]+42.32:2.2])
    assert.equal(times(b,'birth').length,24*lit.length)
  }
  const b=new Break({strikes:[349,999]})
  b.advance(3,()=>true,()=>{},false,()=>({speed:b.time===1080000?4:0}))
  assert.deepEqual(times(b,'snuffed'),[1.08])
  assert.deepEqual(times(b,'lit'),[1.86])
  const rain=new Break({})
  rain.advance(3,()=>true,()=>{},false,()=>({speed:0,rain:true}))
  assert.deepEqual(times(rain,'click'),[])
  assert.equal(rain.closed,true)
})
test('a single joint clock gates requests, withdrawal and cancellation',()=>{
  const no=run({shared:true,willingness:750},5)
  assert.deepEqual(times(no,'declined'),[1.2])
  assert.deepEqual(times(no,'approach'),[])
  for(const [offset,lit] of [[1.08,0],[1.09,1],[1.48,1]]){
    const b=run({shared:true,willingness:749},pairedReady+offset,offset<1.48)
    assert.deepEqual(times(b,'asked'),[0])
    assert.deepEqual(times(b,'accepted'),[1.2])
    assert.equal(times(b,'lit').length,lit)
    assert.equal(b.charges,100-lit)
  }
})
test('a new generation survives stale completion and retries stop at eighteen seconds',async()=>{
  const b=new Batch()
  let resolve
  const old=b.start(()=>new Promise(done=>resolve=done)).catch(e=>e.message)
  b.advance(.1);b.stop();b.advance(.2)
  const live=await b.start(async()=>42)
  b.advance(.3);resolve(0)
  assert.equal(await old,'stopped');assert.equal(live,42);assert(!b.controller.signal.aborted)
  const stalled=new Batch(),signals=[]
  const pending=stalled.start(signal=>{signals.push(signal);return new Promise(()=>{})})
  const flush=()=>new Promise(done=>setImmediate(done))
  stalled.advance(8);await flush();assert(signals[0].aborted)
  stalled.advance(10);await flush();assert.equal(signals.length,2)
  stalled.advance(18);await assert.rejects(pending,/timeout/)
  assert(signals[1].aborted);assert(!stalled.pending)
})

import {nearest} from './break.ts'
test('no request through glass, to a busy hand, or beyond the same level',()=>{
  const first={id:'a',age:19,distance:2,level:0,onBreak:true,free:true,charges:1,eyesClear:true,handsClear:true,willingness:750}
  for(const patch of [{level:1},{distance:2.01},{charges:0},{onBreak:false},{age:18},{free:false},{handsClear:false},{eyesClear:false}]){
    assert.equal(nearest([{...first,...patch}],0),undefined)
  }
  assert.equal(nearest([{...first,id:'b',willingness:0},first],0),first)
})
