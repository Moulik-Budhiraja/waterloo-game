import test from 'node:test'
import assert from 'node:assert/strict'
import {BicycleService,rows} from '../src/things/bicycle-riding/index.ts'
import {fixture} from '../src/things/bicycle-riding/contact.ts'

test('braking below launch speed on the last compression tick cancels only that hop',()=>{
  for(const keepBraking of [false,true]){
    const bike=new BicycleService(),road=fixture('asphalt')
    let speed=0
    function ride(ticks,pedal,brake){
      bike.advance(ticks/120,()=>{
        for(const wheel of bike.wheels)wheel.sample(road)
        const step=bike.step(speed,{pedal,brake,steer:0},rows[bike.profile].v)
        speed=step.speed
        bike.commit(speed,step.turns)
        bike.motion(speed,step.travel,brake)
      })
    }
    // Pedal from rest to just under 1.9 m/s, then brake through compression.
    ride(142,1,0)
    bike.hop(speed)
    assert.equal(bike.events.at(-1).name,'compress')
    ride(17,0,1)
    assert.ok(speed>1&&!bike.air)
    ride(1,0,keepBraking?1:0)
    if(!keepBraking){
      assert.ok(speed>1&&bike.air)
      assert.equal(bike.events.at(-1).name,'takeoff')
      continue
    }
    assert.ok(speed>0&&speed<1)
    assert.ok(bike.wheels.every(w=>w.down&&!w.skidding))
    assert.equal(bike.air,false)
    assert.equal(bike.events.at(-1).name,'cancelled')
    ride(60,1,0)
    assert.ok(speed>1&&!bike.air)
    bike.hop(speed)
    ride(18,0,0)
    assert.ok(bike.air)
    assert.deepEqual(bike.events.map(e=>e.name),['compress','cancelled','compress','takeoff'])
  }
})
