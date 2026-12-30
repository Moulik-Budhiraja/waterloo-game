import test from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../src/physics.ts'
import {parts} from '../src/things/reach-and-press/fit.ts'
import {actions} from './activity.mjs'
import {floor} from './routes.mjs'
import {where} from './world.mjs'

test('B1 mist benches reject repeat contacts independently until each cycle ends',()=>{
  const room=floor(where('B1'),2),p=new Walker()
  const controls=actions(room).filter(q=>q.label==='Mist the seedlings')
  assert.equal(controls.length,4)
  const [first,second,third,fourth]=controls
  const notes=[],note=(...args)=>notes.push(args)
  function ready(q,expected){
    assert.equal(q.available(),expected)
    assert.equal(parts.get(q).guard(),expected)
  }
  function tick(dt){p.elapsed+=dt;room.activity.tick(dt,p)}
  tick(0)
  for(const q of controls)ready(q,true)
  const pad=parts.get(first)
  assert.equal(pad.effect(note),true)
  tick(2.5)
  ready(first,false)
  assert.equal(pad.effect(note),false)
  first.run(note)
  assert.deepEqual(notes,[[281,.058,.21,0],[197,.046,.183,4.235]])

  ready(second,true)
  second.run(note)
  assert.deepEqual(notes.slice(2),[[281,.058,.21,.297],[197,.046,.183,4.532]])
  tick(2.330)
  ready(first,false)
  ready(second,false)
  second.run(note)
  assert.equal(parts.get(second).effect(note),false)
  assert.equal(notes.length,4)
  tick(.001) // 4.831 s after contact, including the initial .297 s offset
  ready(first,true)
  assert.equal(pad.effect(note),true)
  assert.deepEqual(notes.slice(4),notes.slice(0,2))
  ready(second,false)
  tick(2.797) // 5.128 s after the fallback press
  ready(second,true)
  second.run(note)
  assert.deepEqual(notes.slice(6),notes.slice(2,4))

  assert.equal(parts.get(third).effect(note),true)
  tick(.5)
  p.elapsed+=2
  room.activity.tick(0,p)
  ready(third,false)
  ready(fourth,true)
  p.elapsed+=3
  room.activity.tick(0,p)
  ready(third,true)
  assert.equal(parts.get(third).effect(note),true)
  room.activity.tick(4.831,{})
  for(const q of controls)ready(q,true)
})
