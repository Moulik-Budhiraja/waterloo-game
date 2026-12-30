import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,command,household,interrupt,leadBlocksTravel,pet} from '../src/care.ts'

for(const interrupted of [false,true])test(`map travel waits for the ${interrupted?'interrupted':'completed'} walk handoff`,()=>{
  const s=household(),dist=[0,2,4,6,8,10,12]
  const act=key=>assert.ok(command(s,key,s.revision),key)
  const step=(dt,forward=false)=>advance(s,dt,dist,forward,false)
  const check=(phase,blocked)=>{
    assert.equal(s.phase,phase)
    assert.equal(leadBlocksTravel(s),blocked,phase)
  }
  check('idle',false)
  for(const key of ['talk','offer','promise'])act(key)
  check('waiting',false)
  act('take')
  check('taking',true)
  step(1.6)
  step(.6)
  check('walking',true)
  act('check')
  step(4,true)
  act('bag')
  if(interrupted)interrupt(s)
  else step(30,true)
  check(interrupted?'pending':'finishing',true)
  assert.equal(pet(s).handler,'player')
  step(5)
  assert.equal(pet(s).handler,'Mina')
  const phase=interrupted?'covered':'returned'
  check(phase,true)
  step(.6)
  check(phase,false)
})
