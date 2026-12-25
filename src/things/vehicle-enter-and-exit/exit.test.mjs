import test from 'node:test'
import assert from 'node:assert/strict'
import {exitClock,clearSweep} from './exit.ts'

for(const gap of [0,.2,.3,.301])test('second physical press at '+gap,()=>{
  const clock=exitClock(false,'touch'),events=[]
  const advance=dt=>clock.advance(dt,(name,time)=>events.push([name,time]))
  advance(gap)
  const fraction=clock.fraction
  assert.equal(clock.hurry('keyboard'),false)
  assert.equal(clock.hurry('touch'),gap<=.3)
  assert.equal(clock.hurry('touch'),false)
  assert.equal(clock.fraction,fraction)
  const remaining=(1.3-gap)/(gap<=.3?1.6:1)
  assert(!advance(remaining-.0001))
  assert(advance(.0001))
  assert.deepEqual(events,[['grip',0],['open',0],['rise',.26],['wide',.34],['plant',.92],['closed',1.3]])
})
test('across the row and back to the original support at ordinary rate',()=>{
  const c=exitClock(true,'keyboard'),noop=()=>{}
  c.advance(.2,noop);assert(c.hurry('keyboard'));c.advance(.125,noop)
  assert.equal(c.fraction,0)
  c.advance(.34/1.6,noop);assert.equal(c.fraction,1)
  c.reverse()
  assert(!c.advance(.73,noop));assert(c.advance(.01,noop))
  assert.equal(c.fraction,0)
})
test('locked pull has two stops and no swing',()=>{
  const c=exitClock(false,'keyboard',true),events=[]
  c.advance(.54,name=>events.push(name))
  assert.equal(c.fraction,0)
  assert.deepEqual(events,['grip','rattle','rattle','miss'])
})
test('thin obstacle in the outer arc between the three landing probes',()=>{
  const car={x:0,z:0,a:0,body:1}
  const p={blocked:(x,y,z,r)=>Math.hypot(x-1.93,z+.61)<r}
  assert(!clearSweep(p,car,1,.16))
  assert(clearSweep(p,car,-1,.16))
})
