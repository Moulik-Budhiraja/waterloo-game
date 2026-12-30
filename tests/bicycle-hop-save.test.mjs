import test from 'node:test'
import assert from 'node:assert/strict'
import {BicycleService} from '../src/things/bicycle-riding/index.ts'
import {solve} from '../src/things/bicycle-riding/road.ts'
import {groundedSave,snapshot} from '../src/things/bicycle-riding/save.ts'

test('airborne saves use the last grounded tick, not the previous checkpoint',()=>{
  const bike=new BicycleService(),at={x:0,y:0,set(x,y){Object.assign(this,{x,y})}}
  bike.bench=true
  const ride={bike,vehicles:[{at,yaw:0}],phys:{height:()=>0},speed:4,distance:0,charge:100}
  const history=groundedSave(ride),old=history.save()
  function tick(){
    history.beforeStep()
    assert(solve(ride,{pedal:0,brake:0,steer:0},[],()=>assert.fail('unexpected fall')))
  }
  bike.hop(ride.speed)
  for(let i=0;i<17;i++)tick()
  const grounded=snapshot(ride)
  assert.notEqual(grounded.z,old.z)
  tick()
  assert(bike.air)
  for(let i=0;i<20;i++)tick()
  assert.notEqual(snapshot(ride).z,grounded.z)
  assert.deepEqual(history.save(),grounded)
  for(let i=0;i<50;i++)tick()
  assert(!bike.air)
  assert.deepEqual(history.save(),snapshot(ride))
})
