import test from 'node:test'
import assert from 'node:assert/strict'
import {sweep} from '../tools/survey/cameras.mjs'

test('MC sight to the player stays clear under the theatres, at the number stair, behind the café counter and below the skylight',()=>{
  const floors=sweep('MC',{stride:4,angles:12})
  assert.equal(floors.length,6)
  assert.ok(floors.reduce((n,q)=>n+q.tries,0)>140000)
  for(const s of floors)assert.deepEqual(s.issues,[],s.name)
})
