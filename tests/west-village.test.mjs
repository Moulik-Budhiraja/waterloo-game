import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {where,plan,labels,site,ground,navigation,phys} from './world.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {village,vWorld,westLevels} from '../src/west-plan.ts'
import {Billiards} from '../src/west-pool.ts'
import {cueAngle,tipStroke,strike} from '../src/west-cue.ts'

const l=where(village),levels=westLevels(village)
const rooms=levels.map(n=>floor(l,n))
for(const r of rooms)r.layers=rooms

test('Village 1 court, east and west entrances and split roofs match the 2026 footprint',()=>{
  assert.equal(l.b.name,'Student Village 1 Central Complex')
  assert.ok(Math.abs(l.b.h-9.7)<.36)
  // Independent entry and court positions from the 10 cm imagery.
  for(const [x,z] of [[-40.19,.79],[38.96,-14.034],[-1.922,25.062],[-11.06,-31.91]]){
    const p=vWorld(x,z)
    assert.ok(l.doors.some(q=>Math.hypot(q.x-p[0],q.z-p[1])<.18))
    assert.ok(Math.abs(plan.floor(...p)-l.b.base)<.18)
    assert.ok(!phys.blocked(p[0],l.b.base+.16,p[1]))
  }
  const p=vWorld(-19.5,-17.93)
  const marks=[...new Set([...site.points.cells.values()].flat())]
    .filter(q=>q.motion==='throw'&&Math.hypot(q.x-p[0],q.z-p[1])<10)
  assert.equal(marks.length,2)
  for(const q of marks){
    assert.ok(Math.abs(Math.hypot(q.x-p[0],q.z-p[1])-6.1)<.13)
    assert.ok(!phys.blocked(q.x,q.y+.13,q.z))
    assert.equal(plan.at(q.x,q.z),undefined)
  }
})

test('the north receiving court sits below the sidewalk and the service door',()=>{
  // Vehicle-side returns under the V1 canopy, independent of the walkway.
  for(const [u,v,h] of [[-7.96,-32.07,8.66],[-8.073,-36.15,8.664],[-9.147,-40.69,8.71],
    [-8.783,-48.845,9.047],[-5.729,-46.638,8.991]]){
    assert.ok(Math.abs(ground.at(...vWorld(u,v))-h)<.192)
  }
  const stair=[[-11.057,-37.518],[-11.057,-33.156],[-11.057,-30.168,'V1',1]]
  walk([...stair,stair[1],stair[0]],1,world=>{world.outdoor=phys.outdoor})
  const path=[[-13.07,-48.198],[-13.112,-32.527],[-11.053,-32.527],stair[2]]
  walk([...path,path[2],path[1],path[0]],1,world=>{world.outdoor=phys.outdoor})
})

test('every Village 1 seating and activity prompt is available from a clear route',()=>{
  assert.deepEqual(levels,[0,1,2])
  for(const r of rooms){
    const nav=navigation(r,.185)
    assert.deepEqual(clearFloor(r,nav),[])
    assert.ok(nav.components[nav.main]>[800,2100,2300][r.level])
    for(const p of [...nav.targets,...r.zones.map(z=>z.p)])assert.equal(nav.component(p,.529),nav.main,r.level+' '+p)
    const points=actions(r)
    assert.ok(points.filter(p=>p.seat!==undefined).length>[70,200,80][r.level])
    for(const q of approaches(r,points,.205))assert.ok(q.positions.length,q.point.label+' '+q.centre)
  }
  const offers=actions(rooms[1])
  for(const label of ['Play piano','Break the rack','Sink the yellow','Order lunch','Order a burger','Get a bowl']){
    assert.ok(offers.some(q=>q.label===label))
  }
})

test('walk both stairways and return under the sloped roof light with all three floors loaded',()=>{
  walk([[-6.175,-10.298,'V1',1],[7.195,-10.298,'V1',2],[7.16,-12.629,'V1',2],
    [6.356,-10.298,'V1',2],[-6.178,-10.298,'V1',1]])
  walk([[30.259,-20.443,'V1',0],[30.259,-26.873,'V1',0],[32.48,-26.873,'V1',0],
    [32.48,-21.098,'V1',1],[32.48,-26.873,'V1',1],[30.259,-26.873,'V1',1],[30.259,-21.098,'V1',0]])
  for(const [n,x] of [[0,32.487],[1,30.25]]){
    const r=rooms[n],[u,v]=r.world(x,-22.016)
    assert.ok(r.barriers.blocked(u,r.y+.13,v,.277,1.388))
  }
})

test('the Village 1 elevator returns to the same public lobby on each floor',()=>{
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker(),cam=new Chase()
  const r=rooms[1],{x,z}=r.lift
  scene.enter(r);p.teleport(x,r.y,z,0)
  for(const n of [2,0,1]){
    scene.choose(n,p,cam)
    assert.equal(scene.active,rooms[n])
    assert.ok(scene.liftAvailable(p))
    assert.ok(!world.blocked(p.x,p.y+.13,p.z))
    assert.ok(Math.abs(world.height(p.x,p.z)-p.y)<.04)
  }
})

test('the cue strikes once, rolls without tunnelling and sinks both mirrored practice balls',()=>{
  assert.equal(tipStroke(strike),0)
  assert.ok(tipStroke(strike-.08)<-.096&&tipStroke(strike+.082)>.102)
  assert.equal(cueAngle(0,.095,true),0)
  assert.ok(cueAngle(0,-.756)<0&&cueAngle(0,.756)>0)
  const drill=new Billiards()
  for(const hand of [1,-1]){
    drill.reset(true);drill.hit(0)
    assert.equal(Math.sign(drill.balls[1].x),hand)
    drill.advance(2)
    assert.ok(drill.balls[1].fall>0)
  }
  const simulate=hz=>{
    const game=new Billiards()
    game.reset();game.hit(.011)
    const initial=Math.hypot(game.balls[0].vx,game.balls[0].vz)
    for(let j=0;j<hz*4;j++){
      game.advance(1/hz)
      for(const b of game.balls){
        assert.ok(Math.abs(b.x)<.601&&Math.abs(b.z)<1.179)
        assert.ok(Math.hypot(b.vx,b.vz)<=initial)
      }
    }
    return game.balls
  }
  const a=simulate(30)
  assert.deepEqual(a,simulate(144))
  assert.ok(a.filter(b=>b.z<0||b.fall).length>2)
})

test('laundry, music and pool cues move their visible parts in sync with the player',()=>{
  const run=(level,title)=>{
    const r=rooms[level],q=actions(r).find(q=>q.label===title)
    const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker(),cam=new Chase(),life=new Life()
    const crowd={selected:[]},notes=[]
    const {positions}=approaches(r,[q])[0]
    const [u,v,a]=positions[Math.floor(positions.length*.5)]
    const [x,z]=r.world(u,v)
    scene.enter(r);p.teleport(x,r.y,z,a);cam.place(a,.144)
    life.act(p,cam,scene,site,crowd,{engine:{piano:(...q)=>notes.push(q)}})
    assert.equal(life.motion,q.motion)
    const tick=t=>r.activity.tick(t,p)
    return {tick,notes,group:r.group,life,p}
  }
  {
    const {tick,notes,group}=run(0,'Start the dryer')
    const drum=group.getObjectByName('Dryer drum')
    tick(.211);assert.equal(drum.rotation.z,0)
    tick(.862);assert.ok(drum.rotation.z<-.1)
    tick(9);const angle=drum.rotation.z
    tick(1);assert.equal(drum.rotation.z,angle)
    assert.equal(notes.length,2)
  }
  {
    const {tick,notes,group,life}=run(1,'Play piano')
    const keys=group.getObjectByName('Piano keys')
    assert.equal(keys.count,88)
    assert.ok(life.seat)
    assert.equal(notes.length,12)
    const heights=()=>{
      const m=new Matrix4()
      return Array.from({length:88},(_,i)=>{keys.getMatrixAt(i,m);return m.elements[13]})
    }
    const idle=heights();tick(.273)
    assert.equal(heights().filter((y,i)=>y<idle[i]-.001).length,2)
    tick(2.7);assert.deepEqual(heights(),idle)
  }
  for(const label of ['Break the rack','Sink the yellow']){
    const {tick,group,notes}=run(1,label)
    tick(.253)
    const visible=[]
    group.traverse(o=>{if(o.name==='Pool cue'&&o.visible)visible.push(o)})
    assert.equal(visible.length,1);assert.equal(notes.length,0)
    tick(.235);assert.ok(notes.length)
    tick(.836);assert.ok(!visible[0].visible)
  }
})

test('the exterior stair by the east doors opens into the terrace in both directions',()=>{
  for(const offset of [-.329,0,.313]){
    const x=44.966+offset,u=40.031+offset,v=-22.983-offset,t=-16.412
    walk([[x,-14.645],[x,-18.121],[x,v],[u,v],[u,t],[37.489,t,'V1',2],
      [u,t],[u,v],[x,v],[x,-18.121],[x,-14.645]],2,w=>{w.outdoor=phys.outdoor})
  }
})
