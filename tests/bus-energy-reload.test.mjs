import test from 'node:test'
import assert from 'node:assert/strict'
import {drive} from '../src/things/grt-bus-fleet/index.ts'
import {capture,resume} from '../src/things/grt-bus-fleet/ledger.ts'

function coach(){
  const inert={save:()=>({}),restore(){}}
  return {motor:drive('hev'),rack:inert,passengers:inert,sign:inert,equipment:inert}
}

test('a refueled hybrid reloads stalled with separate fuel and assist until restarted',()=>{
  const original=coach(),motor=original.motor
  assert.equal(motor.meter(-3250,true),-3250)
  assert.equal(motor.meter(-473000),-473000)
  assert.equal(motor.read(0).traction,'stalled')
  assert.equal(motor.meter(42000),42000)
  const before=motor.read(0)
  assert.equal(before.liquid,42000)
  assert.equal(before.wh,6750)
  assert.equal(before.engine,'stalled')
  assert.equal(before.traction,'stalled')

  const saved=JSON.parse(JSON.stringify(capture(original,12)))
  const restored=coach()
  resume(restored,saved,0)
  const fresh=restored.motor
  assert.deepEqual(fresh.read(0),before)
  assert.equal(fresh.read(12).traction,'stalled')
  assert.equal(fresh.restart(),true)
  assert.equal(fresh.read(2).traction,'motor')
  assert.equal(fresh.read(12).traction,'diesel')
  assert.equal(fresh.read(0).liquid,42000)
  assert.equal(fresh.read(0).wh,6750)
})
