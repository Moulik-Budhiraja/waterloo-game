import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector2} from 'three'
import {BicycleService} from './index.ts'
import {BicycleFleet} from './fleet.ts'
const pedal={pedal:1,steer:0,brake:0},neutral={...pedal,pedal:0}
function fixture(frame='road',id='unit'){
 const bike=new BicycleService()
 bike.bench=true
 const ride={bike,phys:{height:()=>0,blocked:()=>false,wet:()=>false},vehicles:[{at:new Vector2(),yaw:0,roll:0}],
  speed:0,distance:0,charge:100,p:{elapsed:0,y:0},steering:0,footSide:-1}
 const controller={ride,frame,generation:1,authorized:()=>true,clearance:()=>[]}
 const h={id,generation:1}
 return {ride,controller,h,bike}
}
test('all family defaults, bad fits, immutable registration and stale cleanup',()=>{
 const f=new BicycleFleet()
 for(const name of ['road','cargo','hybrid','folder','kids','fat','bmx','mountain','fixie','powered'])
  assert(f.profileFor(name))
 const row={...f.profileFor('road'),id:'local',radii:[.3,.3]}
 for(const invalid of [{mass:501},{radii:[0,.3]},{wheelbase:NaN},{profile:'no'}])
  assert.throws(()=>f.registerProfile({...row,...invalid}))
 const release=f.registerProfile(row)
 assert.throws(()=>f.registerProfile(row))
 row.radii[1]=0
 assert.equal(f.profileFor('local').radii[1],.3)
 release();release();assert.equal(f.profileFor('local'),null)
})
test('two simultaneous owners, conflicting actor, old handle, remote transfer once',()=>{
 const f=new BicycleFleet(),a=fixture(),b=fixture('cargo','cargo'),remote=[]
 a.controller.remote=s=>remote.push(s)
 const remove=f.bindRide(a.h,'a',a.controller)
 assert.throws(()=>f.bindRide(b.h,'a',b.controller))
 f.bindRide(b.h,'b',b.controller)
 assert.throws(()=>f.bindRide(a.h,'c',a.controller))
 for(const [x,name] of [[a,'a'],[b,'b']]){
  assert(!f.command(x.h,name,1,1,{...pedal,pedal:NaN}).accepted)
  assert(f.command(x.h,name,1,1,pedal).accepted)
  assert(!f.command(x.h,name,1,1,neutral).accepted)
 }
 for(let i=0;i<120;i++)f.tick()
 assert(Math.abs(a.ride.speed-2.4)<1e-6&&Math.abs(b.ride.speed-1.35)<1e-6)
 f.evict(a.h);f.evict(a.h);remove()
 assert.equal(remote.length,1);assert.equal(remote[0].tick,120)
 assert.throws(()=>remote[0].wheels[1].slip=1)
 assert.throws(()=>f.bindRide(a.h,'a',a.controller))
 const next={...a.h,generation:2}
 f.bindRide(next,'a',{...a.controller,generation:2})
 remove();assert(!f.command(a.h,'a',2,121,pedal).accepted)
 assert.equal(f.census().length,2)
 f.stop();f.stop();assert.equal(f.census().length,0)
 assert.throws(()=>f.bindRide(next,'a',a.controller))
})
test('policy composition, motor only, manual boundary, suspension, no ride',()=>{
 const f=new BicycleFleet(),{h,controller,ride,bike}=fixture('powered')
 f.bindRide(h,'a',controller)
 const zone=f.bindPolicy('operator',()=>({maximum:4,throttle:1}))
 f.bindPolicy('trail',()=>({maximum:2}))
 bike.chain=false
 for(let i=0;i<240;i++)f.tick()
 assert.equal(ride.speed,2);assert(ride.charge<100);assert.equal(bike.phase,0)
 const charge=ride.charge
 f.bindPolicy('manual',()=>({assist:false}))
 f.tick();assert(ride.speed<2&&ride.speed>1.99);assert.equal(ride.charge,charge)
 const stale=f.suspend(h),ready=f.suspend(h)
 f.tick();assert(!stale()&&ready()&&!ready());assert.equal(bike.ticks,241)
 zone();zone();f.bindPolicy('closed',()=>({allowed:false}))
 for(let i=0;i<60;i++)f.tick()
 assert.equal(ride.speed,0)
})
test('fixie rolls feet, BMX impulse, release and route interval events',()=>{
 for(const frame of ['fixie','bmx']){
  const f=new BicycleFleet(),{h,controller,ride,bike}=fixture(frame),events=[]
  ride.speed=3
  f.subscribeRide(e=>events.push(e))
  f.bindRide(h,'cyclist',controller);f.route(h,{name:'lane',type:'bike',w:3,p:[[0,0],[0,-10]]})
  f.command(h,'cyclist',1,1,neutral,{hop:true})
  for(let i=0;i<18;i++)f.tick()
  assert.equal(bike.phase>0,frame==='fixie')
  assert.equal(bike.vertical,frame==='bmx'?2.943:2.4525)
  assert.equal(events.at(-1).name,'solved');assert.equal(events.at(-1).route,'lane')
  assert.equal(events.filter(e=>e.name==='takeoff').length,1)
 }
})

import {readdirSync,readFileSync} from 'node:fs'
test('all dependent readers see the same accepted interval and part state',()=>{
 const f=new BicycleFleet(),{controller,h,ride}=fixture('powered'),events=[]
 controller.load=3
 f.subscribeRide(e=>events.push(e))
 f.bindRide(h,'courier',controller)
 f.route(h,{name:'lane',type:'bike',p:[[0,0],[0,-10]],w:3})
 f.command(h,'courier',1,1,pedal)
 for(let i=0;i<100;i++)f.tick()
 const s=f.readRide(h.id)
 const contracts={
  'bicycle-family':()=>f.profileFor(h.id).profile==='rental',
  'bike-and-scooter-mounting':()=>events[0].name==='mounted'&&s.support&&!s.fallen,
  'commute-mode-choice':()=>s.seconds===100/120&&s.distance>0,
  'cyclist-traffic-behaviour':()=>s.speed>0&&s.wheels[0].slip===0&&s.track.offsets[0]<1,
  'job-food-delivery-courier':()=>s.load===3&&s.acceleration>0&&!s.lean,
  'quest-stolen-bike':()=>s.id===h.id&&s.actor==='courier',
  'job-bike-mechanic':()=>s.wheels.every(w=>w.brake&&!w.flat),
  'quest-fix-it':()=>s.chain&&s.transmission==='automatic'
 }
 for(const name of ['shared','personal'])contracts[name+'-e-scooters-and-e-bikes']=()=>s.poweredMetres>0&&s.charge<100
 for(const name of ['cycling','triathlon','bmx-pump-track'])contracts['sport-'+name]=()=>s.z<0&&s.groundedMetres>0
 const directory=new URL('../../../design/wishlist/',import.meta.url)
 const deps=readdirSync(directory).filter(x=>x.endsWith('.json')).flatMap(x=>JSON.parse(readFileSync(new URL(x,directory))))
  .filter(x=>x.deps?.includes('bicycle-riding')).map(x=>x.id)
 assert.deepEqual(Object.keys(contracts).sort(),deps.sort())
 for(const name of deps)assert(contracts[name](),name)
 assert.equal(ride.distance,s.distance)
})
