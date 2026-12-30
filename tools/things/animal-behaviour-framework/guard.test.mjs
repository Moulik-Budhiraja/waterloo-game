import test from 'node:test'
import assert from 'node:assert/strict'
import {Guard} from '../../../src/things/animal-behaviour-framework/guard.ts'
import {catalogue} from '../../../src/things/animal-behaviour-framework/species.ts'
function fixture(){
 const g=new Guard(),a={x:0,y:0,z:0,r:catalogue().species('goose')},events=[]
 const p={id:'walker',kind:'adult',x:0,y:0,z:12,speed:1.93}
 let time=0,hits=0,blocked=false
 const env={feel:()=>({snowDepthM:0}),clear:()=>true,floor:()=>0,random:()=>.9,event:(type,data)=>events.push({time,type,...data})}
 const e={a,env,phase:'idle'}
 const home={x:0,z:0}
 function step(v=0,n=1,gaze=0){
  for(let i=0;i<n;i++){
   p.z+=v/60;p.speed=Math.abs(v);time+=1/60
   g.observe(p,gaze,time)
   g.tick(e,[p],p.id,home,3,time,1/60,new Map(),()=>true,()=>!blocked,()=>{hits++;return 5})
  }
 }
 return {g,p,a,events,step,hits:()=>hits,block:()=>{blocked=true}}
}
test('approach, timed contact and recovery',()=>{
 const f=fixture()
 f.step(-1.93,255);f.step(0,270)
 const event=k=>f.events.find(e=>e.type===k)
 assert.ok(Math.abs(event('display').d-7.85)<.3)
 assert.ok(Math.abs(event('charge').d-3.8)<.3)
 assert.ok(Math.abs(event('hit').time-event('charge').time-1.32)<.2)
 assert.equal(f.hits(),1)
 assert.ok(f.p.z-f.a.z>=.896)
 assert.ok(Math.abs(f.events.filter(e=>e.type==='display')[1].time-event('standoff').time-2)<.01)
})
test('watch, back up, turn away and run',()=>{
 for(const v of [0,1.93,-1.93,5.8]){
  const f=fixture()
  f.step(-1.93,187)
  const start=f.g.P
  f.step(Math.abs(v),v?145:600,v<0||v>2?180:0)
  if(!v)assert.ok(Math.abs(start-f.g.P-20)<2)
  if(v===1.93)assert.equal(f.g.P,0)
  assert.equal(f.events.some(e=>e.type==='charge'),v>2)
 }
})
test('an obstruction, sidestep or change in floor during wind-up prevents contact',()=>{
 for(const mode of ['solid','step','floor']){
  const f=fixture()
  f.step(-1.93,255);f.step(0,68)
  assert.equal(f.g.phase,'strike')
  if(mode==='solid')f.block()
  else if(mode==='step')f.p.x=2
  else f.p.y=.81
  f.step(0,50)
  assert.equal(f.hits(),0);assert.equal(f.g.phase,'standoff')
 }
})
test('a sprint that accelerates through a walk gets a single running response',()=>{
 const f=fixture()
 f.step(-1.93,187)
 f.step(1,7,180)
 f.step(3,1,180)
 assert.equal(f.g.phase,'charge')
 assert.equal(f.events.filter(v=>v.type==='charge').length,1)
})
test('a blocked charge stops at the obstruction and respects cooldown',()=>{
 const f=fixture()
 f.step(-1.93,255)
 const z=f.a.z
 f.block();f.step(0,150)
 assert.equal(f.a.z,z)
 assert.equal(f.hits(),0)
 assert.equal(f.events.filter(v=>v.type==='charge').length,1)
})
