import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Approach} from '../src/fleet-contact.ts'

test('door access must survive obstruction, observation and interrupted contact',()=>{
  const a=new Approach()
  const clear=()=>true
  for(let i=0;i<100;i++)assert.equal(a.step(.1,true,(_,v)=>v< -2),false)
  assert.ok(a.distance>2.8&&a.distance<3)
  for(let i=0;i<20;i++)assert.equal(a.step(.1,true,clear),false)
  assert.equal(a.distance,5)
  assert.equal(a.step(.1,false,clear),false)
  assert.equal(a.distance,0)
  for(let i=0;i<40;i++)assert.equal(a.step(.1,true,clear),false)
  assert.equal(a.step(.1,true,()=>false),false)
  assert.equal(a.contact,0)
  for(let i=0;i<11;i++)assert.equal(a.step(.1,true,clear),false)
  assert.equal(a.step(.1,true,clear),true)
})
