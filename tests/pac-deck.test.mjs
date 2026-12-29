import {after,test} from 'node:test'
import assert from 'node:assert/strict'
import {Physics,Walker} from '../src/physics.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {ground,labels,plan,where} from './world.mjs'
import {SimulatedRooms} from './routes.mjs'

const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels)
const room=rooms.load(where('PAC'),1)
// Include the same indexed triangles that room rendering supplies to the solver.
room.body=room.m.geometry()
room.glazing=room.glass.geometry()
rooms.enter(room)
const bodies=physics.bodies=new PhysicsService(liveWorld({physics,plan,ground,rooms,sound:{}}))
const p=new Walker(),controller=new PlayerController(p,physics,bodies,()=>{})
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' != '+b)
after(()=>{
  controller.dispose()
  bodies.dispose()
  room.body.dispose()
  room.glazing.dispose()
})

test('one flush floor covers all six PAC lane approaches and both sides of each tile seam',()=>{
  function check(u,v){
    const [x,z]=room.world(u,v),y=physics.height(x,z)
    near(y,1.485)
    const hits=bodies.ray([x,y+.035,z],[x,y-.035,z]).filter(h=>h.part==='room')
    assert.equal(hits.length,1,'floor coverage at '+[u,v])
    near(hits[0].point[1],y)
    assert.ok(controller.canStand([x,y,z]).clear,'clearance at '+[u,v])
  }
  for(let lane=0;lane<6;lane++)check(51.55,-1.531+(lane-2.5)*2.09)
  for(const d of [-.03,.03]){
    for(const x of [23.036,56.698])check(x+d,2.88)
    for(const z of [-18.098,9.076])check(46,z+d)
  }
})

test('the PAC tanks keep their painted water and solid edges',()=>{
  for(const [u,v,w,d] of [[39.116,-1.531,22.86,12.54],[44.998,-12.333,11.777,6.87]]){
    assert.equal(physics.swimmable(...room.world(u,v)),false)
    // The centre line of the six-lane tank runs along a lane rope.
    const [x,z]=room.world(u,v+.5)
    const water=bodies.ray([x,room.y+.08,z],[x,room.y+.04,z]).find(h=>h.part==='room')
    assert.ok(water)
    near(water.point[1],room.y+.063)
    for(const [a,b] of [[w/2,0],[-w/2,0],[0,d/2],[0,-d/2]]){
      const [x,z]=room.world(u+a,v+b)
      assert.ok(physics.blocked(x,room.y+.381,z,.03,.01))
      assert.ok(!physics.blocked(x,room.y+.383,z,.03,.01))
    }
  }
})

test('the surveyed PAC lane four start clears, stops at the pad and backs away on dry tile',()=>{
  const x=-314.791618,z=-315.740331,yaw=2.850396
  p.teleport(x,physics.height(x,z),z,yaw)
  physics.walkY=p.y
  const start=controller.readMotion()
  const stand=controller.canStand(start.feet,start.shape,start.level)
  assert.ok(stand.clear,stand.reason)
  near(stand.support.y,1.485)
  const motion=[]
  let contact,stopped
  controller.onMotion(e=>{
    if(e.kind==='contact')contact??=e
    if(e.kind==='motion')motion.push(e.after)
  })
  for(let i=0;i<120;i++){
    controller.frame()
    const forward=i<60?1:i>=78&&i<102?-1:0
    controller.collect(1/60,{forward,right:0,run:false,jump:false},yaw)
    bodies.advance(1/60)
    if(i===77)stopped=[p.x,p.z]
  }
  assert.equal(motion.length,240)
  for(const {owner,state,feet:[x,y,z]} of motion){
    assert.equal(owner,'walker')
    assert.equal(state,'supported')
    near(y,1.485)
    assert.ok(room.toRoom([x,z])[0]>=50.9565+.29-.00001)
  }
  assert.ok(contact)
  assert.equal(contact.after.step,37)
  assert.equal(contact.contact.part,'room')
  const [u,,v]=contact.contact.point
  near(room.toRoom([u,v])[0],50.9565)
  near(Math.hypot(stopped[0]-x,stopped[1]-z),.3035)
  near(Math.hypot(p.x-stopped[0],p.z-stopped[1]),.6755)
})
