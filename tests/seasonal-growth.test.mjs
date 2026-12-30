import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../src/things/game-clock/index.ts'
import {install} from '../src/things/seasonal-phenology/index.ts'

const july=Date.UTC(2026,6,10,16),fertile={fertility:'fertile'}
function setup(t){
  const clock=createClock(july),calendar=install(clock)
  t.after(()=>{calendar.stop();clock.stop()})
  return calendar.service
}

test('ground stress preserves the published fertile sample while reading live water',t=>{
  const p=setup(t)
  let calls=0
  const remove=p.supplyHistory('weather',()=>{calls++;return {liquidMm:5}})
  const now=p.current(),explicit=p.plant('dandelion',now,fertile)
  assert.equal(explicit.fertilityInferred,false)
  assert.equal(p.ground('dandelion',now).S,1)
  assert.equal(p.ground('dandelion',now,{irrigationMm:15}).S,0)
  assert.equal(p.ground('dandelion',now,{liquidMm:12.5}).S,.5)
  assert.equal(calls,1)
  assert.throws(()=>p.ground('dandelion',now,{liquidMm:-1}),RangeError)
  assert.equal(p.plant('dandelion',now,fertile),explicit)
  const inferred=p.plant('dandelion',now)
  assert.equal(inferred.fertilityInferred,true)
  assert.deepEqual(inferred,{...explicit,fertilityInferred:true})
  remove()
  p.supplyHistory('weather',()=>({liquidMm:20}))
  assert.equal(p.ground('dandelion').S,0)
  assert.notEqual(p.plant('dandelion',p.current(),fertile),explicit)
})

test('historical and current ground growth stay independent of dead plant samples',t=>{
  const p=setup(t),now=p.current(),then=p.at(july-86400000)
  const current=p.plant('plantain',now,fertile),past=p.plant('plantain',then,fertile)
  p.ground('plantain',then,{liquidMm:10})
  assert.equal(p.plant('plantain',then,fertile),past)
  assert.equal(p.plant('plantain',now,fertile),current)
  for(const snapshot of [now,then]){
    assert.equal(p.plant('plantain',snapshot,{dead:true}).G,0)
    const site=p.ground('plantain',snapshot,{liquidMm:20})
    assert.equal(site.G,1)
    assert.equal(site.V,1)
    assert.equal(p.plant('plantain',snapshot).fertilityInferred,true)
  }
})
