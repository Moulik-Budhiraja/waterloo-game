import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D} from 'three'
import {local} from '../src/geo.ts'
import {route13} from '../src/terminal-plan.ts'
import {masks} from '../src/things/character-animation/layers.ts'
import {access} from '../src/things/grt-bus-fleet/access.ts'
import {cabin} from '../src/things/grt-bus-fleet/cabin.ts'
import {bindCabin} from '../src/things/grt-bus-fleet/controls.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'

function fixture(t,sensor=false){
  const deck=access(1.3),bus=cabin(deck,sensor,1.3),coach={passengers:bus,equipment:deck}
  bus.announce('run','stop')
  assert.ok(bus.place('player','stand-8'))
  const inventory=createInventory(),player={grounded:true,elapsed:0}
  const bones=Object.fromEntries(Object.keys({...masks.L,...masks.R}).map(name=>[name,new Object3D()]))
  const body={bones,listeners:new Set(),id:'player',generation:1}
  let provider,serial=0
  const service={register(p){provider=p;return ()=>{}}}
  const ctx={player,avatar:{body,bones},city:{life:{commute:{aboard:1}}},controls:{arbitration:{service}},
    physics:{walls:{grid:{around:()=>[]}}},sound:{},get:id=>id==='inventory-and-ownership'?inventory:undefined,
    onCleanup:fn=>t.after(fn)}
  const tick=bindCabin(ctx,()=>coach)
  function move(u,v=0){
    const [x,z]=local(route13.x,route13.z,route13.angle,u,v)
    Object.assign(player,{x,y:route13.y+.356,z})
    for(const arm of [bones.ArmR,bones.ArmL])arm.position.set(x,route13.y+1.65,z)
  }
  function offer(key,u){
    const i=bus.targets.findIndex(q=>q.key===key&&q.u===u&&q.v>0)
    const o=provider.query({item:'fists',touch:{},lens:player}).find(o=>o.id===String(i))
    assert.ok(o,`${key} at ${u}`)
    return o
  }
  function press(key,u){
    return provider.begin({serial:++serial,signal:new AbortController().signal,report:()=>true},offer(key,u))
  }
  function step(dt){player.elapsed+=dt;tick(coach,dt)}
  move(2.5)
  return {bus,deck,move,offer,press,step}
}

for(const [key,u] of [['button',2.21],['pad',1.83]])test(`accepted ${key} replaces a rail hold without leaving Release rail`,t=>{
  const {bus,move,offer,press,step}=fixture(t)
  assert.equal(press('grip',2.5),'pending')
  step(.21)
  assert.equal(offer('grip',2.5).label,'Release rail')
  assert.equal(press(key,u),false) // Still in the rail's contact cooldown.
  assert.deepEqual(bus.read().grips,['player'])
  step(.2)
  assert.equal(press(key,u),'pending')
  step(.21);step(.2)
  move(.22);step(.1)
  assert.equal(offer('grip',.22).label,'Hold rail')
  assert.deepEqual(bus.read().grips,[])
  assert.equal(bus.read().bells,1)
  assert.equal(bus.read().assistance,key==='pad')
  assert.equal(press('grip',.22),'pending')
  step(.41)
  assert.equal(offer('grip',.22).label,'Release rail')
  assert.equal(press('grip',.22),'pending')
  step(.21)
  assert.equal(offer('grip',.22).label,'Hold rail')
  assert.equal(bus.read().bells,1)
})

test('replacing a rail hold on a sensor-equipped coach preserves the pending sensor contact',t=>{
  const {bus,deck,move,press,step}=fixture(t,true)
  deck.site.manualRear=true
  assert.ok(deck.operate('open'));deck.tick(2)
  assert.ok(bus.operate({green:true}))
  move(-.9,.7)
  assert.equal(press('grip',-.54),'pending')
  step(.41)
  assert.deepEqual(bus.read().grips,['player'])
  assert.equal(press('sensor',-1.264),'pending')
  step(2.1)
  assert.deepEqual(bus.read().grips,[])
  assert.equal(bus.read().pending,'sensor')
  assert.equal(deck.read().released,false)
  step(.1)
  assert.equal(deck.read().released,true)
})
