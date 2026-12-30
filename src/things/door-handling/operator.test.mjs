import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {Leaf,bindPhysics} from './hinge.ts'
import {Operator,overlaps} from './operator.ts'
import {Linkage,Plate} from './pair.ts'
import {approach,Telescope} from './telescope.ts'

const near=(a,b,eps=1e-7)=>assert(Math.abs(a-b)<=eps,a+' vs '+b)
const at={x:0,y:0,z:0,yaw:0}
const body=(z,x=0)=>({id:'player',x,y:0,z,h:1.74,r:.3})
const advance=(s,seconds)=>{for(let i=0;i<Math.round(seconds/dt);i++)s.advance(dt)}
test('a partial depression returns from its actual depth',()=>{
  const plate=new Plate(new Group())
  plate.press(.25);near(plate.depth,0)
  plate.press(.275);near(plate.depth,.001)
  plate.release(1);plate.spring(1.06);near(plate.depth,.0005)
  plate.spring(1.12);near(plate.depth,0)
  plate.press(.3);near(plate.depth,.002)
})
test('approach requires connected-height feet moving inward inside both jambs',()=>{
  const sample=(v,y=0,u=0)=>({u,v,y})
  for(const side of [-1,1]){
    const from=sample(side*2.001)
    assert(!approach(sample(side*3),from,4))
    assert(!approach(from,sample(side*2,.301),4))
    assert(!approach(from,sample(side*2,0,2.001),4))
    assert(!approach(sample(side),sample(side),4))
    assert(!approach(sample(side),sample(2*side),4))
    assert.equal(approach(from,sample(side*2,.3,2),4).side,side)
    near(approach(from,sample(-3*side),4).v,2*side)
  }
})
test('presence includes wheels, tall loads and a stationary person without permission',()=>{
  assert(overlaps(at,{...body(.72),eligible:false},2,2,.42))
  assert(!overlaps(at,body(.721),2,2,.42))
  assert(overlaps(at,{...body(.4),h:.04},2,2,.42))
  assert(overlaps(at,{...body(.4),y:2},2,2,.42))
  assert(!overlaps(at,{...body(.4),y:2.001},2,2,.42))
})
test('one command, reversible timer, no demand accrued while power is lost',()=>{
  const op=new Operator(2),events=[],emit=e=>events.push(e)
  op.command(true)
  for(let i=0;i<240;i++)op.before(dt,'visitor',emit)
  near(op.delay,2)
  for(let i=0;i<240;i++)op.before(dt,undefined,emit)
  assert.equal(op.motion,'closing')
  assert.equal(op.before(dt,'parcel',emit),1)
  assert.deepEqual(events,['closing','reverse'])
  op.supply(false);op.supply(true)
  assert.equal(op.before(dt,undefined,emit),0)
})
test('shared operator stops both leaves at a person, restarts clear, reverses during return',()=>{
  const s=new PhysicsService(),leaves=[1,-1].map(i=>new Leaf(at,i)),events=[]
  leaves.forEach(l=>bindPhysics(s,l))
  const motor=new Linkage(leaves,{},e=>events.push(e)),bodies=[body(-.55,-.3)]
  s.beforeStep((_,tick)=>motor.step(s,tick,bodies))
  assert(motor.activate())
  advance(s,1.5)
  const q=leaves[0].q
  assert(q>0&&q<.5)
  near(leaves[1].q,q)
  assert.equal(events.filter(e=>e==='blocked').length,1)
  bodies.pop()
  advance(s,3)
  near(leaves[0].q,1)
  assert(motor.activate())
  advance(s,6.7)
  near(leaves[0].q,.5)
  bodies.push(body(.4))
  advance(s,1.5)
  near(leaves[1].q,1)
  assert.equal(events.filter(e=>e==='reverse').length,1)
  s.dispose()
})
function bank(){
  const s=new PhysicsService(),events=[],d={width:4.333,height:2.7,open:0,center:[0,0],y:.005,yaw:0,
    parts:Array.from({length:4},()=>new Group())}
  const ctx={physics:{height:()=>0},sound:{}},bodies=[body(2.1)]
  const motor=new Telescope(ctx,s,d,'test',(event,data)=>events.push({event,...data}))
  s.beforeStep((_,tick)=>motor.step(tick,bodies))
  motor.resetApproach(bodies)
  return {s,d,motor,ctx,bodies,events}
}
test('real four-body telescope follows the offset rails and waits from last protected step',()=>{
  const {s,d,motor,ctx,bodies,events}=bank()
  assert(ctx.physics.movingDoors.blocked(0,.14,-.17,.3,1.56))
  bodies[0].z=2
  advance(s,dt);near(d.open,0)
  advance(s,.4)
  near(d.open,.5)
  advance(s,.4)
  near(d.open,1)
  assert(!ctx.physics.movingDoors.blocked(0,.14,-.17,.3,1.56))
  for(const [i,o] of d.parts.entries()){
    near(Math.abs(o.position.x),2.726125)
    near(o.position.z,i<2?-.170:-.136)
  }
  bodies.push({...body(0),id:'protected',eligible:false})
  advance(s,3)
  near(d.open,1)
  bodies.pop()
  advance(s,2.6)
  near(d.open,.5)
  bodies.push({...body(.40),id:'cart',eligible:false})
  advance(s,.40)
  near(d.open,1)
  assert.equal(events.filter(e=>e.event==='reverse').length,1)
  assert.equal(events.filter(e=>e.event==='sensor').length,1)
  motor.dispose();motor.dispose()
  assert.equal(ctx.physics.movingDoors,undefined);assert.equal(s.states().length,0)
  s.dispose()
})
test('a blocked, unsupported or unpowered approach cannot request passage',()=>{
  const {s,d,motor,ctx,bodies,events}=bank()
  const wall=s.registerBody({owner:'fixture',id:'glass',mode:'static',position:[0,1,.75],
    parts:[{id:'pane',shape:{kind:'box',half:[1,1,.005]}}]})
  assert(wall.ok)
  bodies[0].z=1.95;advance(s,.5)
  wall.remove()
  ctx.physics.height=()=>.301
  bodies[0].z=1.9;advance(s,.5)
  ctx.physics.height=()=>0
  motor.supply(false);bodies[0].z=1.8;advance(s,.5)
  motor.supply(true);advance(s,.5)
  near(d.open,0)
  assert.equal(events.length,0)
  bodies[0].z=1.7;advance(s,.4)
  near(d.open,.5)
  motor.supply(false);advance(s,1);motor.supply(true);advance(s,1)
  near(d.open,.5)
  motor.dispose();s.dispose()
})
test('a fresh seated bank responds from the inside, even with a stationary ineligible volume outside',()=>{
  const {s,d,motor,bodies,events}=bank()
  bodies[0].z=-2.15
  bodies.push({...body(.5,1.5),id:'cart',r:.2,eligible:false})
  motor.resetApproach(bodies)
  advance(s,.1)
  assert.equal(events.length,0)
  bodies[0].z=-2
  advance(s,dt)
  assert.equal(events[0].side,-1)
  advance(s,.8)
  near(d.open,1)
  advance(s,2.1)
  near(d.open,1)
  motor.dispose();s.dispose()
})
test('a pocket obstruction cuts belt sound and clearing it resumes only the unspent stroke',()=>{
  const {s,d,motor,bodies,events}=bank()
  bodies[0].z=2
  bodies.push({...body(-.17,2.8),id:'wheel',r:.10,h:.07,eligible:false})
  advance(s,.9)
  const q=d.open
  assert(q>0&&q<1)
  assert.deepEqual(events.filter(e=>e.event==='sound').map(e=>e.sound),['belt-start','belt-stop'])
  advance(s,1);near(d.open,q)
  bodies.pop();advance(s,dt)
  near(d.open,q+dt/.8)
  advance(s,.8)
  near(d.open,1)
  assert.deepEqual(events.filter(e=>e.event==='sound').map(e=>e.sound),['belt-start','belt-stop','belt-start','belt-stop'])
  motor.dispose();s.dispose()
})
test('acoustic paths follow glass, rails and clear openings and release on unload',async()=>{
  const {AudioService}=await import('../audio-system/index.ts')
  const {Acoustics}=await import('./acoustics.ts')
  const sound=new AudioService(),surfaces=new Acoustics()
  const {s,motor,bodies}=bank()
  const layout={b:{id:1},edges:{4:{door:{t:4,w:4.333}}}}
  const path=(x,y)=>sound.geometry.trace({x,y,z:1},{x,y,z:-1})
  surfaces.update(sound,[],motor,layout)
  near(path(.4,1.5),.5);near(path(.4,1.02),.75)
  bodies[0].z=2;advance(s,.41)
  surfaces.update(sound,[],motor,layout)
  near(path(.4,1.5),0);near(path(1.5,1.5),.5)
  surfaces.clear();motor.dispose();s.dispose()
  near(path(1.5,1.5),0)
  const pair=[new Leaf(at,1),new Leaf(at,-1)]
  surfaces.update(sound,pair)
  near(path(-.4,1.5),.5);near(path(.05,1.5),.75)
  pair[0].q=1;pair[0].revision++
  surfaces.update(sound,pair)
  near(path(-.4,1.5),0);near(path(.4,1.5),.5)
  surfaces.clear()
  surfaces.update(sound,[pair[1]])
  near(path(.4,1.5),.5)
  surfaces.clear();sound.dispose()
})
test('a visitor can pause within two metres and resume after the bank has seated',()=>{
  const {s,d,motor,bodies,events}=bank()
  bodies[0].z=1.8;advance(s,4.1)
  near(d.open,0)
  assert.equal(events.filter(e=>e.event==='sensor').length,1)
  bodies[0].z=1.75;advance(s,.4)
  near(d.open,.5)
  assert.equal(events.filter(e=>e.event==='sensor').length,2)
  motor.dispose();s.dispose()
})
test('manual handoff keeps each angle and a second command cannot double the rate',()=>{
  const s=new PhysicsService(),leaves=[1,-1].map(i=>new Leaf(at,i)),events=[]
  leaves[0].q=.5
  leaves.forEach(l=>bindPhysics(s,l))
  const motor=new Linkage(leaves,{},e=>events.push(e))
  s.beforeStep((_,tick)=>{if(motor.active)motor.step(s,tick,[])})
  assert(motor.activate())
  near(leaves[0].q,.5);near(leaves[1].q,0)
  advance(s,.75)
  near(leaves[0].q,.84375);near(leaves[1].q,.15625)
  assert(motor.activate())
  advance(s,.75)
  near(leaves[0].q,1);near(leaves[1].q,.5)
  motor.disengage()
  near(leaves[0].q,1);near(leaves[1].q,.5)
  assert(leaves.every(l=>l.motion==='waiting'))
  assert.equal(events.filter(e=>e==='sound').length,2)
  s.dispose()
})
test('one sensor request when a single step straddles the sill asymmetrically',()=>{
  const {s,d,motor,bodies,events}=bank()
  bodies[0].z=2
  advance(s,dt);advance(s,.8)
  near(d.open,1)
  for(const z of [.004,-.012,-.35,-.7,-.65]){
    bodies[0].z=z;advance(s,dt)
  }
  assert.deepEqual(events.filter(e=>e.event==='sensor').map(e=>e.side),[1,-1])
  motor.dispose();s.dispose()
})
