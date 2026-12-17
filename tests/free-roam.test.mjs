import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {phys} from './world.mjs'
import {Driving} from '../src/driving.ts'
import {Walker,Bounds} from '../src/physics.ts'
import {Encounters} from '../src/encounters.ts'
import {Grid} from '../src/geo.ts'
import {handling,overlap} from '../src/road-contact.ts'
import {Traffic} from '../src/traffic.ts'
import {fountain,coveAt,plazaYaw,silverLevel} from '../src/park-lake-plan.ts'

const empty=()=>({plan:{floor:()=>0,at:()=>undefined},outdoor:new Bounds(),blocked:()=>false,wet:()=>false,
  height:()=>0,roof:()=>Infinity,move:(x,z,y,dx,dz)=>[x+dx,z+dz]})
const car=(z=0)=>({x:0,z,y:0,a:0,body:0,matrix:new Matrix4(),coat:123,parking:{key:'test',half:.907,len:2.368,top:1.49,walls:[]}})
function driveTest(){
  const drive=new Driving(new Grid(52),empty()),p=new Walker(),cam={yaw:0,distance:5,place(){}}
  const c=car()
  drive.map.add(c,0,0)
  p.teleport(-1.52,0,0,0)
  assert.ok(drive.enter(c,p,cam))
  return {drive,p,c,cam,run:(n,forward,cars=[],people=[])=>{
    for(let i=0;i<n;i++)drive.step(1/72,p,{forward,right:0,jump:false},cam,people,cars)
  }}
}
test('head-on contact can always be reversed, including from an existing overlap',()=>{
  for(const z of [-4.3,-4.736,-5.8]){
    const d={...car(z),a:Math.PI,rx:0,rz:1,velocity:0}
    const {drive,c,run}=driveTest()
    const depth=overlap(c,d).depth
    drive.speed=12
    run(32,1,[d])
    assert.ok(overlap(c,d).depth<=Math.max(depth,0)+1e-5)
    run(135,-1,[d])
    assert.ok(c.z>2&&drive.speed< -3)
  }
})
test('rear impact transfers motion and a parked vehicle stays in the traffic obstacle set',()=>{
  const {drive,c,run,p,cam}=driveTest()
  const d={...car(-4.8),rx:0,rz:-1,velocity:1}
  drive.speed=15
  run(1,1,[d])
  assert.ok(d.velocity>5&&drive.speed<10&&overlap(c,d).depth<=0)
  drive.braking=true
  run(100,0)
  assert.ok(drive.park(p,cam)&&drive.obstacles.has(c))
})
test('fleet has stable trims with different launches, top speeds and cornering',()=>{
  const fleet=Array.from({length:200},(_,n)=>handling({body:n%4,coat:n*731,parking:{key:String(n)}}))
  const max=Math.max(...fleet.map(q=>q.top)),min=Math.min(...fleet.map(q=>q.top))
  assert.ok(max>75&&min<32&&fleet.some(q=>q.electric&&q.acceleration>9))
  assert.ok(fleet.some(q=>q.mass<1200&&q.steer>.23))
  assert.deepEqual(handling(car()),handling(car()))
  const {drive,run}=driveTest()
  run(72*28,1)
  assert.ok(drive.speed>25&&drive.speed<=drive.profile.top)
})
test('parked car across a Waterloo lane cannot be crossed, traffic resumes when it leaves',()=>{
  const traffic=new Traffic(phys),p=new Walker()
  traffic.cars=[]
  for(const l of traffic.lanes)l.entering=1000
  const lane=traffic.lanes.find(l=>l.line.name.includes('University')&&l.length>70)
  assert.ok(lane)
  traffic.spawn(lane,6)
  const d=traffic.cars[0],o=car()
  d.velocity=9
  ;[o.x,o.z]=lane.at(23)
  o.y=phys.plan.terrain.at(o.x,o.z);o.a=d.a+Math.PI/2
  traffic.obstacles.add(o)
  p.teleport(o.x+18,o.y,o.z+18,0)
  const tick=()=>traffic.advance(1/30,p.elapsed+=1/30,p,{closed:()=>false})
  for(let i=0;i<180;i++){tick();assert.ok(overlap(d,o).depth<.001)}
  const start=d.s
  traffic.obstacles.clear()
  for(let i=0;i<150;i++)tick()
  assert.ok(d.s>start+.1)
})
test('a real beach supports entry, strokes, automatic exit and dry movement after travel',()=>{
  const [x,z]=fountain(-15,coveAt(-15).edge-1),p=new Walker()
  p.teleport(x,phys.height(x,z),z,plazaYaw+Math.PI)
  const walk=forward=>p.tick(1/72,{right:0,forward,run:false,jump:false},plazaYaw+Math.PI,phys)
  for(let n=0;n<175;n++)walk(1)
  assert.ok(p.swimming&&!p.grounded&&Math.abs(p.y+1.29-silverLevel)<.05)
  for(let n=0;n<210;n++)walk(-1)
  assert.ok(!p.swimming&&p.grounded)
  p.teleport(x,0,z,0)
  assert.equal(p.swimming,false)
})
test('a second jump grabs a reachable ledge, but not through a ceiling',()=>{
  for(const roof of [1.99,Infinity]){
    const w=empty(),p=new Walker()
    w.outdoor.box(0,-1,1.8,1,0,0,1.55)
    const step=jump=>p.tick(1/72,{forward:0,right:0,jump,run:false},0,w)
    step(true)
    for(let i=0;i<15;i++)step(false)
    assert.ok(!p.grounded&&!p.mantle)
    w.roof=()=>roof
    step(true)
    assert.equal(!!p.mantle,roof===Infinity)
    if(p.mantle){
      for(let i=0;i<42;i++)step(false)
      assert.ok(p.grounded&&p.y===1.55&&p.z<-.7)
      p.teleport(0,0,0,0)
      assert.ok(!p.support)
    }
  }
})
test('a pedestrian is hit once, thrown, settles, then recovers or remains down according to speed',()=>{
  for(const speed of [9,25]){
    const e=new Encounters(),r={id:321,x:0,y:0,z:-3,a:0,action:'walk'}
    const {drive,p,run}=driveTest()
    let hits=0
    drive.impact=(q,vx,vz)=>{const f=e.vehicleHit(q,p.elapsed,vx,vz);if(f)hits++;return !!f}
    drive.speed=speed
    run(18,1,[],[r])
    const f=e.active.get(r.id)
    assert.equal(hits,1)
    assert.equal(f.mode,'down')
    for(let i=0;i<170;i++){p.elapsed+=1/60;e.step(1/60,p,drive.phys,()=>true,()=>{})}
    assert.ok(f.z<r.z-1&&f.crash.lift===0)
    p.elapsed=50;e.step(.02,p,drive.phys,()=>true,()=>{})
    assert.equal(f.mode==='down',speed===25)
  }
})

test('a clear University Avenue bypass has room for the full vehicle and rejoins its lane',()=>{
  const traffic=new Traffic(phys),p=new Walker()
  traffic.cars=[]
  for(const l of traffic.lanes)l.entering=1000
  const lane=traffic.lanes[8]
  assert.match(lane.line.name,/University/)
  traffic.spawn(lane,8)
  const d=traffic.cars[0],[x,z]=lane.at(26)
  d.velocity=8
  const parked={...car(),x,z,a:d.a,y:phys.plan.terrain.at(x,z)}
  traffic.obstacles.add(parked)
  p.teleport(x+25,parked.y,z+25,0)
  let offset=0
  for(let i=0;i<265;i++){
    traffic.advance(1/30,p.elapsed+=1/30,p,{closed:()=>false})
    assert.ok(overlap(d,parked).depth<-.1)
    offset=Math.max(offset,Math.abs(d.offset||0))
  }
  assert.ok(offset>1.8&&d.s>38&&d.offset===0)
})
test('both approaches at Phillip steer clear of the mirrors and wait without sliding',()=>{
  for(const [index,at] of [[8,902],[11,1837]]){
    const traffic=new Traffic(phys),p=new Walker(),lane=traffic.lanes[index]
    assert.match(lane.line.name,/University/)
    traffic.cars=[]
    for(const l of traffic.lanes)l.entering=1000
    const d=traffic.spawn(lane,at-18),[x,z]=lane.at(at),a=lane.headings[lane.find(at)]
    const parked={...car(),x,z,a,y:phys.plan.terrain.at(x,z)}
    traffic.obstacles.add(parked)
    p.teleport(x-4.2*Math.cos(a),parked.y,z+4.2*Math.sin(a),0)
    d.velocity=8
    let outward=0,inward=0
    const tick=()=>{
      const before=Math.abs(d.offset||0)
      traffic.advance(1/30,p.elapsed+=1/30,p,{closed:()=>false})
      const yaw=Math.abs(d.a-Math.atan2(-d.rx,-d.rz))
      if(Math.abs(d.offset)>before)outward=Math.max(outward,yaw)
      if(Math.abs(d.offset)<before)inward=Math.max(inward,yaw)
      assert.ok(overlap(d,parked).depth<-.4)
    }
    for(let i=0;i<270;i++)tick()
    assert.ok(d.velocity===0&&d.s<at&&Math.abs(d.offset)>2)
    const still=[d.x,d.z,d.a]
    for(let i=0;i<30;i++)tick()
    assert.deepEqual([d.x,d.z,d.a],still)
    p.teleport(x+25,parked.y,z+25,0)
    for(let i=0;i<270;i++)tick()
    assert.ok(outward>.2&&inward>.2&&d.s>at+20&&d.offset===0)
  }
})
