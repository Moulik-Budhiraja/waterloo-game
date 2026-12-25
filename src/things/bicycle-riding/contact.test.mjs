import assert from 'node:assert/strict'
import test from 'node:test'
import {BicycleService} from './index.ts'
import {fixture} from './contact.ts'
import {stepFace} from './road.ts'
import {roll} from '../ground-material-behaviour/rolling.ts'
function trial(kind='asphalt',speed=5){
 const b=new BicycleService()
 b.profile='road'
 const sample=()=>b.wheels.forEach((w,i)=>w.sample(fixture(typeof kind==='string'?kind:kind[i])))
 sample()
 function tick(brake=0,steer=0,pedal=0){
  if(!b.air)sample()
  const s=b.step(speed,{brake,steer,pedal},35/3.6)
  b.motion(speed=s.speed,s.travel,brake)
  b.commit(speed,s.turns)
  return speed
 }
 return {b,tick}
}
for(const [kind,d] of Object.entries({asphalt:2.043,paint:2.043,gravel:2.317,ice:11.798,wetIce:16.766})){
 test(kind+' straight stop',()=>{
  const {b,tick}=trial(kind)
  for(let i=1;i<=840;i++){
   const v=tick(1)
   assert(v>=0&&!b.balance)
   if(kind==='ice'&&i===3)assert(b.wheels[1].locked&&!b.wheels[0].locked)
  }
  assert(Math.abs(b.metres-d)<.001)
 })
}
test('gravel under one contact only, then recover grip over time',()=>{
 const kinds=['gravel','asphalt'],{b,tick}=trial(kinds)
 for(let i=0;i<119;i++)tick()
 assert(Math.abs(tick()-4.79399)<1e-8)
 assert.deepEqual(b.wheels.map(w=>w.read().grit),[1,0])
 kinds[0]='asphalt';tick()
 assert.equal(b.wheels[0].grip,.65+4/120)
})
test('ice slip, hiss, release and balance window',()=>{
 for(const n of [12,36]){
  const {b,tick}=trial('ice')
  b.steer=1
  for(let i=0;i<n;i++)tick(0,1)
  assert.equal(b.balance,n)
  assert(b.offset<0)
  assert.equal(roll(b.wheels,5).skid.band,3200)
  for(let i=n;i<72;i++)tick()
  assert(!b.offset&&!b.balance&&!b.wheels[1].skidding)
 }
})
test('hop freezes crank, clears leading corner and carries speed',()=>{
 const {b,tick}=trial()
 b.obstacle={distance:1.5,height:.12}
 b.hop(5)
 for(let i=1;i<=72;i++){
  const v=tick(0,0,i>18?1:0)
  if(i>=18)assert(Math.abs(v-4.982342)<1e-6)
  assert(!stepFace(b,b.metres).strike)
 }
 assert.equal(b.phase,0)
 assert(b.height<.12&&b.vertical<0)
 assert(stepFace({...b,height:0,air:false},1.3).strike)
})
test('cancel before launch, hold brake in air, release lock, broken chain',()=>{
 const {b,tick}=trial('ice')
 tick(1);tick(1);tick(1)
 assert(b.wheels[1].locked)
 tick();assert(!b.wheels[1].locked)
 for(let i=0;i<12;i++)tick()
 b.hop(4);b.stop();assert(!b.compress)
 b.stopping=false;b.hop(4)
 for(let i=0;i<18;i++)tick()
 assert(b.air)
 const v=tick()
 assert.equal(tick(1),v);assert.equal(b.wheels[1].spin,0)
 b.land(0);b.chain=false
 assert(tick(0,0,1)<v)
})

test('contact is one episode until separation, lateral threshold is inclusive',()=>{
 const {b}=trial()
 assert(!b.impact(3.999))
 assert(!b.impact(0))
 b.touching=false
 assert(b.impact(4))
 assert.deepEqual(b.events.map(e=>e.value),[3.999,4])
})
test('saved pose is inert and damaged parts survive without replaying a fall',async()=>{
 const {snapshot,restore,accepts}=await import('./save.ts')
 const make=()=>({active:-1,bike:new BicycleService(),vehicles:[{at:{x:3,y:7,set(x,y){Object.assign(this,{x,y})}},yaw:-2}]})
 const c=make(),next=make()
 c.bike.wheels[1].flat=true
 c.bike.fall(-1)
 const data=snapshot(c)
 assert(!accepts({...data,x:NaN}));assert(!accepts({...data,gear:0}))
 assert(!restore(next,{...data,id:'wrong unit'}))
 assert(restore(next,data))
 assert.deepEqual(snapshot(next),data)
 assert(!next.bike.events.length&&!next.bike.air)
})

test('a raised leading edge catches the tyre before the axle, a slope and a joint do not',async()=>{
 const {rimStrike}=await import('./road.ts')
 const hit=(height,y=0,grade=0)=>rimStrike({phys:{height}},0,0,y,0,grade)
 assert(hit((x,z)=>z<=-.18?.12:0))
 assert(!hit((x,z)=>z<=-.18?.12:0,.17))
 assert(!hit((x,z)=>z<=-.08?.04:0))
 assert(!hit((x,z)=>-z*.55,0,Math.atan(.55)))
})
