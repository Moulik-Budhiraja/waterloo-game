import test from 'node:test'
import assert from 'node:assert/strict'
import {access} from '../src/things/grt-bus-fleet/access.ts'
import {cabin} from '../src/things/grt-bus-fleet/cabin.ts'

test('same-run diversion keeps assistance until the replacement stop is served once',()=>{
  const deck=access(1.3),bus=cabin(deck,false,1.3)
  const calls=type=>bus.events.filter(e=>e.type===type).map(e=>e.call)
  function pending(){
    const state=bus.read()
    assert.deepEqual(state.intents,['player'])
    assert.ok(state.lit&&state.assistance)
    assert.deepEqual(calls('served'),[])
  }
  bus.announce('R','A')
  assert.ok(bus.place('player','stand-8'))
  assert.ok(bus.operate({actor:'player',press:'pad'}))
  bus.tick(.25)
  pending()
  bus.announce('R','B')
  assert.equal(bus.read().next,'B')
  pending()
  assert.ok(deck.operate('open'))
  deck.tick(2)
  assert.equal(deck.read().door,1)
  assert.ok(bus.operate({arrival:'A'}))
  bus.tick(.1)
  pending()
  assert.ok(bus.operate({arrival:'B'}))
  bus.tick(.1)
  bus.tick(.1)
  const state=bus.read()
  assert.deepEqual(state.intents,[])
  assert.equal(state.lit,false)
  assert.equal(state.assistance,false)
  assert.deepEqual(calls('bell'),['R/A'])
  assert.deepEqual(calls('served'),['R/B'])
})
