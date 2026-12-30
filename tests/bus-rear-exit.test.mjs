import test from 'node:test'
import assert from 'node:assert/strict'
import {access} from '../src/things/grt-bus-fleet/access.ts'
import {cabin} from '../src/things/grt-bus-fleet/cabin.ts'

const actor='player'
function manual(sensor=false){
  const deck=access(1.3),bus=cabin(deck,sensor,1.3)
  deck.site.manualRear=true
  assert.ok(deck.operate('open'))
  deck.tick(2)
  assert.equal(deck.read().knee,1)
  assert.equal(deck.read().rearDoor,0)
  assert.ok(bus.operate({actor,place:'stand-8',green:true}))
  return {deck,bus}
}

for(const cause of ['lost reach','aborted contact'])test(`manual exit strip: ${cause} cancels before contact and allows retry`,()=>{
  const {deck,bus}=manual(),controller=new AbortController()
  let reachable=true
  assert.ok(bus.operate({actor,press:'exit'},()=>reachable&&!controller.signal.aborted))
  bus.tick(.1)
  assert.equal(bus.read().pending,'exit')
  if(cause==='lost reach')reachable=false
  else controller.abort()
  bus.tick(.1)
  deck.tick(2)
  assert.equal(bus.read().pending,undefined)
  assert.equal(bus.read().green,true)
  assert.equal(deck.read().released,false)
  assert.equal(deck.read().rearDoor,0)
  assert.ok(bus.operate({actor,press:'exit'}))
  bus.tick(.2)
  assert.equal(bus.read().pending,undefined)
  assert.equal(bus.read().green,false)
  assert.equal(deck.read().released,true)
  deck.tick(2)
  assert.equal(deck.read().rearDoor,1)
})

test('early release preserves a single exit strip press but cancels a sensor-equipped coach hold',()=>{
  for(const sensor of [false,true]){
    const {deck,bus}=manual(sensor)
    assert.ok(bus.operate({actor,press:sensor?'sensor':'exit'}))
    bus.tick(.1)
    assert.ok(bus.operate({actor,release:true}))
    assert.equal(bus.read().pending,sensor?undefined:'exit')
    bus.tick(.1)
    if(sensor)bus.tick(2.1)
    deck.tick(2)
    assert.equal(deck.read().rearDoor,sensor?0:1)
    if(sensor){
      assert.ok(bus.operate({actor,press:'sensor'}))
      bus.tick(2.2)
      deck.tick(2)
      assert.equal(deck.read().rearDoor,1)
    }
  }
})

test('scheduled automatic opening opens the rear door without a passenger request',()=>{
  const deck=access(1.3),bus=cabin(deck,false,1.3)
  assert.equal(deck.site.manualRear,false)
  assert.ok(bus.place(actor,'stand-8'))
  assert.equal(bus.enabled('exit',actor),false)
  assert.ok(deck.operate('open'))
  deck.tick(2)
  assert.equal(deck.read().released,false)
  assert.equal(deck.read().rearDoor,1)
})
