import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Walker,Physics} from '../src/physics.ts'
import {local} from '../src/geo.ts'
import {curlingHall,graniteCenter} from '../src/park-club-plan.ts'
import {actions} from './activity.mjs'
import {SimulatedRooms} from './routes.mjs'
import {site,plan,where,labels,interior} from './world.mjs'

test('Granite blocks only the moving stone and allows replay as soon as it stops',()=>{
  const phys=new Physics(plan),rooms=new SimulatedRooms(phys,labels)
  const r=interior(where(curlingHall),1)
  rooms.enter(r)
  const sheets=actions(r).filter(q=>q.motion==='curl').sort((a,b)=>r.toRoom([a.x,a.z])[1]-r.toRoom([b.x,b.z])[1])
  const [first,adjacent]=sheets
  const stone=r.group.getObjectByName('Curling stone 1'),start=stone.position.clone()
  const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:[]}
  const offer=()=>life.offer(p,cam,rooms,site,crowd)?.point
  const deliver=()=>life.act(p,cam,rooms,site,crowd,{})
  function approach(q){
    const [x,z]=local(q.x,q.z,q.yaw,0,-1.131)
    p.teleport(x,r.y,z,q.yaw+Math.PI)
    cam.place(p.heading,.13)
    cam.tick(0,p,phys,true)
  }
  function advance(frames){
    for(let i=0;i<frames;i++){
      life.step(1/60,p,{forward:0,right:0,run:false,jump:false},cam,phys)
      r.activity.tick(1/60,p)
      cam.tick(1/60,p,phys)
    }
  }
  approach(first)
  assert.equal(offer(),first)
  deliver()
  // The next sheet is free as soon as the player has let go.
  approach(adjacent)
  advance(120)
  assert.notEqual(offer(),adjacent)
  advance(12)
  assert.equal(offer(),adjacent)
  approach(first)
  assert.notEqual(offer(),first)
  advance(349-132) // The shared 5.8 s cooldown has expired, but this stone is sliding.
  const moving=stone.position.clone()
  assert.ok(moving.distanceTo(start)>25)
  assert.notEqual(offer(),first)
  deliver()
  assert.equal(life.motion,undefined)
  assert.ok(stone.position.equals(moving))
  approach(adjacent)
  assert.equal(offer(),adjacent)
  approach(first)
  advance(772-349)
  assert.notEqual(offer(),first)
  advance(1) // Frame 773 is the first after the 12.88 s stop, before automatic reset.
  assert.ok(Math.abs(stone.position.x-graniteCenter-17.3735)<.002)
  assert.equal(offer(),first)
  deliver()
  assert.equal(life.motion,'curl')
  assert.ok(stone.position.distanceTo(start)<.001)
  advance(30)
  assert.ok(stone.position.distanceTo(start)>1)
})
