import test from 'node:test'
import assert from 'node:assert/strict'
import {occupancy} from '../src/things/vehicle-framework/occupancy.ts'
import {sequence} from '../src/things/vehicle-enter-and-exit/sequence.ts'

test('ejection frees a reserved exit and its late contact cannot displace the next passenger',()=>{
  const seats=occupancy(),events=[],releases=[]
  const move={actor:'R',id:'A',place:'passenger',passage:'front-right',exit:false}
  const clear=()=>true,release=v=>releases.push(v)
  const first=seats.reserve(move,clear)
  assert.ok(first&&seats.commit(first,clear))
  const exit=sequence(seats,{...move,exit:true},false,clear,commit=>commit(),event=>events.push(event))
  exit.advance(.5,assert.fail)
  const replacement={...move,actor:'S'}
  assert.equal(seats.preview(replacement,clear),'reserved')
  assert.ok(seats.eject(first,[1,0,0],release))
  assert.equal(seats.occupant('R'),null)
  const next=seats.reserve(replacement,clear)
  assert.ok(next&&seats.commit(next,clear))
  const before=seats.manifest('A')

  // Resume the interrupted exit through contact and its return animation.
  exit.advance(.5,assert.fail)
  exit.advance(1,assert.fail)
  assert.ok(exit.done&&!exit.committed)
  assert.equal(events.at(-1),'cancelled')
  assert.ok(!events.includes('contact'))
  assert.equal(seats.eject(first,[1,0,0],release),false)
  assert.deepEqual(releases,[[1,0,0]])
  assert.equal(seats.occupant('S'),next)
  assert.deepEqual(seats.manifest('A'),before)
  assert.equal(seats.preview({...replacement,exit:true},clear),null)
})
