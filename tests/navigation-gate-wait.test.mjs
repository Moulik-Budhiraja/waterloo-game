import test from 'node:test'
import assert from 'node:assert/strict'
import {gateCost,windowWait} from '../src/things/navigation/search.ts'

const w={start:120.2,duration:10,period:80,unknownWait:false}
const closeTo=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} != ${expected}`)

test('walk windows exclude the exact closing instant, including earlier cycles',()=>{
  for(const close of [50.2,130.2,210.2]){
    assert.equal(windowWait(w,close-1e-7),0)
    closeTo(windowWait(w,close),70)
    closeTo(windowWait(w,close+1e-7),70-1e-7)
  }
})

test('fractional periods preserve millisecond boundaries after multiple cycles',()=>{
  for(const [origin,period,duration,cycle] of [[35,72200,11100,6],[120200,72123,11111,24]]){
    const window={start:origin/1000,period:period/1000,duration:duration/1000,unknownWait:false}
    const close=origin+cycle*period+duration
    assert.equal(windowWait(window,(close-1)/1000),0)
    closeTo(windowWait(window,close/1000),(period-duration)/1000)
    closeTo(windowWait(window,(close+1)/1000),(period-duration-1)/1000)
  }
})

test('delayed eligibility and edge opening both recheck the gate at the cutoff',()=>{
  for(const opens of [130.2,135]){
    closeTo(windowWait({...w,notBefore:opens},121),79.2)
    closeTo(gateCost({gate:'cross',opens},undefined,121,[],{cross:w}),79.2)
  }
  // Continuing through the same gate still respects the edge delay, not a second signal.
  closeTo(gateCost({gate:'cross',opens:130.2},'cross',121,[],{cross:w}),9.2)
})

test('a rounded cycle opening is eligible immediately, but not a moment earlier',()=>{
  const short={...w,start:.1,period:.2,duration:.05}
  assert.equal(windowWait(short,.3),0)
  closeTo(windowWait(short,.3-1e-7),1e-7)
  assert.equal(windowWait(short,.3+1e-7),0)
  closeTo(windowWait({...w,duration:w.period,notBefore:200.2},121),79.2)
})
