import test from 'node:test'
import assert from 'node:assert/strict'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,plan,labels} from './world.mjs'
import {floor,SimulatedRooms} from './routes.mjs'

test('both Engineering 7 elevator banks return to their own landing on each floor',()=>{
  const building=where('PSE'),start=floor(building,1)
  assert.equal(start.elevators.length,2)
  for(const bank of start.elevators){
    const rooms=new SimulatedRooms(new Physics(plan),labels),p=new Walker(),chase=new Chase()
    rooms.enter(start)
    p.teleport(bank.x,start.y,bank.z,0)
    for(const level of [2,1]){
      rooms.selectedLift=rooms.liftAt(p)
      assert.ok(rooms.selectedLift)
      rooms.choose(level,p,chase)
      rooms.selectedLift=undefined
      assert.equal(rooms.active.level,level)
      const expected=floor(building,level).elevators.find(l=>l.x===bank.x&&l.z===bank.z)
      assert.ok(expected)
      assert.equal(rooms.liftAt(p),expected)
    }
  }
})
