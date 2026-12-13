import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {plan,phys,site} from './world.mjs'
import {Physics,Walker} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'
import {Activity} from '../src/actions.ts'
import {deck} from '../src/light-rail.ts'
import {crossings,platforms,wireSupports} from '../src/rail-line.ts'
import {anchors} from '../src/rail-bed.ts'
import {gatePositions} from '../src/park-crossings.ts'
import {readers,stopList} from '../src/park-ion.ts'
import {Lrv,positionAt,Transit} from '../src/transit.ts'
import {insideWorld,local} from '../src/geo.ts'

test('shared catenary poles stay between the paired tracks, outside the swept train bodies',()=>{
  assert.ok(wireSupports.length>=45)
  for(const track of site.tracks){
    let previous
    for(const {x,z,d} of anchors(track)){
      if(previous!==undefined)assert.ok(d>previous+9&&d<previous+69,'Missing wire span at '+[x,z])
      const q=track.sample(d)
      const gap=Math.hypot(q.x-x,q.z-z)
      assert.ok(gap>=1.54&&gap<4.33,'Unsafe wire anchor placement at '+[x,z])
      assert.equal(phys.outdoor.blocked(x,plan.floor(x,z)+1,z,.1,.189),true)
      previous=d
    }
  }
})

test('all marked crossings have clear centre lines and their signals face the right track',()=>{
  const tracks=site.tracks
  for(const [i,c] of crossings.entries()){
    const gates=gatePositions(phys,tracks,i)
    assert.deepEqual(gates,gatePositions(phys,[...tracks].reverse(),i))
    assert.equal(gates.length,c.signals?0:c.oneSide?1:2)
    for(const g of gates){
      const nearest=Math.min(...tracks.map(t=>{
        const q=t.sample(t.nearest(g.x,g.z))
        return Math.hypot(g.x-q.x,g.z-q.z)
      }))
      assert.ok(nearest>3.38&&nearest<4.11,'Misaligned signal at '+c.name)
    }
    if(!insideWorld(c.x,c.z))continue
    const q=tracks[0].sample(tracks[0].nearest(c.x,c.z))
    for(let v=c.oneSide?1.29:-5.6;v<5.6;v+=.126){
      const [x,z]=local(c.x,c.z,q.a,v*c.skew,v)
      assert.ok(!phys.blocked(x,plan.floor(x,z)+.3,z,.28,1.341),c.name+' path blocked at '+[x,z])
    }
  }
})

test('crosswalks at both ends of both ION islands cross flush ramp landings',()=>{
  for(const i of [1,2,7,8]){
    const s=platforms[i<4?0:1],c=crossings[i]
    for(const lane of [-1.2,0,1.2]){
      let previous
      for(let v=c.oneSide?0:-6.3;v<6.301;v+=.126){
        const p=local(c.x,c.z,s.theta,lane+c.skew*v,v),y=plan.floor(...p)
        assert.ok(!phys.blocked(p[0],y+.161,p[1]),c.name+' obstruction '+p)
        if(previous!==undefined)assert.ok(Math.abs(previous-y)<.067,c.name+' step '+p)
        previous=y
      }
    }
  }
})

test('crossing arms remain down while each train passes, including acceleration out of each stop',()=>{
  const transit=new Transit(new Physics(plan),site.tracks,{walls:new MeshBasicMaterial()})
  for(const track of site.tracks){
    const train=new Lrv(track,0)
    const last=crossings.map(()=>false),cycles=last.map(()=>0)
    for(let time=0;time<train.schedule.duration;time+=.1){
      train.state=positionAt(train.schedule,time)
      for(const [i,c] of crossings.entries()){
        const live=train.approaching(i)
        const occupied=Math.abs(train.state.d-train.signals[i])<=16.74+c.width*.5
        if(occupied&&!(c.oneSide&&!track.south))assert.equal(live,true,c.name+' signal opened early')
        if(live&&!last[i])cycles[i]++
        last[i]=live
      }
    }
    for(const [i,c] of crossings.entries())assert.equal(cycles[i],c.oneSide&&!track.south?0:1,c.name+' extra gate movement')
  }
  for(const [i,signal] of transit.lights.entries()){
    signal.update(0,transit.gfx,false,false)
    assert.equal(transit.closed(i),false)
    for(let k=0;k<30;k++)signal.update(.102,transit.gfx,true,true)
    assert.equal(transit.closed(i),true)
    assert.equal(signal.progress,1)
    assert.ok(signal.joints.every(arm=>Math.abs(arm.rotation.z)<.001))
    assert.equal(signal.lights.filter(a=>a.visible).length,crossings[i].signals?0:1)
    for(let k=0;k<30;k++)signal.update(.102,transit.gfx,false,true)
    assert.equal(transit.closed(i),false)
    assert.ok(signal.joints.every(arm=>arm.rotation.z< -1.5))
    assert.equal(signal.lights.some(a=>a.visible),false)
  }
})

test('platform seats and predicted departures agree with both train schedules',()=>{
  const seats=[...new Set([...site.points.cells.values()].flat())].filter(p=>p.seat!==undefined)
  for(const [i,s] of platforms.entries()){
    const onPlatform=seats.filter(p=>{
      const [u,v]=s.uv(p.x,p.z)
      return Math.abs(u)<s.half&&Math.abs(v)<1&&Math.abs(s.deck(u)-p.y)<.021
    })
    assert.equal(onPlatform.length,9)
    for(const track of site.tracks){
      const train=new Lrv(track,0)
      const run=train.schedule.runs.find(r=>r.stop===i)
      for(const cycle of [0,1,10]){
        train.time=cycle*train.schedule.duration+run.end-3.81
        train.state=positionAt(train.schedule,train.time)
        assert.ok(Math.abs(train.arrival(i)-3.81)<.001)
        train.time+=13.88
        train.state=positionAt(train.schedule,train.time)
        assert.equal(train.arrival(i),0)
      }
    }
  }
})

test('all sixteen ION aisle seats follow the articulated train and let the rider stand after arrival',()=>{
  for(const line of site.tracks)for(let index=0;index<16;index++){
    const train=new Lrv(line,8)
    const world=new Physics(plan),p=new Walker(),cam=new Chase(),life=new Life()
    world.outdoor=phys.outdoor
    world.carFloor=(x,z)=>train.floor(x,z)
    const {i,u,v,point}=train.chairs[index]
    const q=train.poses[i],[x,z]=local(q.x,q.z,q.a,u,0)
    cam.place(q.a+(v>0?Math.PI:0),.136)
    p.teleport(x,q.y+deck+u*q.grade,z,cam.yaw)
    const ride=life.ride=new Activity()
    const step=dt=>{
      world.vehicles.grid.cells.clear()
      train.step(dt,p,cam,world.vehicles)
      world.riding=train.boarded
      assert.ok(world.riding,'Lost train at row '+index)
      ride.points.cells.clear()
      train.offerSeats(ride)
      cam.tick(dt,p,world,true,!!life.seat)
    }
    step(0)
    const [wx,wz]=local(q.x,q.z,q.a,u,Math.sign(v)*1.015)
    const crowd={selected:[{x:wx,z:wz,y:p.y}]}
    const act=()=>life.act(p,cam,{phys:world},site,crowd,{})
    act()
    assert.equal(life.seat?.point,point,'Wrong row '+index)
    for(let s=0;s<151;s++){
      step(.797)
      assert.ok(Math.hypot(p.x-point.x,p.y-point.y,p.z-point.z)<.002,'Drift on bend at row '+index)
      assert.ok(Math.cos(p.heading-point.seat)<-.999)
      assert.ok(cam.arm>.106)
    }
    assert.equal(train.state.at,line.south?1:0)
    assert.equal(train.state.open,1)
    if(index%2)act()
    else life.step(1/90,p,{right:0,forward:1,run:false,jump:false},cam,world)
    assert.equal(life.seat,undefined)
    const at=point.aisle()
    assert.ok(Math.hypot(p.x-at.x,p.y-at.y,p.z-at.z)<.01)
    assert.equal(world.blocked(p.x,p.y+.126,p.z,.29,1.593),false)
  }
})

test('directional ION maps match the one-way loops and each platform reader accepts a tap from its approach',()=>{
  const south=stopList(true),north=stopList(false)
  assert.equal(south.length,16)
  assert.equal(north.length,16)
  assert.deepEqual(south.slice(3,6),['University of Waterloo','Laurier – Waterloo Park','Willis Way'])
  assert.deepEqual(north.slice(10,13),['Waterloo Public Square','Laurier – Waterloo Park','University of Waterloo'])
  assert.deepEqual(south.slice(9,11),['Victoria Park','Queen'])
  assert.deepEqual(north.slice(5,7),['Frederick','Kitchener City Hall'])
  const taps=[...new Set([...site.points.cells.values()].flat())].filter(q=>q.label==='Tap EasyGO card')
  assert.equal(taps.length,4)
  for(const s of platforms)for(const [u,v,a] of readers(s)){
    const p=new Walker(),life=new Life(),cam=new Chase(),yaw=s.theta+a
    const [x,z]=local(...s.world(u,v),yaw,-.27,1.717)
    p.teleport(x,plan.floor(x,z),z,yaw)
    cam.place(yaw,.14)
    const notes=[]
    life.act(p,cam,{phys},site,{selected:[]},{engine:{piano:(...v)=>notes.push(v)}})
    assert.equal(life.motion,'push')
    cam.tick(.25,p,phys,true)
    assert.ok(cam.arm>1.69,'A post hides the fare reader interaction at '+s.name)
    assert.equal(notes.length,1)
    assert.equal(phys.blocked(p.x,p.y+.113,p.z,.291,1.621),false)
    const [cx,cz]=s.world(u,v)
    const [dx,dz]=local(0,0,-yaw,p.x-cx,p.z-cz)
    assert.ok(Math.abs(dx+.28)<.001&&Math.abs(dz-.824)<.001)
    assert.ok(Math.abs(p.y-s.deck(u))<.001)
  }
})
