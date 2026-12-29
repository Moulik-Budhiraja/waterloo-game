import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,site} from './world.mjs'
import {local} from '../src/geo.ts'
import {Shift} from '../src/ion.ts'
import {accessDecks,boardingFloor,layovers,onboardBus,route13 as bus} from '../src/terminal-plan.ts'
import {access} from '../src/things/grt-bus-fleet/access.ts'

test('scheduled Route 13 holds the exit for a late crossing without admitting the player',t=>{
  const shift=new Shift(),equipment=access(1.295),u=bus.doors[0]
  const previous=accessDecks.get(bus)
  accessDecks.set(bus,equipment)
  t.after(()=>{if(previous)accessDecks.set(bus,previous);else accessDecks.delete(bus)})
  shift.now=29819
  shift.network={id:4235941,rows:[{id:4235941,time:29820}],distance:0,open:true,admit:true}
  const rider=shift.resident
  rider.stage=4
  const cash=rider.cents
  const p={}
  function stand(v){
    const [x,z]=local(bus.x,bus.z,bus.angle,u,v)
    Object.assign(p,{x,z,y:boardingFloor(x,z)??bus.y+.16})
    equipment.boxes.splice(0,equipment.boxes.length,{u,v,h:p.y-bus.y+.88,du:.56,dv:.42,dh:1.76})
    shift.platform(p)
    site.route13(shift,p)
  }
  stand(2.2)
  equipment.tick(2)
  stand(1.45) // In the door sweep, still outside the onboard boundary.
  assert.equal(shift.inside(p),false)
  shift.network.open=shift.network.admit=false
  stand(1.45)
  assert.ok(equipment.passage())
  stand(.46)
  assert.ok(shift.inside(p))
  equipment.tick(2)
  stand(.46)
  assert.ok(equipment.passage())
  assert.equal(bus.closed,false)
  assert.equal(equipment.read().ready,false)
  assert.equal(shift.act(p),false)
  assert.equal(shift.aboard,0)
  assert.equal(shift.passengers.size,0)
  assert.deepEqual([rider.stage,rider.ticket,rider.cents],[4,0,cash])

  stand(1.45)
  assert.ok(equipment.passage())
  stand(2.2)
  equipment.tick(2)
  stand(2.2)
  assert.equal(bus.closed,true)
  assert.equal(equipment.read().ready,true)
  assert.equal(shift.aboard,0)
})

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
