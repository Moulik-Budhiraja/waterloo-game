import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {Walker} from '../src/physics.ts'
import {closing,nextSlot,Recovery} from '../src/recovery.ts'
import {collisionAid} from '../src/recovery.ts'
import {Encounters} from '../src/encounters.ts'
import {phys} from './world.mjs'
const thu=Date.UTC(2026,11,17)/86400000
function fixture(){
 let text,m=840,buttons
 const store={getItem:()=>text,setItem:(_,s)=>text=s}
 const c={p:new Walker(),state:new CityState(store),life:{visible:()=>true},crowd:{selected:[],phys:{current:{b:{id:43250611}}}},drive:{},devices:{},workDay:()=>thu,
  clock:()=>m,setMinute:n=>m=n,otherDuty:()=>false,notify:()=>{},close(){this.open=false},show(a,b,list){buttons=new Map(list);this.open=true}}
 const h=new Recovery(c,()=>false,async()=>false)
 function act(label){h.page();assert.ok(buttons.has(label),label);return buttons.get(label)()}
 return {c,h,act,store}
}
test('ordinary jump and a hard drop have different consequences at three frame rates',()=>{
 for(const hz of [30,72,120])for(const height of [0,1,2]){
  const {c,h}=fixture(),p=c.p,x=-315.72619,z=-50.42456
  p.teleport(x,phys.height(x,z)+height,z,0)
  p.grounded=!height
  for(let i=0;i<hz*2;i++)p.tick(1/hz,{forward:0,right:0,jump:!height&&!i,run:false},0,phys)
  assert.equal(h.current?.cause,height===2?'Fall':undefined)
  if(height===2){
   for(let i=0;i<hz;i++)p.tick(1/hz,{forward:1,right:0,jump:true,jumpHeld:true,run:true},0,phys)
   assert.equal(p.pace,Infinity)
   assert.ok(z-p.z>3)
  }
 }
})
test('full walking and sprint speed and jumping straight after an injury',()=>{
 for(const cause of ['Fall','Slip'])for(const run of [false,true]){
  const {c,h}=fixture(),p=c.p,x=-315.72619,z=-50.42456
  const tick=(forward,jump=false)=>{
   const {x,z}=p
   p.tick(1/72,{forward,right:0,jump,run},Math.PI/2,phys)
   h.step(1/72,x,z)
  }
  p.teleport(x,phys.height(x,z)+(cause==='Fall'?2:0),z,Math.PI/2)
  if(cause==='Fall'){
   p.grounded=false
   for(let i=0;i<72&&!p.grounded;i++)tick(0)
  }else h.start(cause)
  for(let i=0;i<36;i++)tick(1)
  const before=p.x
  for(let i=0;i<18;i++)tick(1)
  assert.equal(h.current.cause,cause)
  assert.ok(Math.abs((before-p.x)*4-(run?5.8:1.93))<.01,cause+' '+p.speed)
  tick(1,true)
  assert.ok(!p.grounded&&p.vy>0)
 }
})
test('running and walking both count toward the 10 m of light activity',()=>{
 for(const speed of [1.93,5.8]){
  const {c,h,act}=fixture(),p=c.p
  h.start('Fall')
  for(let i=0;i<3;i++)act('Rest 10 min')
  let metres=0
  while(metres<9.9){const x=p.x;p.x+=speed/72;metres+=speed/72;h.step(1/72,x,p.z)}
  assert.ok(Math.abs(h.current.walk-metres)<1e-9,speed+' '+h.current.walk)
  for(let i=0;i<8;i++){const x=p.x;p.x+=speed/72;h.step(1/72,x,p.z)}
  assert.ok(h.current.walk>=10)
 }
})
test('sustained sprinting never starts recovery or warns the player',()=>{
 const {c,h}=fixture(),p=c.p
 c.notify=()=>assert.fail('Unexpected fatigue warning')
 for(let i=0;i<120*180;i++){
  p.elapsed+=1/120
  h.step(1/120,p.x-7/120,p.z)
 }
 assert.equal(h.current,undefined)
 assert.equal(p.pace,Infinity)
})
test('old exhaustion episodes are retired on load',()=>{
 const {c}=fixture()
 c.state.data.health={cause:'Exhaustion',latest:thu*1440,walk:0,rest:0}
 const h=new Recovery(c,()=>false,async()=>false)
 assert.equal(h.current,undefined)
 assert.equal(c.p.pace,Infinity)
})
test('appointment calendar respects phone pause, weekends, closures and shortened dates',()=>{
 assert.equal(nextSlot(thu,840),thu*1440+860)
 for(const n of [509,720,779,990,1260])assert.equal(nextSlot(thu,n),undefined)
 assert.equal(closing(thu+2),0)
 assert.equal(closing(thu+4),705)
 assert.equal(closing(thu+5),990)
 assert.equal(closing(thu+6),990)
 assert.equal(closing(thu+12),0)
 assert.equal(closing(thu+19),990)
 assert.equal(closing(thu+26),1170)
 assert.equal(closing(thu+60),0)
 assert.equal(closing(thu+61),990)
})
test('interrupted contact, restored ticket, no second print and missed call',()=>{
 const {c,h,act,store}=fixture()
 h.start('Fall');act('Book 14:20')
 const point={x:0,y:0,z:0,radius:1.61,clinic:{}}
 assert.ok(c.life.checkIn(point));c.p.z=2
 assert.equal(point.clinic.contact(18),false)
 c.p.z=0;assert.ok(c.life.checkIn(point));assert.equal(point.clinic.contact(18),18)
 assert.equal(new CityState(store).data.health.ticket,18)
 assert.equal(c.life.checkIn(point),false)
 c.close();c.setMinute(871);h.restore()
 assert.equal(h.current.ticket,undefined)
 assert.equal(h.current.slot,undefined)
})
test('a completed ride home stays used after reload when the clock refuses the wait',async()=>{
 const {c,h,act,store}=fixture()
 h.start('Fall')
 h.ride=async()=>true
 c.waitUntil=()=>false
 act('Ask for a ride to MKV · 15 min')
 await new Promise(setImmediate)
 assert.equal(c.clock(),840)
 assert.equal(h.current.home,true)
 assert.equal(new CityState(store).data.health.home,true)
})
test('failed lift home keeps the origin, clock, ownership, cash and inventory. Setback resets walking',async()=>{
 const {c,h,act}=fixture(),d=c.state.data
 d.keys.push('bike');d.item={type:'coffee',left:3,stolen:false}
 h.start('Fall');act('Ask for a ride to MKV · 15 min')
 await new Promise(setImmediate)
 assert.equal(c.clock(),840);assert.equal(c.p.x,0);assert.equal(h.current.home,undefined)
 assert.equal(d.cash,45);assert.equal(d.item.left,3);assert.deepEqual(d.keys,['bike'])
 for(let i=0;i<3;i++)act('Rest 10 min')
 assert.equal(c.p.pace,Infinity)
 h.start('Fall');assert.equal(h.current.rest,0);assert.equal(c.p.pace,Infinity)
})
test('only a witnessed nonfatal down prompts help and the driver remains mobile',()=>{
 for(const force of [0,2,6,30])for(const visible of [true,false]){
  const {c}=fixture(),e=new Encounters()
  const resident=id=>({id,x:id,y:0,z:0,a:0,action:'walk',actor:{person:{group:{visible:true}}}})
  const victim=resident(2),helper=resident(3)
  c.life.visible=()=>visible;c.witnesses=()=>visible?[3]:[]
  c.crowd={selected:[victim,helper],phys,encounters:e}
  const hit=()=>{
   const f=e.vehicleHit(victim,1,force,0)
   if(f)collisionAid(c,victim,f)
   return !!f
  }
  assert.equal(hit(),force>0);assert.equal(hit(),false)
  assert.equal(c.state.data.history.some(s=>s.includes('called for help')),visible&&force===6)
  assert.equal(c.state.data.health,undefined);assert.equal(c.p.pace,Infinity)
 }
})
test('a dry turn or straight sprint on snow is safe, changed direction on snow causes a slip',()=>{
 for(const snow of [true,false]){
  const {c,h}=fixture(),p=c.p
  h.snowy=()=>snow
  p.teleport(-315.72619,0,-50.42456,0)
  h.step(.1,p.x-.4,p.z);h.step(.1,p.x-.4,p.z)
  assert.equal(h.current,undefined)
  h.step(.1,p.x,p.z+.4)
  assert.equal(h.current?.cause,snow?'Slip':undefined)
 }
})
test('no number after closing or after leaving the building before contact',()=>{
 const {c,h,act}=fixture()
 c.setMinute(1260)
 assert.equal(c.life.checkIn({clinic:{}}),false)
 c.setMinute(840);h.start('Fall');act('Book 14:20')
 const q={x:0,y:0,z:0,clinic:{},radius:1.61}
 assert.ok(c.life.checkIn(q))
 c.crowd.phys.current=undefined
 assert.equal(q.clinic.contact(13),false)
 assert.equal(h.current.ticket,undefined)
})
