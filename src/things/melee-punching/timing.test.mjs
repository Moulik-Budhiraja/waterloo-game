import test from 'node:test'
import assert from 'node:assert/strict'
import {guard,next,queued,samples} from './timing.ts'

test('each straight owns a half-open 150 ms queue, the hook owns none',()=>{
  for(const i of [0,1,2]){
    assert(!queued(i,guard[i]-150.001))
    assert.equal(queued(i,guard[i]-150),i!==2)
    assert.equal(queued(i,guard[i]-.001),i!==2)
    assert(!queued(i,guard[i]))
  }
  assert.equal(guard.reduce((a,b)=>a+b),1450)
})
test('a late tap resets and a fourth tap starts a fresh right',()=>{
  assert.equal(next(0,1149.999),1)
  assert.equal(next(0,1150),0)
  assert.equal(next(1,300),2)
  assert.equal(next(2,700),0)
})
test('subdivision visits the opening and peak once even over long frames',()=>{
  const all=samples(-1,250)
  assert.equal(all.length,100)
  assert.equal(all[0],50)
  assert.equal(all.at(-1),149)
  assert.deepEqual([...samples(0,66.7),...samples(66.7,100),...samples(100,170)],all)
})
