import test from 'node:test'
import assert from 'node:assert/strict'
import {access} from '../../../src/things/grt-bus-fleet/access.ts'
import {cabin} from '../../../src/things/grt-bus-fleet/cabin.ts'

function fixture(sensor=false){
  const e=access(1.295)
  e.operate('lower');e.tick(1.5)
  const c=cabin(e,sensor,1.295)
  c.announce('4235941','2531')
  c.operate({place:'seat-19'})
  return {c,e}
}
test('single passenger, occupied transfer, grip and distinct intents on one call',()=>{
  const {c,e}=fixture()
  assert(c.place('S','seat-20'))
  assert(!c.place('R','seat-20'))
  assert.deepEqual(c.read().places,[['R','seat-19'],['S','seat-20']])
  assert(c.place('R','stand-3'))
  assert(c.operate({press:'grip'}));c.tick(.2)
  assert.deepEqual(c.read().grips,['R'])
  c.operate({release:true});c.tick(.15)
  assert(c.operate({press:'strip'}));c.tick(.2)
  assert(!c.operate({press:'button'}))
  c.tick(.15)
  assert(c.operate({actor:'S',press:'pad'}));c.tick(.2)
  assert.deepEqual(c.read().intents,['R','S'])
  assert.equal(c.read().bells,1)
  c.announce('4235941','1096')
  c.operate({arrival:'2531'})
  e.operate('open');e.tick(1);c.tick(1)
  assert(c.read().lit)
  e.operate('close');e.tick(1.5)
  c.operate({arrival:'1096'});e.operate('open')
  e.tick(.999);c.tick(.999)
  assert(c.read().lit)
  e.tick(.001);c.tick(.001)
  assert(!c.read().lit&&!c.operate({press:'cord'}))
})
test('interrupted at grip, glass recovery and no stale press',()=>{
  for(const press of ['button','cord','strip','pad']){
    const {c}=fixture()
    assert(c.operate({press}))
    c.tick(.1);c.operate({glass:true});c.tick(.1)
    assert(!c.read().lit)
    c.operate({glass:false});c.tick(.3)
    assert(c.operate({press}));c.tick(.2)
    assert(c.read().lit)
    c.tick(.15)
    assert.equal(c.read().deflection,0)
  }
})
test('sensor needs uninterrupted authority and hold, opens only rear',()=>{
  const {c,e}=fixture(true)
  for(const loss of [{green:false},{release:true}]){
    assert(c.operate({green:true,press:'sensor'}))
    c.tick(2.199);c.operate(loss);c.tick(.001)
    assert(!e.read().released)
  }
  assert(!c.operate({press:'exit'}))
  assert(c.operate({press:'sensor'}));c.tick(2.2)
  e.tick(1)
  assert.deepEqual([e.read().rearDoor,e.read().door,c.read().bells],[1,0,0])
  assert(!e.read().ready)
  e.operate('close');e.tick(1.5)
  assert(e.read().ready)
})
