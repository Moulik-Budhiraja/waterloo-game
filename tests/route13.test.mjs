import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,site} from './world.mjs'
import {local} from '../src/geo.ts'
import {Shift} from '../src/ion.ts'
import {boardingFloor,layovers,onboardBus,route13 as bus} from '../src/terminal-plan.ts'

test('Route 13 moves its doors, floor, passenger and reader without displacing the 201',()=>{
  const shift=new Shift(),other=layovers[0]
  const original={...bus},fixed={...other}
  const point=(t,u,v)=>local(t.x,t.z,t.angle,u,v)
  const door=t=>point(t,t.doors[0],1.274)
  const blocked=t=>phys.blocked(door(t)[0],t.y+.42,door(t)[1],.24,1.5)
  const [x,z]=point(bus,bus.doors[0],.46)
  const p={x,y:bus.y+.259,z}
  const tick=time=>{shift.now=time;shift.platform(p);site.route13(shift,p)}
  shift.full.add(4235941)
  site.route13(shift,p)
  assert.ok(blocked(bus))
  assert.ok(!blocked(other))
  shift.full.clear()
  tick(29790)
  assert.equal(shift.aboard,4235941)
  assert.equal(shift.resident.ticket,0)
  assert.ok(!blocked(bus))
  for(const time of [29820,29822,29825,29829,29830,29890]){
    tick(time)
    assert.equal(blocked(bus),time<29830)
    assert.equal(onboardBus(p.x,p.z),bus)
    assert.ok(Math.abs(boardingFloor(p.x,p.z)-p.y)<1e-6)
    assert.ok(Math.abs((p.x-x)-(bus.x-original.x))<1e-6)
    assert.ok(Math.abs((p.z-z)-(bus.z-original.z))<1e-6)
    assert.ok(site.points.at(p.x,p.z).some(q=>q.route13&&Math.hypot(p.x-q.x,p.z-q.z)<1))
    assert.deepEqual(other,fixed)
    assert.ok(!blocked(other))
  }
  assert.ok(Math.abs(Math.hypot(p.x-x,p.z-z)-23)<.001)
  assert.equal(onboardBus(x,z),undefined)
  assert.equal(boardingFloor(x,z),undefined)
  assert.ok(!blocked(original))
  assert.ok(!phys.coach.blocked(x,original.y+.42,z,.24,1.5))
  assert.ok(!site.points.at(x,z)?.some(q=>q.route13))
})
