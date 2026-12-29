import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Matrix4} from 'three'
import {Driving} from '../../driving.ts'
import {Grid} from '../../geo.ts'
import {Walker,Bounds} from '../../physics.ts'
import {lengths} from '../../road-contact.ts'
import {Traffic,Lane} from '../../traffic.ts'
import {PhysicsService} from './service.ts'
import {chassis,masses,spring} from './wheels.ts'
import {liveWorld} from './world.ts'

const near=(actual,expected,tolerance=.005)=>assert.ok(Math.abs(actual-expected)<=tolerance,actual+' != '+expected)
const add=(s,d)=>{
  const r=s.registerBody(d)
  assert.ok(r.ok,r.reason)
  return r.handle
}
const fixed=(s,id,position,half)=>add(s,{id,owner:'lab',mode:'static',position,parts:[{id,shape:{kind:'box',half}}]})
function setup(saved){
  const plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  const physics={plan,outdoor:new Bounds(),vehicles:new Bounds(),blocked:()=>false,wet:()=>false,height:()=>0}
  const drive=new Driving(new Grid(52),physics),cam={yaw:0,distance:5,place(){}},p=new Walker()
  const ctx={plan,physics,ground:{},rooms:{live:new Map()},sound:{},player:p,checkpoint(){},
    city:{drive,cam,motors:{update(){}}}}
  const s=physics.bodies=new PhysicsService(liveWorld(ctx))
  const cars=s.connectCars(ctx,saved)
  if(!saved)cars.fixture()
  const car=(z=-2)=>({x:0,y:.4,z,a:0,body:0,coat:123,matrix:new Matrix4().makeTranslation(0,.4,z),
    parking:{key:'0/'+z+'/0',half:.907,len:2.368,top:1.493,walls:[]}})
  const c=car()
  const enter=()=>{
    drive.map.add(c,c.x,c.z)
    p.teleport(-1.52,c.y,c.z,0)
    assert.ok(drive.enter(c,p,cam))
  }
  const hits=[],faults=[]
  s.on('impact',e=>hits.push(e));s.on('fault',e=>faults.push(e))
  const plate=()=>fixed(s,'plate',[0,.35,-5],[5,.05,9])
  const post=()=>fixed(s,'post',[.75,1.4,-6],[.1,1,.1])
  const run=(frames,forward=0,right=0)=>{
    for(let i=0;i<frames;i++){
      physics.vehicles.grid.cells.clear()
      if(drive.car)drive.step(1/60,p,{forward,right,jump:false},cam,[])
      cars.prepare(1/60);s.advance(1/60);cars.finish(1/60)
    }
    assert.deepEqual(faults,[])
  }
  const speed=v=>{
    const h=cars.handle(c),state=s.read(h)
    s.impulseAt(h,state.position,[0,0,(-v-state.velocity[2])*state.mass])
    drive.speed=v
  }
  return {s,physics,drive,cars,p,cam,c,car,enter,run,speed,hits,plate,post}
}

for(const [family,mass] of masses.entries())test('7. Equal mass head-on reaction, family '+family,()=>{
  const s=new PhysicsService(),hits=[]
  s.on('impact',e=>hits.push(e))
  const row=(id,side,v)=>add(s,{...chassis(id,family,[side*(lengths[family]+.5),1.5,-6],-Math.PI/2),gravity:false,velocity:[v,0,0]})
  const a=row('a',-1,10),b=row('b',1,0)
  s.advance(.25)
  assert.equal(hits.length,1)
  const [e]=hits
  near(e.time,.1,1e-6)
  near(s.read(a).velocity[0],4.3,.05)
  near(s.read(b).velocity[0],5.7,.05)
  near(e.impulse,5.7*mass,.01)
  near(e.reaction[0][0],-e.reaction[1][0],1e-6)
})
test('8. Front right post takes the hit and no route or player input erases the turn',()=>{
  const {s,c,enter,plate,post,run,speed,hits,drive}=setup()
  plate();const pole=post()
  enter();speed(6);run(30)
  assert(hits[0].point[0]>.64)
  assert(c.a<-.01,c.a)
  drive.braking=true;run(90)
  assert.deepEqual(s.read(pole).position,[.75,1.4,-6])
  assert.equal(hits.filter(h=>h.b===pole).length,1)
})
test('8. Nominal wheel loads, threshold, parked grids and stable handle through re-entry',()=>{
  const {s,c,enter,plate,run,speed,drive,cars,p,cam,physics}=setup()
  plate();enter()
  const handle=cars.handle(c)
  drive.braking=true;run(60)
  assert.equal(cars.wheels(c).length,4)
  for(const w of cars.wheels(c))near(w.load,3629.7,.01)
  for(let i=0;i<2;i++){
    speed(.56)
    assert.equal(drive.park(p,cam),false)
    speed(.55)
    assert(drive.park(p,cam))
    assert.equal(new Set(physics.outdoor.grid.around(c.x,c.z,3)).size,5)
    assert.equal(s.ray([-5,1,c.z],[5,1,c.z]).length,1)
    assert(drive.enter(c,p,cam))
    assert.equal(cars.handle(c),handle)
    assert.equal([...physics.outdoor.grid.around(c.x,c.z,3)].length,0)
  }
})
test('spring limits and gravity without any supported tyre',()=>{
  near(spring(1480,0,0),0);near(spring(1480,.4,0),7259.4)
  near(spring(1480,.2,-100),0);near(spring(1480,.4,100),14518.8)
  const {s,c,enter,run,cars}=setup()
  c.y=4;enter();run(30,1,1)
  const state=s.read(cars.handle(c))
  near(state.velocity[1],-4.905);near(state.velocity[2],0);near(state.spin[1],0)
  assert.equal(cars.wheels(c).length,0)
})
test('traffic lane follows projected travel after corner impact',()=>{
  const {s,physics,post,hits,run,cars}=setup()
  const t=new Traffic(physics)
  const lane=new Lane({p:[[0,10],[0,-25]],name:'sample',speed:6,stops:[]},0)
  t.lanes.push(lane)
  const d=t.spawn(lane,12)
  Object.assign(d,{body:0,velocity:6,half:2.368})
  post()
  for(let i=0;i<24;i++){
    d.velocity=6
    assert(cars.route(t,d,d.velocity))
    run(1)
  }
  assert.equal(hits.length,1)
  assert(d.stunned&&d.a<-.015&&d.s>13)
  near(d.z,10-d.s)
  assert.equal(s.read(cars.handle(d)).mass,1480)
})

test('a parked car takes momentum, migrates its grid and walls, brakes and retains the moved pose',()=>{
  const {s,car,cars,drive,physics,plate,run,hits}=setup()
  plate()
  const parked=car(.1)
  drive.store(parked)
  const h=cars.handle(parked)
  const original=new Set(parked.parking.walls)
  add(s,{...chassis('moving',0,[0,1.2265,5.836],0),gravity:false,velocity:[0,0,-10]})
  run(12)
  assert(parked.z<0)
  assert.equal(hits.filter(e=>e.b===h||e.a===h).length,1)
  assert(!drive.map.at(0,.1)?.includes(parked))
  assert.equal(drive.map.at(parked.x,parked.z).filter(c=>c===parked).length,1)
  const walls=new Set([...physics.outdoor.grid.cells.values()].flat())
  assert.equal(walls.size,5)
  for(const w of original)assert(!walls.has(w))
  assert.equal(cars.handle(parked),h)
  near(cars.save()[0].position[2],s.read(h).position[2])
})

test('sill only reserves clearance for other owners during an exit',()=>{
  const {physics,plate,run,enter,c,cars,s}=setup()
  plate();enter()
  const wall=physics.vehicles.line([-.9,c.z],[-1.61,c.z+.16],.37,c.y-.1,c.y+1.55,false)
  cars.door(c,wall)
  assert(s.ray([-3,1,c.z],[0,1,c.z],{owner:'world'}).length)
  for(let i=0;i<30;i++){
    cars.prepare(1/60);s.advance(1/60);cars.finish(1/60)
  }
  near(c.x,0);near(c.z,-2);near(c.a,0)
})
test('one pre-impact closing speed reaches the existing encounter owner and thrown hits stay separate',async()=>{
  const {s,cars,p,drive,run,hits,plate,enter,speed}=setup()
  const {Targets}=await import('./targets.ts')
  const r={id:321,x:0,y:.4,z:-6},targets=new Targets(),incidents=[]
  const ctx={city:{drive},player:p,people:{selected:[r],encounters:{active:new Map()}}}
  s.throws={targets}
  drive.impact=(person,x,z)=>{incidents.push({person,x,z});return true}
  plate();enter();speed(9)
  for(let i=0;i<30;i++){
    targets.sync(s,ctx,1/60,[])
    run(1)
  }
  assert.equal(incidents.length,1)
  const e=hits.find(q=>q.b.owner==='throw-target')
  assert(e&&e.closing>8)
  assert.equal(incidents[0].person,r)
  near(-incidents[0].z,e.closing,.01)
  near(incidents[0].x,0)
  assert.equal(hits.filter(e=>e.b.owner==='throw-target').length,1)
})
test('wet shoreline blocks a chassis but does not create a wall across a bridge',()=>{
  for(const bridge of [true,false]){
    const {physics,run,c,enter,speed,hits}=setup()
    physics.streams=new Grid(18)
    physics.streams.add({p:[[-10,-6],[10,-6],[10,-8],[-10,-8]]},0,-6,12)
    physics.wet=(_,z)=>!bridge&&z < -6
    c.y=0
    enter();speed(10);run(25)
    assert.equal(hits.some(e=>e.parts[0].includes('waterline')),!bridge)
    assert.equal(c.z<-5,bridge)
  }
})

test('a simultaneous three-car hit records both pre-solve closing speeds',()=>{
  const s=new PhysicsService(),hits=[]
  s.on('impact',e=>hits.push(e))
  for(const [i,id] of ['a','b','c'].entries()){
    const side=i-1
    add(s,{...chassis(id,0,[side*(2*lengths[0]+1),1.5,-6],-Math.PI/2),gravity:false,velocity:[-side*10,0,0]})
  }
  s.advance(.15)
  assert.equal(hits.length,2)
  for(const hit of hits){near(hit.time,.1,1e-6);near(hit.closing,10,1e-6)}
})
test('lateral slide blocks exiting even at zero forward speed',()=>{
  const {s,plate,enter,drive,cars,c,p,cam}=setup()
  plate();enter()
  const h=cars.handle(c),state=s.read(h)
  s.impulseAt(h,state.position,[state.mass,0,0])
  near(drive.speed,0);near(drive.exitSpeed,1)
  assert.equal(drive.park(p,cam),false)
  assert.equal(drive.car,c)
})
test('the chassis wakes on loss of its support and the suspension exposes no writable body',()=>{
  const {s,enter,cars,c,run}=setup()
  const slab=s.registerBody({id:'lift',owner:'lab',mode:'static',position:[0,.35,-5],
    parts:[{id:'top',shape:{kind:'box',half:[5,.05,9]}}]})
  assert(slab.ok)
  enter();run(60)
  const h=cars.handle(c),state=s.read(h)
  assert.equal(state.mode,'sleeping')
  assert.equal(s.support(h).body,slab.handle)
  const [wheel]=cars.wheels(c)
  assert(Object.isFrozen(wheel)&&Object.isFrozen(wheel.velocity))
  assert.equal(wheel.body,slab.handle)
  slab.remove()
  run(6)
  assert.equal(s.read(h).mode,'awake')
  assert.equal(s.support(h),null)
  near(state.position[1]-s.read(h).position[1],.04905)
})
test('each loaded tyre delivers its equal opposite reaction to a mobile platform',()=>{
  const {s,enter,cars,c}=setup()
  const platform=add(s,{id:'lift',owner:'lab',mass:1480,gravity:false,position:[0,.35,-5],
    parts:[{id:'top',shape:{kind:'box',half:[5,.05,9]}}]})
  enter()
  cars.prepare(1/120);s.advance(1/120)
  near(s.read(platform).velocity[1],-9.81/120,1e-5)
  const h=cars.handle(c)
  near(s.read(h).velocity[1],0,1e-5)
  assert.equal(s.support(h).body,platform)
  // The car sits 3 m off the platform centre, so its load pitches the lift.
  const {velocity,spin,position}=s.read(platform),support=s.support(h)
  assert(spin[0]>0)
  near(support.velocity[1],velocity[1]-spin[0]*(support.point[2]-position[2]),1e-5)
})


test('fallback suspension follows a wheel model that moves a chassis before declining it',()=>{
  for(const delta of [0,10]){
    const {s,enter,cars,c,plate}=setup()
    try{
      const start=plate(),next=fixed(s,'next',[10,.35,-5],[3,.05,9])
      enter()
      cars.useWheels(body=>{body.p.x+=delta})
      cars.prepare(1/120)
      s.advance(1/120)
      const wheels=cars.wheels(c)
      assert.equal(wheels.length,4)
      for(const w of wheels)assert.deepEqual(w.body,delta?next:start)
    }finally{s.dispose()}
  }
})

test('per-step wheel takeover is atomic and rejects stale supports',()=>{
  const {s,c,enter,cars,plate}=setup()
  const body=plate()
  enter()
  const h=cars.handle(c)
  const samples=[-1,1,-1,1].map((side,i)=>({point:[side*.747,.4,-2+(i<2?-1.36:1.36)],
    normal:[0,1,0],compression:.2,body,part:'plate',force:[0,3629.7,-370]}))
  assert(cars.supplyWheels(h,samples).ok)
  assert(!cars.supplyWheels(h,samples.slice(1)).ok)
  assert(!cars.supplyWheels(h,[...samples.slice(0,3),{...samples[3],body:{...body}}]).ok)
  samples[0].force[1]=0
  s.advance(1/120)
  const state=s.read(h)
  near(state.velocity[1],0,1e-7);near(state.velocity[2],-1/120,1e-7)
  assert(cars.supplyWheels(h,[null,null,null,null]).ok)
  s.advance(1/120)
  near(s.read(h).velocity[1],-9.81/120,1e-6)
  s.advance(1/120)
  assert.equal(cars.wheels(c).length,4)
})
test('a driver, displaced car and returning owner share one body and no permanent key',()=>{
  const {s,physics,drive,p,cam,plate,cars}=setup()
  plate()
  const t=new Traffic(physics)
  const lane=new Lane({p:[[0,10],[0,-25]],name:'sample',speed:6,stops:[]},0)
  t.lanes.push(lane)
  const d=t.spawn(lane,12)
  Object.assign(d,{body:0,y:.4,velocity:0,half:2.368})
  assert(cars.route(t,d,0))
  const h=cars.handle(d)
  t.cars.splice(t.cars.indexOf(d),1)
  const c={...d,parking:{key:'driver/'+d.id,half:.907,len:2.368,top:1.493,walls:[]}}
  drive.store(c)
  p.teleport(-1.53,.4,c.z,0)
  assert(drive.enter(c,p,cam))
  assert.equal(cars.handle(c),h)
  assert(drive.park(p,cam))
  assert(drive.unstore(c))
  t.cars.push(d)
  assert(cars.route(t,d,0))
  assert.equal(cars.handle(d),h)
  assert.equal(s.states().filter(b=>b.owner==='cars').length,1)
  assert.deepEqual(cars.save(),[])
})


test('a new parking index restores by original stall, without a retained car reference',()=>{
  const one=setup()
  one.physics.height=()=>.4
  one.plate();one.enter();one.run(30,1)
  one.drive.braking=true;one.run(60)
  assert(one.drive.park(one.p,one.cam))
  const saved=structuredClone(one.cars.save()),expected=one.c.z
  assert(expected < -2.3)
  one.s.dispose()
  const two=setup(saved)
  two.plate()
  two.drive.map.add(two.c,two.c.x,two.c.z)
  two.run(2)
  near(two.c.z,expected)
  const {s,drive,c,cars}=two
  assert.equal(drive.map.at(c.x,c.z).filter(o=>o===c).length,1)
  assert.equal(s.states().filter(b=>b.id===c.parking.key).length,1)
  assert.equal(cars.save().length,1)
  assert.equal(c.parking.walls.length,5)
})


test('free driving follows the handling acceleration and steering targets on a flat road',()=>{
  const {drive,s,c,cars,enter,run,plate}=setup()
  plate();enter();run(12,1)
  const tune=drive.profile
  near(drive.speed,.2*tune.acceleration,.02)
  run(30,1,.3)
  const rate=-drive.speed*.3*tune.steer/(1+.0045*drive.speed**2)
  near(s.read(cars.handle(c)).spin[1],rate,.04)
})
test('the same lane command accelerates through every substep at 15, 60 and 120 Hz',()=>{
  for(const hz of [15,60,120]){
    const {physics,p,plate,cars,s}=setup()
    plate()
    const t=new Traffic(physics)
    const lane=new Lane({p:[[0,10],[0,-25]],name:'sample',speed:6,stops:[]},0)
    lane.entering=Infinity;t.lanes.push(lane)
    const d=t.spawn(lane,12)
    Object.assign(d,{body:0,y:.4,velocity:0,half:2.368})
    p.teleport(-20,0,-20,0)
    for(let i=0;i<hz;i++){
      const seconds=1/hz
      p.elapsed+=seconds
      physics.vehicles.grid.cells.clear()
      t.tick(seconds,p,{closed:()=>false})
      cars.prepare(seconds);s.advance(seconds);cars.finish(seconds)
    }
    near(d.velocity,d.acceleration,.03)
    near(d.s,12+.5*d.acceleration,.03)
  }
})


test('wheel probes and tread observers can retain contacts across axles and steps',()=>{
  const {s,c,cars,physics,enter,run}=setup()
  c.y=0;c.matrix.makeTranslation(0,0,c.z)
  enter()
  const probes=[],observed=[]
  let current
  cars.useWheels((body,sample)=>{
    const hub=body.p.clone().setY(.34)
    for(const x of [-1,1]){
      const hit=sample(hub.setX(x))
      assert(hit)
      probes.push([hit,hit.point.toArray(),hit.normal.toArray()])
    }
  })
  physics.ground={
    treads(_,wheels){current=wheels;return []},
    rolled(_,wheels){
      assert.equal(wheels,current)
      for(const w of wheels)observed.push([w,w.point.toArray(),w.normal.toArray(),w.slip.toArray()])
    },
    settle(){},publish(){}
  }
  try{
    run(5,1)
    assert.equal(probes.length,20)
    assert.equal(observed.length,40)
    const all=[...probes,...observed]
    assert.equal(new Set(all.map(([w])=>w)).size,all.length)
    assert.equal(new Set(all.map(([w])=>w.point)).size,all.length)
    assert.equal(new Set(all.map(([w])=>w.normal)).size,all.length)
    for(const [w,point,normal,slip] of all){
      assert.deepEqual(w.point.toArray(),point)
      assert.deepEqual(w.normal.toArray(),normal)
      if(slip)assert.deepEqual(w.slip.toArray(),slip)
    }
  }finally{s.dispose()}
})

test('solved car heading follows YXZ yaw even when the chassis points vertically',()=>{
  const {s,c,cars,enter}=setup()
  let chassis
  cars.useWheels(b=>{chassis=b})
  enter()
  try{
    cars.prepare(1/120);s.advance(1/120)
    const expected=new Euler()
    for(const pitch of [-Math.PI/2,-1.5704,-.3,0,.9,1.5702,Math.PI/2]){
      for(const roll of [-1.4,.5,2.3]){
        chassis.q.setFromEuler(new Euler(pitch,1.3,roll,'YXZ'))
        cars.after()
        assert.equal(c.a,expected.setFromQuaternion(chassis.q,'YXZ').y)
      }
    }
  }finally{s.dispose()}
})
