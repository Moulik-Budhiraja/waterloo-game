import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from '../src/things/door-handling/district-fixture.mjs'
import {mounts} from '../src/things/door-handling/mounts.ts'
import {actions} from './activity.mjs'
import {interior,where} from './world.mjs'

test('Optometry desk reports the live visitor door opening and closing beside the call panel',t=>{
  const f=fixture(),r=interior(where('OPT'),2),p=f.ctx.player
  t.after(()=>f.close())
  const button=actions(r).find(q=>q.label==='Call the Optometry desk')
  const led=r.group.getObjectByName('Optometry visitor signal'),standby=led.material
  const door=mounts(r).find(m=>m.role==='visitor')
  f.ctx.rooms.live.set(f.layout,r)
  f.ctx.physics.height=()=>r.y
  ;[p.x,p.z]=r.world(-45.125,26.949)
  p.y=r.y
  f.world.district.prepare()
  assert.ok(door.live)
  function tick(frames){
    for(let i=0;i<frames;i++){
      r.activity.tick(1/60,p)
      f.run(2)
    }
  }
  function closed(){
    assert.ok(door.live&&door.leaves.every(leaf=>leaf.q===0))
    assert.equal(button.label,'Call the Optometry desk')
    assert.equal(led.material,standby)
  }
  tick(1)
  closed()
  button.run(()=>{})
  tick(15)
  assert.equal(button.label,'Calling the desk')
  tick(75)
  assert.ok(door.leaves.every(leaf=>leaf.q===1))
  assert.equal(button.label,'Door released')
  assert.notEqual(led.material,standby)
  tick(210)
  closed()
})
