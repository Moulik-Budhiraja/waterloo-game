import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {SimulatedRooms} from '../../../tests/routes.mjs'
import {where,plan,labels} from '../../../tests/world.mjs'
import {Life} from '../../../src/life.ts'
import {Chase} from '../../../src/camera.ts'
import {Physics,Walker} from '../../../src/physics.ts'
import {setup} from '../../../src/things/furniture-interactions/thing.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {connect} from '../../../src/things/smart-object-actions/benches.ts'
import {smartCourts} from '../../../src/things/smart-object-actions/thing.ts'
import {reserveChairs} from '../../../src/things/sit-anywhere/occupancy-qa.ts'
import {Grid} from '../../../src/geo.ts'
import {courses} from './routes.mjs'

function aisle(){
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels)
  const room=rooms.load(where('MC'),2),player=new Walker(),life=new Life(),cam=new Chase()
  rooms.enter(room)
  const {pose:[x,z,yaw,pitch]}=courses().find(c=>c.id==='mc-chair')
  player.teleport(x,physics.height(x,z),z,yaw)
  cam.place(yaw,pitch)
  cam.tick(0,player,physics,true)
  return {physics,rooms,room,player,life,cam,x,z}
}

test('an unconverted row transfers from the aisle while registered and single seats keep their owner',t=>{
  const {physics,rooms,room,player,life,cam,x,z}=aisle()
  const signal=new AbortController().signal,inventory=createInventory()
  const services={'inventory-and-ownership':inventory,'food-and-drink-items':{attach(){}},
    'interaction-arbitration':{register:()=>()=>{}},
    'furniture-asset-contract':furniture(signal,{inventory,damage:new DamageModel()})}
  const cleanup=[],people={selected:[]}
  t.after(()=>{for(const undo of cleanup.reverse())undo()})
  const service=setup({physics,rooms,player,people,city:{life},avatar:{group:new Group(),bones:{}},
    camera:cam.camera,signal,clock:{current:()=>({minute:720})},get:id=>services[id],onCleanup:fn=>cleanup.push(fn)})
  const offers=life.candidates(player,cam,rooms,room.activity,people)
  const choice=offers.find(({point:q})=>q&&Math.hypot(q.x+141.364851,q.z+201.317494)<.001)
  const q=choice.point,handle={winner:{verb:'sit'}}
  assert(q.left&&q.right)
  const u=1-.732/Math.hypot(q.x-x,q.z-z)
  assert(physics.blocked(x+(q.x-x)*u,player.y+.11,z+(q.z-z)*u))
  assert.equal(service.use(choice,handle),undefined)
  life.execute(player,cam,rooms,room.activity,people,{},choice)
  assert.equal(life.seat.point,q)
  life.stand(player)
  assert.deepEqual([player.x,player.z],[x,z])
  // The deliberately unrigged avatar cannot begin an animated approach.
  // The owning service must refuse it instead of falling through to Life.
  const single=offers.find(({point:p})=>p?.seat!==undefined&&!p.left&&!p.right)
  assert.equal(service.use(single,handle),false)
  const unregister=service.register(q,{centre:q,kind:'chair',target:'left'})
  assert.equal(service.use(choice,handle),false)
  unregister()
  assert.equal(service.use(choice,handle),undefined)
})

test('the owner requires a local court and releases a real lock if posing its occupant fails',t=>{
  const {physics,rooms,room,player,life,cam}=aisle(),city={life,cam}
  const target=[-141.364851,3.973,-201.317494]
  const people={selected:[],seats:new Grid(36),guidance:new Map(),encounters:{active:new Map()},flee:new Map(),
    models:[],appearance:()=>({palette:0}),createBody:()=>({
      group:new Group(),ambient:{},material:{dispose(){}},releaseRig(){},
      identify(role,id){this.body={id:JSON.stringify([role,id])}},
      pose(){throw Error('interrupted pose')}
    })}
  const ctx={physics,rooms,city,player,people}
  const live=connect(ctx,{},[],null)
  t.after(()=>{smartCourts.delete(city);live.dispose()})
  life.bench={}
  ctx.get=id=>id==='sit-anywhere'?life.bench:live.service
  assert.throws(()=>reserveChairs(ctx,target),/Missing room occupancy owner/)
  smartCourts.set(city,{syncRooms:live.sync})
  const before=life.candidates(player,cam,rooms,room.activity,people).map(o=>o.point)
  const released=[]
  live.service.subscribe({phase:'released'},e=>released.push(e))
  assert.throws(()=>reserveChairs(ctx,target),/interrupted pose/)
  assert.equal(released.length,1)
  assert(before.length>1&&before.every(q=>live.bridge.free(q)))
})
