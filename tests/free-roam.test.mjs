import {parametric} from '../tools/streets-drives.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {phys} from './world.mjs'
import {Driving} from '../src/driving.ts'
import {Walker,Bounds} from '../src/physics.ts'
import {Encounters} from '../src/encounters.ts'
import {Grid,local} from '../src/geo.ts'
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
// Anchor the parked vehicle to the crossing, independent of how far
// upstream traffic now enters the extended world.
const phillip=[[450.813,-223.954],[449.365,-226.908],[475.992,-229.866],[480.899,-228.655]]
function crossing(lane){
  const [x,z]=phillip[lane.index-8]
  const at=parametric(lane.line.p).nearest([x,z])
  const [u,v]=lane.at(at)
  assert.ok(Math.hypot(x-u,z-v)<.02)
  return at
}
test('both approaches at Phillip steer clear of the mirrors and wait without sliding',()=>{
  for(const [index,direction] of [[8,1],[11,-1]]){
    const traffic=new Traffic(phys),p=new Walker(),lane=traffic.lanes[index]
    assert.match(lane.line.name,/University/)
    traffic.cars=[]
    for(const l of traffic.lanes)l.entering=1000
    const at=crossing(lane)
    const d=traffic.spawn(lane,at-18),[x,z]=lane.at(at),a=lane.headings[lane.find(at)]
    const parked={...car(),x,z,a,y:phys.plan.terrain.at(x,z)}
    traffic.obstacles.add(parked)
    p.teleport(x+direction*4.2*Math.cos(a),parked.y,z-direction*4.2*Math.sin(a),0)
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
    assert.ok(d.velocity===0&&d.s<at&&direction*d.offset>2)
    const still=[d.x,d.z,d.a]
    for(let i=0;i<30;i++)tick()
    assert.deepEqual([d.x,d.z,d.a],still)
    p.teleport(x+25,parked.y,z+25,0)
    for(let i=0;i<270;i++)tick()
    assert.ok(outward>.2&&inward>.2&&d.s>at+20&&d.offset===0)
  }
})

test('Phillip passes stay on the same side of the divider or wait for the adjacent lane',()=>{
  for(const [index,sign] of [[8,1],[9,-1],[10,1],[11,-1]]){
    for(const shift of [0,-.45,.45]){
      const traffic=new Traffic(phys),p=new Walker(),lane=traffic.lanes[index]
      traffic.cars=[]
      for(const l of traffic.lanes)l.entering=1000
      const at=crossing(lane)
      const a=lane.headings[lane.find(at)],[x,z]=local(...lane.at(at),a,shift,0)
      const parked={...car(),x,z,a,y:phys.plan.terrain.at(x,z)}
      const d=traffic.spawn(lane,at-18)
      d.velocity=8
      traffic.obstacles.add(parked)
      p.teleport(x+12,parked.y,z+10,0)
      const adjacent=traffic.lanes[index+sign]
      const distances=adjacent.line.p.map(([u,v])=>Math.hypot(u-x,v-z))
      const closest=distances.indexOf(Math.min(...distances))
      const blocker=traffic.spawn(adjacent,adjacent.dist[closest])
      blocker.stunned=10
      blocker.velocity=0
      const tick=()=>{
        traffic.advance(1/30,p.elapsed+=1/30,p,{closed:()=>false})
        assert.ok(sign*(d.offset||0)>=0,'wrong-way pass on lane '+index+' with shift '+shift)
        assert.ok(overlap(d,parked).depth<-.4)
      }
      for(let i=0;i<150;i++)tick()
      assert.ok(!d.offset&&d.velocity===0&&d.s<at)
      traffic.cars.splice(traffic.cars.indexOf(blocker),1)
      for(let i=0;i<360;i++)tick()
      assert.ok(d.s>at+18&&d.offset===0,'did not resume on lane '+index+' with shift '+shift)
    }
  }
})

test('an occupied door allows retreat, removal without entry, and a fresh theft after traffic resets',async()=>{
  const {Cabins}=await import('../src/cabins.ts')
  const {CityState}=await import('../src/city-state.ts')
  let save
  const storage={getItem:()=>save,setItem:(_,s)=>save=s}
  for(const repeat of [false,true]){
    const p=new Walker(),world=empty(),drive=new Driving(new Grid(52),world)
    const cabins=new Cabins([],{}),driver={...car(),velocity:0,id:19}
    const traffic={visible:[driver],cars:[driver]}
    const state=new CityState(storage)
    const city={p,drive,state,cam:{distance:4,place(){}},life:{},motors:{update(){}},
      witnesses:()=>[17],crowd:{encounters:new Encounters()}}
    assert.ok(!state.data.taken.includes('driver/19'))
    p.teleport(1.6,0,0,0)
    assert.equal(cabins.nearby(traffic,p,world),undefined)
    p.teleport(-1.6,0,0,0)
    cabins.start(traffic,p,world)
    const step=dt=>{p.elapsed+=dt;cabins.step(traffic,p,city)}
    step(.5)
    assert.equal(traffic.cars.length,1)
    cabins.cancel(city)
    assert.equal(driver.stunned,0)
    assert.equal(traffic.cars.length,1)
    cabins.start(traffic,p,world)
    step(.5)
    step(1.5)
    assert.equal(cabins.prompt(p.elapsed),'Pull driver out')
    assert.equal(traffic.cars.length,1)
    cabins.advance(p.elapsed)
    step(.86)
    assert.equal(traffic.cars.length,0)
    assert.equal(drive.obstacles.size,1)
    assert.equal(drive.car,undefined)
    step(1.5)
    assert.equal(cabins.prompt(p.elapsed),'Get in car')
    assert.equal(drive.car,undefined)
    if(repeat){
      const vacant=cabins.pulling.car
      cabins.cancel(city)
      assert.equal(state.access(vacant.parking.key,true,[]),false)
      p.teleport(1.6,0,0,0)
      assert.equal(cabins.resume(vacant,city),false)
      p.teleport(-1.6,0,0,0)
      assert.equal(cabins.resume(vacant,city),true)
      step(.36)
      assert.equal(city.motors.openDoor,vacant)
    }else cabins.advance(p.elapsed)
    step(.72)
    assert.equal(drive.car,undefined)
    step(.36)
    assert.equal(drive.car?.parking.key,'driver/19')
    assert.equal(state.data.history.filter(t=>t.startsWith('Car theft')).length,repeat?2:1)
    assert.equal(state.data.cash,45)
    assert.deepEqual(state.data.keys,[])
  }
})
test('temporary driver keys cannot be bought or inherited on reload',async()=>{
  const {CityState}=await import('../src/city-state.ts')
  let save
  const storage={getItem:()=>save,setItem:(_,s)=>save=s}
  const city=new CityState(storage)
  assert.equal(city.access('driver/47',true,[]),false)
  assert.equal(city.data.cash,45)
  assert.equal(city.access('lot/4',true,[]),true)
  city.data.keys.push('driver/47')
  city.save()
  const reloaded=new CityState(storage)
  assert.deepEqual(reloaded.data.keys,['lot/4'])
  assert.equal(reloaded.access('driver/47',false,[9]),true)
  assert.equal(reloaded.data.owed,48)
  assert.equal(reloaded.data.cash,33)
  assert.equal(reloaded.access('driver/47',false,[9]),true)
  assert.equal(reloaded.data.owed,48)
})
test('Sunview stop paint matches the spring aerial on both sides of University',async()=>{
  const {intervals}=await import('../src/streets-paint.ts')
  for(const [x,z,len] of [[736.69,-377.42,5.5],[752.28,-354.52,3.9]]){
    const item=phys.plan.data.streetPlan.paint.find(m=>Math.hypot(m.p[0][0]-x,m.p[0][1]-z)<.05)
    const [bar]=intervals(item)
    assert.ok(Math.abs(bar.parts[0][1]-len)<.02)
  }
})

test('three arriving neighbours yield to the passing driver on the west crossing at Phillip',()=>{
  for(const hz of [24,30,60])for(const index of [8,9])for(const reverse of [false,true]){
    const traffic=new Traffic(phys),p=new Walker(),lane=traffic.lanes[index],other=traffic.lanes[17-index]
    traffic.cars=[]
    for(const l of traffic.lanes)l.entering=1000
    const a=lane.headings[lane.find(902)],[x,z]=local(...lane.at(902),a,-.45,0)
    const parked={...car(),x,z,a,y:phys.plan.terrain.at(x,z)}
    traffic.obstacles.add(parked)
    p.teleport(x+12,parked.y,z+7,0)
    const d=traffic.spawn(lane,884),neighbours=[]
    d.velocity=8
    let shift=0
    const arrivals=[44,106,168].map(frame=>Math.round(frame*hz/30))
    for(let i=0;i<16*hz;i++){
      if(arrivals.includes(i)){
        const o=traffic.spawn(other,877)
        o.velocity=12
        neighbours.push(o)
        if(reverse)traffic.cars.unshift(traffic.cars.pop())
      }
      traffic.advance(1/hz,p.elapsed+=1/hz,p,{closed:()=>false})
      shift=Math.max(shift,Math.abs(d.offset))
      for(const o of neighbours){
        assert.ok(overlap(d,o).depth<-.4)
        assert.ok(overlap(parked,o).depth<-.4)
      }
    }
    assert.ok(shift>2&&d.offset===0&&d.s>930)
    assert.ok(neighbours.every(o=>o.s>930))
  }
})

test('traffic yields to a displaced driver without a walking route',()=>{
  const traffic=new Traffic(phys),p=new Walker(),l=traffic.lanes[8]
  for(const lane of traffic.lanes)lane.entering=1000
  traffic.cars=[]
  const d=traffic.spawn(l,884),[x,z]=l.at(902),y=phys.plan.terrain.at(x,z)
  const driver={x,z,y,a:0,mode:'return'}
  p.teleport(x+12,y,z+7,0)
  const step=()=>traffic.advance(1/30,p.elapsed+=1/30,p,{closed:()=>false},[driver])
  for(let i=0;i<200;i++)step()
  assert.ok(d.velocity===0&&d.s+d.half<901)
  driver.x+=10
  for(let i=0;i<180;i++)step()
  assert.ok(d.s>905)
})

test('park and exit uses a free door and moves continuously across the sill',async()=>{
  const {Cabins}=await import('../src/cabins.ts')
  for(const blocked of ['left','right','both']){
    const {drive,p,c,cam}=driveTest(),cabins=new Cabins([],{}),messages=[]
    const city={drive,p,notify:m=>messages.push(m),leave:(travel,side)=>drive.park(p,cam,travel,side)}
    // A narrow obstruction in the swing of the door only, outside the landing.
    drive.phys.blocked=(x,y,z)=>z<-.4&&(blocked==='both'||(x<0)===(blocked==='left'))
    cabins.exit(city)
    if(blocked==='both'){
      assert.ok(!cabins.exiting&&drive.car===c&&messages.length===1)
      continue
    }
    const sign=blocked==='left'?1:-1
    assert.equal(cabins.exiting.sign,sign)
    for(let i=1;i<=84;i++){
      const x=p.x
      p.elapsed+=1/60
      cabins.step({},p,city)
      assert.ok(Math.abs(p.x-x)<.07)
      if(i<77)assert.equal(drive.car,c)
      if(i===35)assert.ok(sign*p.x>.4&&sign*p.x<1.15)
    }
    assert.ok(!drive.car&&drive.obstacles.has(c)&&!cabins.exiting)
    assert.ok(p.x*sign>1.4)
  }
})

for(const both of [false,true])test(`legacy exit ${both?'refuses two occupied landings':'chooses the clear right landing'} with selected residents`,async()=>{
  const {Cabins}=await import('../src/cabins.ts')
  const {drive,p,c,cam}=driveTest(),cabins=new Cabins([],{}),reserved=[],messages=[]
  const selected=(both?[-1,1]:[-1]).map(sign=>({x:sign*1.61,y:0,z:.16,action:'talk',actor:{person:{group:{visible:true}}}}))
  const city={drive,p,crowd:{selected},notify:m=>messages.push(m),
    transfers:{exit:(car,sign)=>{reserved.push(sign);return true}},
    leave:(travel,side)=>drive.park(p,cam,travel,side)}
  cabins.exit(city)
  if(both){
    assert.equal(cabins.exiting,undefined)
    assert.equal(drive.car,c)
    assert.deepEqual(reserved,[])
    assert.equal(messages.length,1)
    return
  }
  assert.deepEqual(reserved,[1])
  assert.equal(cabins.exiting.sign,1)
  p.elapsed+=1.31
  cabins.step({},p,city)
  assert.equal(drive.car,undefined)
  assert.deepEqual([p.x,p.z],[1.61,.16])
})

for(const kind of ['encounter','selected','blocked'])test(`legacy exit rechecks the displaced landing: ${kind}`,async()=>{
  const {Cabins}=await import('../src/cabins.ts')
  const {drive,p,c,cam}=driveTest(),cabins=new Cabins([],{})
  const person={x:-1.61,y:0,z:.90,action:'walk',actor:{person:{group:{visible:true}}}}
  const crowd=kind==='encounter'?{encounters:{active:new Map([[1,person]])}}:{selected:kind==='selected'?[person]:[]}
  let cancelled=0,leaves=0
  const city={drive,p,crowd,transfers:{exit:()=>true,cancel:()=>cancelled++},
    leave(travel,side){leaves++;return drive.park(p,cam,travel,side)}}
  const finish=()=>{p.elapsed+=1.31;cabins.step({},p,city)}
  cabins.exit(city)
  assert.equal(cabins.exiting.sign,-1)
  assert.equal(cabins.exiting.v,.16)
  c.z+=.437
  if(kind==='blocked')drive.phys.blocked=x=>x<0
  finish()
  assert.equal(leaves,0)
  assert.equal(cancelled,1)
  assert.equal(cabins.exiting,undefined)
  assert.equal(drive.car,c)
  assert.deepEqual([p.x,p.y,p.z],[c.x,c.y,c.z])

  person.z+=2
  drive.phys.blocked=()=>false
  cabins.exit(city)
  assert.equal(cabins.exiting.sign,-1)
  finish()
  assert.equal(leaves,1)
  assert.equal(cancelled,1)
  assert.equal(drive.car,undefined)
  assert.deepEqual([p.x,p.z],[-1.61,c.z+.16])
})

test('the right turn from Phillip follows the curve past a parked SUV but stops for an occupied receiving lane',()=>{
  for(const blocked of [false,true]){
    const traffic=new Traffic(phys),p=new Walker(),lane=traffic.lanes[17],west=traffic.lanes[9]
    assert.match(lane.line.name,/Phillip/)
    assert.equal(lane.tail.to,west.index)
    for(const l of traffic.lanes)l.entering=1000
    traffic.cars=[]
    const [x,z]=blocked?west.at(903.4):[452.475,-225.001]
    const parked={...car(),x,z,a:west.headings[west.find(900)],body:1,y:phys.plan.terrain.at(x,z)}
    traffic.obstacles.add(parked)
    const d=traffic.spawn(lane,1260)
    d.body=1;d.half=2.412;d.velocity=6
    p.teleport(x+12,parked.y,z+13,0)
    const step=()=>traffic.advance(1/30,p.elapsed+=1/30,p,{closed:()=>false})
    for(let i=0;i<2100&&d.lane!==west;i++){
      step()
      assert.ok(overlap(d,parked).depth<(blocked?0:-.4))
    }
    if(blocked){
      assert.equal(d.lane.index,lane.index)
      assert.equal(d.velocity,0)
      traffic.obstacles.clear()
    }
    for(let i=0;i<2400&&(d.lane!==west||d.s<920);i++)step()
    assert.equal(d.lane.index,west.index)
    assert.ok(d.s>=920)
  }
})

test('both park vaults can be climbed from all sides by holding jump or pressing it in the air',()=>{
  const roofs=phys.plan.layouts.filter(l=>[1165595595,1165595607].includes(l.b.id))
  assert.equal(roofs.length,2)
  for(const l of roofs)for(const side of [0,1,2,3])for(const angle of [0,.39,-.39]){
    const a=l.yaw+side*Math.PI/2,d=l.size[1-side%2]/2
    const [x,z]=local(...l.origin,a,0,d+.61),p=new Walker()
    p.teleport(x,phys.height(x,z),z,a+angle)
    let caught=false
    for(let i=0;i<86;i++){
      p.tick(1/72,{forward:i<38?1:0,right:0,run:false,jump:i===0||angle===0&&i===9,jumpHeld:angle!==0},a+angle,phys)
      caught||=!!p.mantle
    }
    assert.ok(caught&&p.grounded&&p.support,l.b.name+' '+side+' '+angle)
    assert.ok(Math.abs(p.y-l.b.base-l.b.h-.026)<.001)
    assert.ok(!phys.blocked(p.x,p.y+.14,p.z))
    const before=[p.x,p.z]
    for(let i=0;i<43;i++)p.tick(1/72,{forward:1,right:0,run:false,jump:false},a,phys)
    assert.ok(p.support&&Math.hypot(p.x-before[0],p.z-before[1])>.8)
    for(let i=0;i<240;i++)p.tick(1/72,{forward:-1,right:0,run:false,jump:false},a,phys)
    assert.ok(!p.support&&p.grounded&&p.y<l.b.base+1)
  }
})

test('swimming has a distinct sprint, a jump and re-entry, a glide and a return to treading water',()=>{
  const p=new Walker(),yaw=plazaYaw+Math.PI
  const [x,z]=fountain(-15,coveAt(-15).edge-1)
  p.teleport(x,phys.height(x,z),z,yaw)
  const step=(forward,run=false,jump=false)=>p.tick(1/72,{forward,right:0,run,jump},yaw,phys)
  for(let i=0;i<144;i++)step(1)
  assert.ok(p.swimming&&p.speed>2.4)
  for(let i=0;i<64;i++)step(1,true)
  const sprint=p.speed,level=silverLevel-1.29
  assert.ok(sprint>4)
  let high=0,low=0,fast=0
  for(let i=0;i<78;i++){
    step(1,true,i===0);high=Math.max(high,p.y-level);low=Math.min(low,p.y-level);fast=Math.max(fast,p.speed)
    assert.ok(p.swimming)
  }
  assert.ok(high>.78&&low<-.39&&fast>sprint+1.5)
  assert.equal(p.dive,0)
  for(let i=0;i<152;i++)step(0)
  assert.ok(p.speed<.05&&Math.abs(p.y-level)<.04)
  step(1,true,true);p.teleport(0,0,0,0)
  assert.ok(!p.swimming&&!p.dive&&!p.swimPhase)
})

test('Phillip checks fast traffic behind before borrowing a lane and yields through re-entry',()=>{
  for(const hz of [24,30,60])for(const index of [8,11]){
    const traffic=new Traffic(phys),p=new Walker(),lane=traffic.lanes[index],other=traffic.lanes[index===8?9:10]
    traffic.cars=[]
    for(const l of traffic.lanes)l.entering=1000
    const at=crossing(lane),[x,z]=lane.at(at),a=lane.headings[lane.find(at)]
    const parked={...car(),x,z,a,y:phys.plan.terrain.at(x,z)}
    traffic.obstacles.add(parked)
    p.teleport(x+18,parked.y,z+13,0)
    const d=traffic.spawn(lane,at-18),back=traffic.spawn(lane,at-29)
    const adjacent=parametric(other.line.p).nearest([d.x,d.z])
    const fast=traffic.spawn(other,adjacent-7)
    d.velocity=back.velocity=8;fast.velocity=14
    let first,minimum=Infinity,shift=0,out=0,into=0
    for(let i=0;i<18*hz;i++){
      const previous=Math.abs(d.offset||0),x0=d.x,z0=d.z
      traffic.advance(1/hz,p.elapsed+=1/hz,p,{closed:()=>false})
      if(d.pass)first??=(fast.x-d.x)*d.rx+(fast.z-d.z)*d.rz
      const current=Math.abs(d.offset||0),yaw=Math.abs(d.a-Math.atan2(-d.rx,-d.rz))
      if(Math.abs(current-previous)>.0001){
        const course=Math.atan2(x0-d.x,z0-d.z)
        assert.ok(Math.cos(course-d.a)>.995,'car should point along its travel')
      }
      if(current>previous)out=Math.max(out,yaw)
      if(current<previous)into=Math.max(into,yaw)
      shift=Math.max(shift,current)
      for(const o of [fast,back,parked])minimum=Math.min(minimum,-overlap(d,o).depth)
    }
    console.log({index,hz,first,minimum,mirrors:minimum-2*.188,shift,out,into,end:d.s-at})
    assert.ok(first>5&&minimum>.4&&shift>2&&out>.2&&into>.2&&d.s>at+20&&!d.offset)
  }
})
