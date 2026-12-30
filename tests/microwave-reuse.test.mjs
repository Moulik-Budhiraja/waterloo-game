import test from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../src/physics.ts'
import {renison} from '../src/west-renison-plan.ts'
import {parts} from '../src/things/reach-and-press/fit.ts'
import {actions} from './activity.mjs'
import {floor} from './routes.mjs'
import {where} from './world.mjs'

function pantry(t){
  const room=floor(where(renison),1),p=new Walker()
  const controls=actions(room).filter(q=>q.label==='Start the microwave')
  assert.equal(controls.length,2)
  const [first,second]=controls
  p.teleport(first.x,first.y,first.z,room.yaw)
  const lamps=room.group.children.filter(q=>q.name==='My Pantry light')
  const lit=()=>lamps.filter(q=>q.visible).length
  const notes=[],note=(hz,volume,duration,delay)=>notes.push([hz,Math.round(delay*1000)])
  const tick=dt=>{p.elapsed+=dt;room.activity.tick(dt,p)}
  function ready(q,expected){
    assert.equal(q.available(),expected)
    assert.equal(parts.get(q).guard(),expected)
  }
  function retry(q){
    ready(q,false)
    const count=notes.length
    q.run(note)
    assert.equal(parts.get(q).effect(note),false)
    assert.equal(notes.length,count)
  }
  t.after(()=>{for(const q of controls)parts.get(q).reset()})
  tick(0)
  return {first,second,p,lit,notes,note,tick,ready,retry}
}

test('Renison microwaves reject restarts through the last beep without blocking each other',t=>{
  const {first,second,lit,notes,note,tick,ready,retry}=pantry(t)
  const pad=parts.get(first)
  assert.equal(pad.effect(note),true)
  assert.deepEqual(notes,[[1272,7],[1196,4147],[1196,4373],[1196,4599]])
  tick(2.5)
  retry(first)
  ready(second,true)
  second.run(note)
  assert.deepEqual(notes.slice(4),[[1272,257],[1196,4397],[1196,4623],[1196,4849]])
  tick(.25)
  assert.equal(lit(),2)
  tick(1.397) // First completion beep, 4.147 s after contact.
  assert.equal(lit(),1)
  retry(first)
  retry(second)
  tick(.452)
  retry(first)
  tick(.192)
  retry(first)
  tick(.001)
  ready(first,true)
  assert.equal(pad.effect(note),true)
  assert.deepEqual(notes.slice(8),notes.slice(0,4))
  tick(2.749)
  retry(second)
  tick(.001)
  ready(second,true)
  second.run(note)
  assert.deepEqual(notes.slice(12),notes.slice(4,8))
})

test('Renison microwave reset and return after missed room ticks restore readiness',t=>{
  const {first,second,p,lit,note,tick,ready,retry}=pantry(t)
  const pad=parts.get(first)
  assert.equal(pad.effect(note),true)
  tick(.5)
  p.elapsed+=2
  tick(0)
  retry(first)
  p.elapsed+=3
  tick(0)
  ready(first,true)
  assert.equal(lit(),0)
  assert.equal(pad.effect(note),true)
  second.run(note)
  tick(.5)
  pad.reset()
  assert.equal(lit(),1)
  ready(first,true)
  retry(second)
  assert.equal(pad.effect(note),true)
})
