import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ground,phys} from './world.mjs'
import {Traffic} from '../src/traffic.ts'
import {trafficDemand} from '../src/traffic-hours.ts'
import {Motors} from '../src/motors.ts'
import {Beams} from '../src/streets-beams.ts'
import {Walker} from '../src/physics.ts'

test('hourly road and campus flows agree with the counts and interpolate through Sunday',()=>{
  for(let day=0;day<7;day++)for(const campus of [false,true]){
    const demand=h=>trafficDemand(h,day,campus)
    for(let i=0;i<1440;i+=5){
      const q=demand(i/60)
      assert.ok(q>0&&q<=1.001)
      assert.ok(Math.abs(q-demand((i+1)/60))<.01)
    }
    assert.equal(demand(24),trafficDemand(0,(day+1)%7,campus))
    assert.ok(demand(3.5)<.023)
    assert.ok(demand(12)>demand(6))
  }
  assert.equal(trafficDemand(8.5,2,true),1)
  assert.equal(trafficDemand(8.5,2),2492/3092)
  assert.equal(trafficDemand(8.5,0,true),42/334)
  assert.equal(trafficDemand(17.5,4),1)
  assert.ok(trafficDemand(13.5,6)>trafficDemand(8.5,6))
})

test('an unavailable local clock leaves the default entry gaps intact',()=>{
  const regular=new Traffic(phys)
  for(const h of [NaN,Infinity,-Infinity]){
    const sim=new Traffic(phys,h,NaN)
    assert.equal(sim.demand,1)
    assert.equal(sim.campusDemand,1)
    assert.equal(sim.cars.length,regular.cars.length)
    sim.clock(3.5,NaN)
    assert.ok(sim.demand<.023&&sim.campusDemand<.023)
  }
})

test('a time jump meters new arrivals without removing existing vehicles',()=>{
  const morning=new Traffic(phys,8.5,2),quiet=new Traffic(phys,3.5,2)
  const p=new Walker(),rail={closed:()=>false}
  assert.ok(morning.cars.length>8*quiet.cars.length)
  const snapshots=morning.cars.map(c=>[c.id,c.lane.index,c.s])
  morning.clock(3.5,2)
  assert.deepEqual(morning.cars.map(c=>[c.id,c.lane.index,c.s]),snapshots)
  const at=morning.lanes.find(l=>!l.campus&&!l.line.from)
  at.entering=.9
  morning.advance(.02,1,p,rail)
  assert.ok(at.entering>.899)
  morning.clock(17.5,2)
  morning.advance(.02,1.02,p,rail)
  assert.ok(at.entering<=.88)
})

test('a through vehicle yields while a turning bumper overlaps its lane',()=>{
  const sim=new Traffic(phys)
  const split=sim.lanes.find(l=>l.line.name==='Albert Street'&&l.line.from)
  const {s,to}=split.line.from,main=sim.lanes[to]
  assert.equal(main.line.name,'Erb Street West')
  for(const l of sim.lanes)l.entering=300
  sim.cars.length=0
  sim.cells.cells.clear()
  const follower=sim.spawn(main,s-4.52)
  const leader=sim.spawn(split,2.71)
  follower.turn=undefined
  follower.velocity=8
  leader.velocity=0
  sim.advance(.05,1,new Walker(),{closed:()=>false})
  assert.ok(follower.forward<1.69&&follower.braking)
  assert.ok(leader.s+s-follower.s>=leader.half+follower.half)
})

test('low beams follow the road grade, shorten behind a queue and fade by day',()=>{
  const b=new Beams(ground,4)
  const d={x:-395,z:-498,rx:.885,rz:Math.sqrt(1-.885**2),half:2.3,gap:1.43,forward:5,brake:1}
  b.begin(1,.8)
  b.vehicle(d,0)
  b.finish()
  const {geometry:g}=b.mesh
  assert.ok(b.mesh.visible)
  const n=Math.max(...g.index.array.slice(0,g.drawRange.count))+1
  const {position:p,cone:c}=g.attributes
  let front=0,rear=0
  for(let i=0;i<n;i++){
    assert.ok(Math.abs(ground.at(p.getX(i),p.getZ(i))+.032-p.getY(i))<.0001)
    if(c.getW(i)>0)front=Math.max(front,c.getY(i))
    if(c.getW(i)<0)rear=Math.max(rear,c.getY(i))
  }
  assert.ok(front>6&&front<6.44&&rear>3)
  b.begin(0,0)
  b.vehicle(d,0)
  b.finish()
  assert.equal(b.mesh.visible,false)
  assert.equal(g.drawRange.count,0)
})

test('vehicle instance slots restore parked lamps after moving cars leave',()=>{
  const shells=Array.from({length:4},()=>{
    const g=new T.BoxGeometry()
    g.setAttribute('_surface',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(4),1))
    return g
  })
  const d={x:0,y:0,z:0,a:0,matrix:new T.Matrix4(),coat:0x777777,body:0,wheel:0,blinker:0,brake:1,priority:0}
  const m=new Motors([{...d,x:292}],shells,true)
  m.update(0,0)
  m.drive([d],0,0,0)
  assert.equal(m.state[0].getZ(0),2)
  m.update(292,0)
  m.drive([],292,0,1)
  assert.equal(m.state[0].getZ(0),0)
  const shader={...T.ShaderLib.lambert,uniforms:{}}
  m.bins[0].material.onBeforeCompile(shader)
  m.weather(.96,.63,new T.Vector3(0,1,0))
  assert.equal(shader.uniforms.night.value,.96)
  assert.equal(shader.uniforms.rain.value,.63)
  assert.equal(shader.uniforms.sun.value.y,1)
})

test('vehicle glass keeps both faces in order and reuses the painted body transforms',()=>{
  const models=Array.from({length:4},()=>{
    const model=new T.BoxGeometry()
    const parts=new Float32Array(model.attributes.position.count)
    parts.fill(2,0,4)
    return model.setAttribute('_surface',new T.BufferAttribute(parts,1))
  })
  const motors=new Motors([],models,false)
  assert.equal(motors.panes.length,4)
  for(const [i,pane] of motors.panes.entries()){
    const {geometry:g,material}=pane
    assert.equal(g.index.count,6)
    assert.equal(motors.bins[i].geometry.index.count,30)
    assert.equal(pane.instanceMatrix,motors.bins[i].instanceMatrix)
    assert.equal(material,motors.panes[0].material)
    assert.deepEqual(g.groups.map(({start,count,materialIndex})=>[start,count,material[materialIndex].side]),
      [[0,6,T.BackSide],[0,6,T.FrontSide]])
    for(const pass of material){
      assert.equal(pass.envMap,motors.sky.renderTarget.texture)
      assert.equal(pass.opacity,.245)
      assert.equal(pass.depthWrite,false)
      assert.equal(pass.transparent,true)
    }
  }
})
