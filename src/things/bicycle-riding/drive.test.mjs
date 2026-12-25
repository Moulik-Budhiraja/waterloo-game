import assert from 'node:assert/strict'
import test from 'node:test'
import {BicycleService,rows} from './index.ts'
function ride(profile,hz){
 const bike=new BicycleService(),shifts=[]
 bike.profile=profile
 let speed=0,d=0
 for(let i=0;i<hz*6;i++)bike.advance(1/hz,()=>{
  const gear=bike.gear
  const r=bike.step(speed,{pedal:1,brake:0,steer:0},rows[profile].v)
  if(gear!==bike.gear)shifts.push(bike.ticks)
  speed=r.speed;d+=r.travel;bike.commit(speed,r.turns)
 })
 return {speed,d,phase:bike.phase,rpm:bike.rpm,shifts}
}
for(const name of ['cargo','road'])test(name+' shifts once across each boundary',()=>{
 const run=ride(name,60)
 assert.deepEqual(run,ride(name,120));assert.deepEqual(run,ride(name,30))
 assert.deepEqual(run.shifts,name==='road'?[181,351]:[166,321])
 assert.equal(run.speed,rows[name].v);assert(Math.abs(run.rpm-100)<1e-6)
})
test('brake wins, stops within the step, cannot pivot or reverse',()=>{
 const b=new BicycleService()
 let speed=5,d=0
 for(let i=0;i<120;i++){
  const r=b.step(speed,{pedal:1,brake:1,steer:0},5)
  assert.equal(r.turns,0);d+=r.travel;speed=r.speed
 }
 assert.equal(speed,0);assert(Math.abs(d-25/12.23544)<1e-8)
 assert.equal(b.step(0,{pedal:1,brake:1,steer:1},5).yaw,0)
})
test('power cutoff preserves momentum and release freezes crank',()=>{
 const b=new BicycleService()
 for(const pedal of [0,1]){
  const r=b.step(5,{pedal,brake:0,steer:0},3)
  assert.equal(r.speed,5-.11772/120);assert(!r.powered)
  if(!pedal)assert.equal(r.turns,0)
 }
})
test('the planted foot holds a stopped bicycle on the plaza slope',()=>{
 const b=new BicycleService()
 assert.equal(b.step(0,{pedal:0,steer:0,brake:0},1.66,-.08).speed,0)
 assert(b.step(0,{pedal:1,steer:0,brake:0},1.66,-.08).speed>0)
})
