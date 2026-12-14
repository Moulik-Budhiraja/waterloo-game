import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Walker,Physics} from '../src/physics.ts'
import {local,wrap} from '../src/geo.ts'
import {approaches} from './activity.mjs'
import {SimulatedRooms} from './routes.mjs'
import {site,plan,where,labels,interior,navigation} from './world.mjs'
import {tennisHall,curlingHall,graniteCenter,indoorCourts,rinkSheet,servery,serveryHall,stadiumHall} from '../src/park-club-plan.ts'
import {clearFloor} from './park-structure.mjs'
import {drawDuration,drawPosition} from '../src/park-curling.ts'
import {domeCeiling} from '../src/park-tennis.ts'
import {Batch} from '../src/mesh.ts'
import {clubSkin} from '../src/park-clubs.ts'

const actions=r=>[...new Set([...r.activity.points.cells.values()].flat())]
const tennisTest=where(tennisHall),graniteTest=where(curlingHall)

test('walking areas in the recreation halls stay clear of solid fixtures and walls',()=>{
  for(const id of [tennisHall,curlingHall,stadiumHall,serveryHall]){
    const layout=where(id)
    assert.deepEqual(clearFloor(interior(layout,1)),[],layout.b.name)
  }
})

test('the connected clubhouse leads to all six indoor courts and the granite lounge to all six sheets',()=>{
  assert.equal(tennisTest.doors[0].edge,9)
  assert.equal(graniteTest.doors[0].edge,12)
  assert.ok(Math.hypot(tennisTest.doors[0].x-903.68,tennisTest.doors[0].z-85.55)<.25)
  for(const l of [tennisTest,graniteTest]){
    const room=interior(l,1)
    const map=navigation(room,.254)
    assert.ok(map.components[map.main]>(l===tennisTest?3200:2300))
    const points=actions(room)
    assert.equal(points.filter(q=>q.run).length,6)
    assert.ok(points.filter(q=>q.seat!==undefined).length>15)
    for(const q of points.filter(q=>q.run||q.product)){
      const p=room.toRoom([q.x,q.z])
      assert.equal(map.component(p),map.main,q.label+' blocked at '+p)
      assert.ok(room.headroom(...p)>2.9)
    }
    for(const z of room.zones)assert.equal(map.component(z.p,.7),map.main,z.name)
    for(const near of [true,false]){
      const m=new Batch(),glass=new Batch()
      clubSkin(m,glass,l,labels,near)
      assert.ok(m.indices.length>3600&&glass.indices.length>=12)
      for(const b of [m,glass,room.m,room.glass]){
        assert.ok(b.positions.every(Number.isFinite)&&b.normals.every(Number.isFinite))
      }
    }
  }
})

test('the dome profile has real clearance across all singles and doubles playing areas',()=>{
  assert.equal(indoorCourts.length,6)
  for(const x of indoorCourts)for(const s of [-1,1])for(const k of [-1,1]){
    assert.ok(domeCeiling(x+s*5.485,k*11.885)>6.45)
    assert.ok(domeCeiling(x+s*5.485,0)>9.94)
  }
  assert.ok(domeCeiling(0,0)>10.8)
  assert.ok(domeCeiling(0,-15.87)<3.6)
  assert.ok(domeCeiling(54.621,0)<4)
})

test('players can approach the actual club entrances and walk through the vestibules',()=>{
  const routes=[
    [where(serveryHall),[[1.831,6.347],[1.83,1.649],[.371,1.711],[-1.996,1.611],[-1.94,-1.671],[1.794,-1.674],[1.82,1.826]]],
    [tennisTest,[[68.311,-6.674],[62.616,-6.655],[60.48,-7.45],[51.728,-7.393],[51.373,-14.483],[33.883,-14.424],[33.993,-9.617]]],
    [graniteTest,[[-19.443,-25.17],[-19.433,-17.024],[-21.688,-12.574],[-21.667,-7.104],[-17.179,-7.142],[-16.47,-4.911]]]
  ]
  for(const [l,route] of routes){
    const phys=new Physics(plan),rooms=new SimulatedRooms(phys,labels)
    const r=interior(l,1),p=new Walker(),cam=new Chase()
    const [x,z]=r.world(...route[0])
    p.teleport(x,phys.height(x,z),z,0)
    assert.ok(!plan.at(x,z))
    for(const mark of route.slice(1)){
      const [u,v]=r.world(...mark)
      cam.place(Math.atan2(p.x-u,p.z-v),.13)
      cam.tick(0,p,phys,true)
      const steps=Math.ceil(Math.hypot(p.x-u,p.z-v)*58+80)
      for(let i=0;i<steps;i++){
        const d=Math.hypot(p.x-u,p.z-v)
        if(d<.052)break
        const y=p.y
        p.tick(1/90,{right:0,forward:1,run:d>1.2,jump:false},Math.atan2(p.x-u,p.z-v),phys)
        rooms.scan(p)
        cam.tick(1/90,p,phys)
        assert.ok(Math.abs(p.y-y)<.123&&cam.arm>.17,[l.b.name,r.toRoom([p.x,p.z]),cam.arm,p.y-y].join(' '))
      }
      p.vx=p.vz=0
      assert.ok(Math.hypot(p.x-u,p.z-v)<.08,'Stopped heading for '+mark+' at '+r.toRoom([p.x,p.z]))
      assert.equal(rooms.active?.l,l)
    }
  }
})

test('the west Servery is open under its eaves and serves from the kitchen island',()=>{
  const l=where(serveryHall),r=interior(l,1),nav=navigation(r,.161)
  const phys=new Physics(plan),p=new Walker(),cam=new Chase(),life=new Life()
  const rooms=new SimulatedRooms(phys,labels)
  assert.ok(nav.components[nav.main]>12)
  assert.equal(l.doors.length,1)
  for(const point of [servery.at(-3.88,-2.827),servery.at(-8.161,.923),servery.at(8.362,1.566)]){
    assert.ok(!plan.at(...point))
  }
  const [x,z]=r.world(.441,1.891)
  rooms.enter(r)
  p.teleport(x,r.y,z,r.yaw)
  cam.place(r.yaw,.108)
  const crowd={selected:[]}
  assert.equal(life.offer(p,cam,rooms,site,crowd)?.label,'Take a cookie')
  life.act(p,cam,rooms,site,crowd,{})
  assert.equal(life.motion,'collect')
  assert.equal(life.product,'snack')
  assert.equal(r.at(x,z),'Servery')
  assert.ok(r.m.emitters.length>=4)
  const m=new Batch(),glass=new Batch()
  clubSkin(m,glass,l,labels,true)
  assert.equal(glass.indices.length,36)
  assert.ok(m.positions.every(Number.isFinite))
})

test('the Servery service ramp stays below its terrace with a continuous retaining wall',()=>{
  const phys=site.physics
  for(let v=-3.1;v<.813;v+=.883){
    let previous
    for(let u=15.784;u<31;u+=.17){
      const [x,z]=servery.at(u,v),y=phys.height(x,z)
      if(previous!==undefined)assert.ok(Math.abs(y-previous)<.017)
      assert.ok(!phys.blocked(x,y+.084,z))
      previous=y
    }
    const [x,z]=servery.at(14.932,v)
    assert.ok(phys.blocked(x,2.78,z)&&phys.blocked(x,5.85,z))
    assert.ok(phys.height(...servery.at(14.19,v))-phys.height(...servery.at(15.898,v))>3)
  }
})

test('the Granite till and all four stools have distinct playable prompts',()=>{
  const r=interior(graniteTest,1)
  const targets=actions(r).filter(q=>{
    const [x,z]=r.toRoom([q.x,q.z])
    return x>=23.5&&x<25&&z<-11&&z>-17
  })
  assert.equal(targets.filter(q=>q.seat!==undefined).length,4)
  assert.equal(targets.filter(q=>q.product==='drink').length,1)
  for(const {centre,positions} of approaches(r,targets))assert.ok(positions.length,centre.join())
})

test('indoor gestures use each room’s frame and actually animate the equipment',()=>{
  for(const l of [tennisTest,graniteTest]){
    const phys=new Physics(plan),rooms=new SimulatedRooms(phys,labels)
    const p=new Walker(),cam=new Chase(),life=new Life()
    const r=interior(l,1)
    rooms.enter(r)
    const tennis=l===tennisTest
    const crowd={selected:[]}
    for(const q of actions(r).filter(q=>q.run)){
      const mark=r.toRoom([q.x,q.z])
      const ball=tennis
        ?r.group.children.find(v=>v.name==='tennis ball'&&Math.abs(v.position.x-mark[0])<1.42)
        :r.group.children.find(v=>v.name.startsWith('Curling stone')&&Math.abs(v.position.z-mark[1])<.43)
      assert.ok(ball)
      const initial=ball.position.clone()
      const [u,v]=local(q.x,q.z,q.yaw,0,-1.131)
      const heading=q.yaw+Math.PI
      p.teleport(u,r.y,v,heading)
      cam.place(heading,.13)
      life.reset()
      const offer=life.offer(p,cam,rooms,site,crowd)
      assert.equal(offer?.point,q)
      life.act(p,cam,rooms,site,crowd,{})
      assert.equal(life.motion,tennis?'swing':'curl')
      assert.ok(Math.abs(wrap(p.heading-heading))<.001)
      r.activity.tick(.25,p)
      if(!tennis){
        const handle=r.world(ball.position.x,ball.position.z)
        const [a,b]=local(p.x,p.z,q.yaw,-.24,.62)
        assert.ok(Math.hypot(a-handle[0],b-handle[1])<.01)
      }
      r.activity.tick(tennis?.651:drawDuration,p)
      if(tennis){
        assert.ok(ball.position.y>1.12&&!Number.isNaN(ball.rotation.x))
        assert.ok(Math.abs(ball.position.z)<1.234)
      }else{
        assert.ok(Math.abs(ball.position.x-graniteCenter-17.3735)<.002)
        assert.ok(rinkSheet.some(z=>Math.abs(z-ball.position.z)<.002))
      }
      r.activity.tick(23,p)
      assert.ok(ball.position.distanceTo(initial)<.001)
    }
  }
})

test('the curling stone curls on both sides and slows to a stop at the button',()=>{
  for(const side of [-1,1]){
    let last=drawPosition(0,side),speed=Infinity
    let turn=0
    for(let i=1;i<=90;i++){
      const p=drawPosition(.25+i*drawDuration/90,side)
      const d=Math.hypot(last.x-p.x,last.z-p.z)
      assert.ok(d<speed)
      assert.ok(side*p.z>=0&&side*p.z<.51)
      turn=Math.max(turn,side*p.z)
      last=p
      speed=d
    }
    assert.ok(turn>.39&&speed<.01&&Math.abs(last.z)<.001)
    assert.deepEqual(drawPosition(36,side),last)
  }
})
