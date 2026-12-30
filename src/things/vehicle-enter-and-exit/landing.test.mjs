import test from 'node:test'
import assert from 'node:assert/strict'
import {Driving} from '../../driving.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {registerOwners} from '../player-activity-state/live.ts'
import {occupancy} from '../vehicle-framework/occupancy.ts'
import {Entry} from './entry.ts'

function fixture(){
  const car={x:0,y:0,z:0,a:0,parking:{key:'lot/4'}}
  const physics={height:()=>0,wet:()=>false,blocked:()=>false}
  const drive=new Driving({around:()=>[car]},physics)
  const seats=occupancy(),activity=createActivity()
  registerOwners(activity)
  const services={'vehicle-framework':{...seats,read:()=>({leases:['page'],generation:1})},'player-activity-state':activity}
  const player={x:1.61,y:0,z:1,elapsed:0,assistedStep(_,dx,dz){this.x+=dx;this.z+=dz}}
  const city={drive,state:{data:{}},cam:{},motors:{split:()=>()=>{},update(){}}}
  const entry=new Entry({get:key=>services[key],player,city,physics,sound:{},
    avatar:{group:{scale:{setScalar(){}}}},controls:{keys:new Set(),stickX:0,stickY:0,input:{}}})
  // Supply a front passenger choice without a vehicle model or rendered sockets.
  const id='parked',move={actor:'player',id,place:'passenger',passage:'front-right',exit:false}
  entry.preview=()=>({car,id,key:car.parking.key,move,sign:1,rear:false,slide:false,locked:false,
    generation:1,revision:1,landing:drive.landing(1,car)})
  const choice=entry.preview()
  function displace(by=.437){
    car.z=-by
    assert.equal(entry.preview().landing.v,choice.landing.v)
    assert.equal(drive.nearby(player,car),car)
  }
  function released(){
    assert.equal(entry.active,false)
    assert.ok(!activity.read().action)
    assert.deepEqual(seats.manifest(id).held,[])
    assert.equal(seats.occupant('player'),null)
  }
  return {entry,car,choice,player,displace,released,held:()=>seats.manifest(id).held.length}
}

test('a shifted door invalidates a cached offer even with the same landing slot',()=>{
  const {entry,choice,displace,released}=fixture()
  displace()
  entry.start(choice,assert.fail)
  released()
  entry.start(entry.preview(),assert.fail)
  assert.equal(entry.active,true)
})

test('small settling permits approach; displacement cancels before another assisted step',()=>{
  const {entry,car,choice,player,displace,released}=fixture()
  car.z=-.01
  entry.start(choice,assert.fail)
  entry.step(1/60)
  assert.ok(player.z<1)
  const z=player.z
  displace()
  entry.step(1/60)
  assert.equal(player.z,z)
  released()
})

test('a displacement after stance releases the seat before contact and withdraws',()=>{
  const {entry,choice,player,displace,released,held}=fixture()
  player.z=choice.landing.z
  entry.start(choice,assert.fail)
  entry.step(.3)
  assert.equal(entry.readPassage('player').time,.3)
  assert.equal(held(),1)
  displace()
  entry.step(.1)
  assert.equal(held(),0)
  assert.ok(entry.readPassage('player').time<.3)
  entry.step(.3)
  released()
})

test('a bump beyond settling withdraws even while the player is still within reach',()=>{
  const {entry,choice,player,displace,released,held}=fixture()
  player.z=choice.landing.z
  entry.start(choice,assert.fail)
  entry.step(.3)
  assert.equal(held(),1)
  displace(.033)
  entry.step(.1)
  assert.equal(held(),0)
  entry.step(.3)
  released()
})
