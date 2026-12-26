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
