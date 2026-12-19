import test from 'node:test'
import assert from 'node:assert/strict'
import {Jab} from '../src/things/melee-punching/jab.ts'

function setup(){
  const origin={x:0,y:1,z:2}
  const jab=new Jab(origin,()=>({rayOrigin:origin,direction:{x:1,y:0,z:0},endpoint:{x:1,y:1,z:2}}))
  const events=[]
  const unsubscribe=jab.subscribe(event=>events.push(event))
  const trace=()=>events.map(e=>[e.type,e.age])
  return {jab,events,trace,origin,unsubscribe}
}
test('one air jab splits a skipped frame and has the same trace at 30, 60 and 120 Hz',()=>{
  for(const hz of [1,30,60,120]){
    const {jab,events,trace,origin,unsubscribe}=setup()
    jab.press(1200)
    jab.release(1260)
    for(let i=1;i<=hz;i++)jab.advance(1260+i*1000/hz)
    assert.deepEqual(trace(),[['prepare',0],['swing',140],['miss',240],['recover',240],['end',590]])
    assert.equal(events[1].hold,60)
    assert.equal(events[1].time,1340)
    assert.equal(events[2].reason,'air')
    assert.equal(jab.snapshot.phase,'idle')
    assert.equal(jab.snapshot.result,events[2])
    assert.equal(jab.pose,undefined)
    origin.x=3
    assert.equal(events[1].rayOrigin.x,0)
    assert.ok(Object.isFrozen(events[1].endpoint))
    assert.ok(events.every(e=>Object.isFrozen(e)&&e.action===1))
    unsubscribe()
    jab.press(2300)
    assert.equal(events.length,5)
  }
})
test('blur cancels before commit, blends out in 80 ms and requires a fresh down',()=>{
  const {jab,trace}=setup()
  jab.press(0)
  jab.release(60)
  jab.cancel(90)
  jab.advance(130)
  assert.deepEqual(trace(),[['prepare',0],['cancel',90],['end',90]])
  assert.equal(jab.pose.age,90)
  assert.equal(jab.pose.weight,.5)
  jab.advance(170)
  assert.equal(jab.pose,undefined)
  jab.advance(900)
  assert.equal(trace().length,3)
  assert.ok(jab.press(900))
  jab.cancel(1040)
  assert.deepEqual(trace().slice(-2),[['cancel',140],['end',140]])
})
test('a drive interrupted at peak emits one interrupted miss, recovery never emits a second result',()=>{
  for(const afterPeak of [false,true]){
    const {jab,events}=setup()
    jab.press(0)
    jab.release(0)
    jab.advance(afterPeak?240:140)
    jab.cancel(240)
    jab.cancel(241)
    jab.advance(590)
    assert.deepEqual(events.filter(e=>e.type==='miss').map(e=>e.reason),[afterPeak?'air':'interrupted'])
    assert.equal(events.filter(e=>e.type==='end').length,1)
  }
})
test('holding, repeated down and a frozen clock do not restart a swing',()=>{
  const {jab,events}=setup()
  jab.press(0)
  jab.advance(70)
  assert.equal(jab.press(70),false)
  assert.equal(jab.snapshot.age,70)
  assert.equal(jab.snapshot.ready,590)
  jab.advance(590)
  assert.equal(jab.press(590),false)
  jab.release(590)
  assert.ok(jab.press(590))
  assert.equal(events.at(-1).action,2)
})
test('a late cancellation processes only strictly earlier boundaries',()=>{
  const {jab,trace}=setup()
  jab.press(0)
  jab.cancel(155)
  assert.deepEqual(trace(),[['prepare',0],['swing',140],['miss',155],['cancel',155],['end',155]])
})
