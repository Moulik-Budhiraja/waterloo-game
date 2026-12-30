import test from 'node:test'
import assert from 'node:assert/strict'
import {createQueue,fresh,me} from '../src/things/sports-rules/queue.ts'

test('a missed 2v2 call without a reserve requeues everyone instead of starting 1v1',()=>{
  const queue=createQueue(fresh(),()=>50)
  const players=['r1','r2','r3',me]
  for(const id of players)assert.ok(queue.join(id))
  const sides=queue.pick()
  assert.deepEqual([sides.a.length,sides.b.length],[2,2])
  assert.equal(queue.miss(sides),null)
  assert.equal(queue.ahead(me),0)
  assert.deepEqual(queue.people().sort(),players.sort())
  const next=queue.pick()
  assert.deepEqual([next.a.length,next.b.length],[2,2])
  assert.deepEqual([...next.a,...next.b].sort(),players)
  assert.deepEqual(queue.people(),[])
})
