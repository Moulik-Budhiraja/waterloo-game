import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,condition,consume,create,edible,recipe} from '../src/things/food-and-drink-items/state.ts'

test('the first sip starts one freshness clock for the whole shelf-stable bottle',()=>{
  const water=recipe('bottle-2'),life=water.opened*60000
  const at=(unit,until)=>advance(unit,[{until,celsius:21}])
  const opening=3*life,expiry=opening+life
  const sealed=at(create('water',water,0,'home',1),opening)
  const first=consume(sealed,'player')
  assert.equal(first.dose.instant,opening)
  assert.equal(first.dose.freshness,'fresh')
  assert.equal(condition(first.next),'fresh')

  const second=consume(at(first.next,opening+life/2),'player')
  assert.equal(second.next.left,1)
  const last=at(second.next,expiry-1)
  assert.equal(condition(last),'fading')
  assert.ok(edible(last))
  const expired=at(last,expiry)
  assert.equal(condition(expired),'spent')
  const stale=at(expired,opening)
  assert.equal(stale.cursor,expiry)
  assert.equal(condition(stale),'spent')
  assert.throws(()=>consume(stale,'player'),/unusable/)
})
