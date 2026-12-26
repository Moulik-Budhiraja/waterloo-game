import test from 'node:test'
import assert from 'node:assert/strict'
import {Reserve} from './account.ts'

const step=(tick,drive=1/120,metres=drive*7)=>({generation:1,tick,duration:1/120,drive,metres})
test('five seconds from full, three breaths then continuous hold resumes',()=>{
  const r=new Reserve(1),events=[]
  r.subscribe(e=>{if(e.kind==='empty'||e.kind==='recovered')events.push(e.kind)})
  for(let i=1;i<=600;i++)assert(r.commit(step(i)))
  assert.equal(r.read().current,0)
  for(let i=1;i<=360;i++){
    r.commit(step(600+i))
    assert.equal(r.read().gate,i<360)
    if(i%120===42)assert(Math.abs(r.read().breath-1)<1e-8)
    if(i<=300)assert.equal(r.read().current,0)
  }
  assert.deepEqual(events,['empty','recovered'])
  assert.equal(r.read().current,15)
  for(let i=961;i<=984;i++)r.commit(step(i))
  assert(Math.abs(r.read().current-11)<1e-9)
})
test('partial contact, stall, refill boundary and interrupted refill',()=>{
  const r=new Reserve(2)
  r.commit(step(0,.004))
  for(let i=1;i<=300;i++)r.commit(step(i,1/120,0))
  assert.equal(r.read().current,100)
  r.reset(14)
  r.commit(step(1))
  assert(!r.read().gate)
  for(let i=2;i<=301;i++)r.commit(step(i,0))
  assert(Math.abs(r.read().current-(14-1/6))<1e-9)
  r.commit(step(302,0));r.commit(step(303))
  assert(Math.abs(r.read().current-(14+.25-2/6))<1e-9)
})
test('stale, malformed and duplicate callbacks are inert, observer faults isolated',()=>{
  const r=new Reserve(3)
  r.subscribe(()=>{throw Error()})
  const events=[]
  const off=r.subscribe(e=>{assert(Object.isFrozen(e.snapshot));events.push(e.kind)})
  r.commit(step(1))
  const before=r.read()
  for(const a of [step(1),step(0),step(2,NaN),step(2,-1),step(2,.1),{...step(2),generation:0}])assert(!r.commit(a))
  assert.deepEqual(before,r.read());assert.deepEqual(events,['effort','changed'])
  off();off();r.stop();assert(!r.commit(step(2)));assert.equal(r.observers,0)
})
