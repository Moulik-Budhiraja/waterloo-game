import test from 'node:test'
import assert from 'node:assert/strict'
import {createQueue,fresh,me} from '../src/things/sports-rules/queue.ts'

test('a pickup winner cannot reserve a second place during the postgame wait',()=>{
  const book=fresh()
  book.groups.push(['r7','r8']) // The pair waiting when the park game starts.
  const queue=createQueue(book,()=>50)
  assert.ok(queue.join(me))
  queue.finish({a:['r1','r2','r3'],b:['r4','r5','r6']},'a')
  const game=queue.pick()
  assert.deepEqual(game.a,['r7','r8',me])
  assert.ok(queue.finish(game,'a').stays)

  // Call for next during the three seconds before the court picks sides.
  assert.equal(queue.retained(me),true)
  assert.equal(queue.join(me),false)
  assert.equal(queue.leave(me),false)
  const next=queue.pick()
  assert.deepEqual(next.b,game.a)
  assert.equal(queue.has(me),false,'the player is already on the court and must not also be waiting')

  queue.finish(next,'a') // The player's side lost.
  assert.equal(queue.retained(me),false)
  assert.equal(queue.join(me),true)
  assert.equal(queue.has(me),true)
})
