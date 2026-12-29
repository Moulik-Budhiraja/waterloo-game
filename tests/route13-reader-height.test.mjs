import test from 'node:test'
import assert from 'node:assert/strict'
import {Shift} from '../src/ion.ts'
import {boardingFloor,reader13} from '../src/terminal-plan.ts'

test('Route 13 requires aisle height both to board and to tap the reader',()=>{
  const shift=new Shift(),rider=shift.resident
  rider.stage=4
  const trip=shift.service()[0]
  shift.now=trip.time-10
  assert.equal(shift.boarding()?.id,trip.id)
  const [x,z]=reader13(),y=boardingFloor(x,z)
  assert.ok(Number.isFinite(y))
  const aisle={x,y,z},outside=[{x,y:y+1,z},{x,y:y-1,z}]
  for(const pose of outside){
    shift.platform(pose)
    assert.equal(shift.aboard,0)
    assert.ok(!shift.passengers.get(trip.id)?.has(rider.id))
  }
  shift.platform(aisle)
  assert.equal(shift.aboard,trip.id)
  assert.ok(shift.passengers.get(trip.id).has(rider.id))
  // The reader must recheck height before the next platform update.
  for(const pose of outside){
    assert.equal(shift.offer(pose),undefined)
    assert.equal(shift.act(pose),false)
    assert.equal(shift.aboard,trip.id)
    assert.equal(rider.ticket,0)
    assert.equal(rider.stage,4)
  }
  assert.ok(shift.offer(aisle))
  assert.equal(shift.act(aisle),true)
  assert.equal(rider.ticket,trip.id)
  assert.equal(rider.stage,5)
})
