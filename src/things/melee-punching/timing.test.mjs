import test from 'node:test'
import assert from 'node:assert/strict'
import {guard,next,queued,samples,interrupted} from './timing.ts'

test('the pane cut at contact leaves the guard intact, but a new blow still interrupts',()=>{
  const stroke={start:6080}
  assert(!interrupted(stroke,6.08))
  assert(interrupted(stroke,6.17))
  assert(interrupted(stroke,6.18))
  stroke.cut=6.18
  for(let t=6190;t<=stroke.start+guard[0];t+=10)assert(!interrupted(stroke,6.18))
  assert(interrupted(stroke,6.19))
})

test('each straight owns a half-open 150 ms queue, the hook owns none',()=>{
  for(const i of [0,1,2]){
    assert(!queued(i,guard[i]-150.001))
    assert.equal(queued(i,guard[i]-150),i!==2)
    assert.equal(queued(i,guard[i]-.001),i!==2)
    assert(!queued(i,guard[i]))
  }
  assert.equal(guard.slice(0,3).reduce((a,b)=>a+b),1450)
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

import {draw,qualified,extension,cause} from './timing.ts'
import {clip} from './stride.ts'
import {Encounters,residentKey} from '../../encounters.ts'
test('heavy and run occupy the whole guard, with a half-open sweep',()=>{
  for(const i of [3,4]){
    const peak=extension[i]
    assert.equal(guard[i],peak+600)
    assert.deepEqual(samples(-1,900,peak),Array.from({length:100},(_,j)=>peak-50+j))
    assert(!queued(i,guard[i]-1))
    assert.equal(next(i,guard[i]),0)
  }
  assert.deepEqual([0,200,430,660,800].map(draw),[0,12,24,36,36])
})
test('run qualification uses supported forward speed and intent',()=>{
  assert(qualified(true,Math.PI,0,3))
  assert(!qualified(false,Math.PI,0,5.8))
  assert(!qualified(true,Math.PI,5.8,2.999))
  assert(!qualified(true,Math.PI,0,-5.8))
})
test('step clips at the first approaching body and permits retreat',()=>{
  const p={x:0,z:3,y:0},people=[{x:0,z:2,y:0},{x:0,z:1,y:0}]
  assert(clip(p,0,0,people))
  assert(Math.abs(p.z-.31)<1e-9)
  p.z=0;assert(!clip(p,0,.31,people))
})
test('the encounter bridge routes each damage category once and rejects a second dose on down',()=>{
  for(const maximum of [60,80,100])for(const style of [3,4]){
    const e=new Encounters(),r={id:100064,x:0,y:0,z:1,a:0},key=residentKey(r.id)
    e.model.registerBody({key,kind:'resident',owner:'resident',maximum})
    const hit=()=>e.strike(r,1,false,undefined,false,undefined,{cause:cause(style),bare:true,zone:'torso',normal:[0,0,-1],point:[0,1,1]})
    assert.equal(hit().mode,'down')
    assert(!hit())
    const b=e.model.readBody(key)
    assert.equal(b.hp,maximum-(style===3?40:30))
    assert.equal(b.due-e.model.now,2400)
  }
})
