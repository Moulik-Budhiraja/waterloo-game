import assert from 'node:assert/strict'
import test from 'node:test'
import {CitySimulation} from '../../../src/things/offscreen-city-simulation/index.ts'
import {accepts} from '../../../src/things/offscreen-city-simulation/save.ts'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {search} from '../../../src/things/navigation/search.ts'
import {Cursor} from '../../../src/things/navigation/cursor.ts'
import {avenue} from './audit.mjs'

const epoch=Date.parse('2026-12-19T15:00:00Z')
const {edges,start,goal}=avenue([[-10,0],[0,0],[10,0]])
const unit={id:'u',vehicle:'car',kind:'police',crew:['driver'],passengers:['rider'],load:['parcel'],
 seats:2,capacity:1,profile:{mode:'drive',pace:5},pose:start,wheelRadius:.35}
const order={id:'o',unit:'u',owner:'Region',issued:epoch,earliest:epoch,sequence:1,generation:1,
 priority:1,calls:[{id:'c',pose:goal}]}
const motion=(ms,m,tick=ms)=>({metres:m,instant:epoch+ms,tick,speed:3,brake:.7,braking:true,
 wheel:-1.22,pose:{...start,x:m-10},yaw:-1.5})
async function fixture(t,options={}){
 const clock=createClock(options.epoch??epoch),events=[],bodies=new Set(),log=[]
 const gate={open:options.open??true},entry={clear:true}
 let layer,notice,report,driver
 const listeners=new Map()
 const world={register(p){layer=p;return ()=>{layer=undefined}},
  on(k,fn){listeners.set(k,fn);return ()=>listeners.delete(k)}}
 const nav={elapsed:0,available:()=>true,on(_,fn){notice=fn;return ()=>{notice=undefined}},
  plan(r){return {generation:1,status:'ready',result:Promise.resolve(search(options.edges??edges,r))}},
  cursor:(id,p,r)=>new Cursor(id,p,r.metres,r.seconds),cancel(){}}
 const live={clear:()=>entry.clear,stageLive:(g,s)=>{
  log.push(['stage',g.state.metres])
  const b={publish(g){log.push(['publish',g.state.metres]);bodies.add(b);driver=g},
   refresh(g){driver=g},dispose(){log.push(['dispose']);bodies.delete(b)}}
  return options.stage?options.stage(b,s):b
 },snapshotLive(){return report},releaseLive(){log.push(['leave']);options.release?.()}}
 const city=new CitySimulation(clock,nav,world,options)
 t.after(()=>{city.stop();clock.stop()})
 const remove=city.registerOperator('Region',{source:'s',coverage:[],generation:1,units:[unit]},{...live,gate:()=>gate})
 city.on('*',e=>events.push(e))
 if(!options.saved)city.submit(order)
 await city.drain()
 const state=()=>city.unit('u')
 const skip=ms=>clock.skip({owner:'test',id:String(ms),untilMs:epoch+ms,reason:'wait'})
 function tick(ms,q){
  report=q;city.beforePhysics()
  const dt=(epoch+ms-clock.now().instant)/1000
  const r=clock.step(dt)
  assert.notEqual(r?.status,'failed',r?.error)
  city.update({tick:ms,dt,elapsed:ms/1000})
 }
 function page(key,publish=true){
  const b=layer.stage({key},new AbortController().signal)
  if(publish){b.publish();city.safePoint()}
  return b
 }
 const signal=open=>{gate.open=open;city.recheck('signal')}
 return {state,skip,tick,page,city,clock,log,entry,events,bodies,signal,remove,listeners,driver:()=>driver,
  change:()=>notice({actor:'u',generation:1}),names:()=>events.map(e=>e.event)}
}

test('adjacent pages share one group, stale preparation and late rejection are harmless',async t=>{
 const a=Promise.withResolvers(),b=Promise.withResolvers()
 let n=0
 const f=await fixture(t,{stage:body=>{
  if(++n===1)return a.promise.then(()=>body)
  if(n===2)throw Error('reject')
  if(n===3)return b.promise
  return body
 }})
 const one=f.page('-1_0')
 one.rollback();f.city.safePoint()
 f.page('-1_0')
 assert.equal(f.city.stats().transfers.failed,1)
 f.city.retryLive('u')
 f.city.stop();f.city.stop()
 a.resolve();b.reject(Error('late'))
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(f.bodies.size,0);assert.equal(f.listeners.size,0)
 assert.equal(f.log.filter(x=>x[0]==='dispose').length,1)
 assert.deepEqual(f.names(),['assigned','departed'])
})
test('a hidden stage cannot publish, two interested pages retain one pinned driver through departure',async t=>{
 const f=await fixture(t)
 const page=f.page('-1_0',false)
 assert.equal(f.bodies.size,0)
 page.publish();f.city.safePoint()
 f.tick(2000,{...motion(2000,9),pinned:true})
 const adjacent=f.page('0_0')
 assert.equal(f.bodies.size,1)
 page.dispose();f.city.safePoint()
 assert.equal(f.state().authority,'live')
 adjacent.dispose();f.city.safePoint()
 assert.equal(f.state().authority,'live')
 f.tick(2100,motion(2100,9))
 assert.equal(f.state().authority,'remote');assert.equal(f.bodies.size,0)
 assert.equal(f.state().speed,3)
 assert.equal(f.state().motion.wheel,-1.22)
 assert.equal(f.names().filter(e=>e==='ownershipChanged').length,2)
})
test('live physics alone confirms progress and arrival, rejecting stale ticks, deviations and repeats',async t=>{
 const f=await fixture(t)
 f.page('-1_0');f.page('0_0')
 f.tick(1000,motion(1000,2))
 assert.equal(f.state().metres,2)
 f.tick(1500,undefined)
 assert.equal(f.state().metres,2)
 const ok=r=>f.city.progress('u',1,r)
 assert(!ok(motion(1500,3,1000)))
 assert(!ok({...motion(1500,3),pose:start}))
 assert(!ok(motion(1500,1)))
 assert(!ok(motion(1501,3)))
 assert(!f.city.progress('u',2,motion(1500,3)))
 f.tick(3000,motion(3000,10))
 assert.equal(f.city.stats().reservations,1)
 f.tick(5200,{...motion(5200,20),speed:0})
 assert.equal(f.state().status,'arrived')
 assert(!ok(motion(5200,20,5201)))
 assert.equal(f.names().filter(e=>e==='arrived').length,1)
 const restored=await fixture(t,{saved:f.city.save(),epoch:epoch+5200})
 restored.city.submit(order)
 assert.deepEqual(restored.events,[])
})
test('last live interest ends at 865 m, reload preserves the occupied signal and exact remaining travel',async t=>{
 const f=await fixture(t,{open:false})
 f.skip(2000)
 const page=f.page('0_0')
 assert.equal(f.state().gate,'signal')
 assert.deepEqual(f.driver().unit,unit)
 f.skip(5000);f.signal(true)
 f.tick(6000,motion(6000,15))
 page.dispose();f.city.safePoint()
 assert.equal(f.state().lane,865)
 const saved=f.city.save()
 assert(accepts(saved));assert.deepEqual(f.state().occupied,['signal'])
 const g=await fixture(t,{epoch:epoch+6000,saved,open:false})
 assert.equal(g.state().lane,865)
 assert.equal(g.state().speed,3)
 assert.equal(g.state().motion.wheel,-1.22)
 assert.equal(g.city.stats().reservations,1)
 g.skip(6999);assert.equal(g.state().status,'moving')
 g.skip(7000);assert.equal(g.state().lane,870)
 assert.deepEqual(g.names(),['arrived','released'])
 assert.equal(g.city.stats().reservations,0)
})
test('live cancellation inside a signal survives reload, clears once and never arrives',async t=>{
 const f=await fixture(t)
 f.page('0_0');f.skip(2500)
 assert(f.city.cancel('Region','o',1))
 const g=await fixture(t,{epoch:epoch+2500,saved:f.city.save()})
 g.skip(4000)
 assert.deepEqual(g.names(),['cancelled','released'])
 assert.equal(g.city.stats().reservations,0)
})
test('live skip rolls back failed commitment and preview, then reconciles one body',async t=>{
 const f=await fixture(t)
 f.page('-1_0');f.page('0_0')
 const saved=f.city.save()
 const r=f.clock.preview({owner:'preview',id:'1',reason:'wait',durationMs:4000})
 assert.equal(r.status,'complete')
 assert.deepEqual(f.city.save(),saved)
 const remove=f.clock.participate('zz',{snapshot(){return {}},advance(){},nextBoundary(){},reduce(){},
  validate(){},commit(){throw Error('fault')},restore(){}})
 assert.equal(f.skip(3000).status,'failed')
 assert.deepEqual(f.city.save(),saved);assert.equal(f.driver().state.metres,0)
 remove();f.skip(3000)
 assert.equal(f.driver().state.metres,15)
 assert.equal(f.bodies.size,1)
})
test('a body is prepared and transferred before its centre reaches the page',async t=>{
 const f=await fixture(t)
 f.page('0_0')
 f.skip(1400)
 assert.equal(f.state().authority,'remote')
 f.skip(1600)
 assert.equal(f.state().authority,'live')
 assert(f.state().pose.x<0)
 assert.equal(f.bodies.size,1)
})
test('point probe with an occupied entry holds at the last clear millisecond and resumes without drift',async t=>{
 const f=await fixture(t,{pointProbe:true})
 f.page('0_0');f.entry.clear=false
 f.skip(1999);assert.equal(f.state().authority,'remote')
 assert.equal(f.skip(2000).status,'interrupted')
 f.skip(3999);assert(Math.abs(f.state().metres-9.995)<1e-9)
 assert.equal(f.bodies.size,0)
 f.entry.clear=true;f.city.safePoint()
 f.skip(4000);assert.equal(f.state().authority,'live')
 f.skip(6000);assert.equal(f.state().status,'arrived')
})

test('a saved trailing bumper clears on distance even after the gated edge fell behind',async t=>{
 const route=[edges[0],{...edges[1],end:865,b:[5,0]},
  {...edges[0],id:'after',start:865,end:870,a:[5,0],b:[10,0]}]
 const f=await fixture(t,{edges:route})
 f.skip(3200)
 assert.deepEqual(f.state().occupied,['signal'])
 const saved=f.city.save()
 assert(accepts(saved))
 const bad=structuredClone(saved)
 bad.owners[0].units[0].state.clearance[0][1]=0
 assert(!accepts(bad))
 const g=await fixture(t,{edges:route,epoch:epoch+3200,saved})
 assert(g.city.cancel('Region','o',g.state().revision))
 g.skip(3473);assert.equal(g.city.stats().reservations,1)
 g.skip(3474);assert.equal(g.city.stats().reservations,0)
 assert(Math.abs(g.state().metres-17.368)<1e-9)
 assert.deepEqual(g.names(),['cancelled','released'])
})
test('losing interest and re-entering rejects the old writer even with a newer tick',async t=>{
 const f=await fixture(t)
 const page=f.page('-1_0')
 const revision=f.state().revision
 f.tick(500,motion(500,1))
 page.dispose();f.city.safePoint();f.page('-1_0')
 assert(!f.city.progress('u',revision,motion(500,2,501)))
 assert.equal(f.state().metres,1)
})
test('waiting for a prepared body keeps the outgoing writer at the last safe approach',async t=>{
 const wait=Promise.withResolvers()
 const f=await fixture(t,{pointProbe:true,stage:body=>wait.promise.then(()=>body)})
 f.page('0_0')
 f.tick(2000)
 assert.equal(f.state().authority,'remote')
 assert.equal(f.bodies.size,0)
 assert(Math.abs(f.state().metres-9.995)<1e-9)
 f.tick(2500)
 wait.resolve();await f.city.drain()
 f.tick(2501)
 assert.equal(f.state().authority,'live')
 assert.equal(f.bodies.size,1)
 assert.equal(f.state().metres,10)
})
test('a denied gate rejects the entire live sweep, then accepts the exact holding point',async t=>{
 const f=await fixture(t,{open:false})
 f.page('-1_0');f.page('0_0')
 f.tick(2200,motion(2200,11))
 assert.equal(f.state().metres,0)
 assert(!f.names().includes('waiting'))
 f.tick(2300,{...motion(2300,10),speed:0})
 assert.equal(f.state().gate,'signal')
 assert.equal(f.city.stats().reservations,0)
 f.signal(true)
 f.tick(3000,motion(3000,12))
 assert.equal(f.state().metres,12)
 assert.equal(f.city.stats().reservations,1)
})

test('a controller clearing a gate mid-step releases at the confirmed final pose without arriving',async t=>{
 const f=await fixture(t,{edges:[edges[0],{...edges[1],end:865,b:[5,0]},
  {...edges[0],id:'after',start:865,end:870,a:[5,0],b:[10,0]}]})
 f.page('-1_0');f.page('0_0')
 f.tick(3000,motion(3000,15))
 assert(f.city.cancel('Region','o',f.state().revision))
 f.tick(3500,motion(3500,17.5))
 assert.equal(f.state().status,'idle')
 assert.equal(f.state().metres,17.5)
 assert.equal(f.events.at(-1).metres,17.5)
 assert.equal(f.city.stats().reservations,0)
 assert(!f.names().includes('arrived'))
})
test('a pinned vehicle interrupts a skip before any movement or remote takeover',async t=>{
 const f=await fixture(t)
 const page=f.page('-1_0')
 f.tick(500,{...motion(500,1),pinned:true})
 page.dispose();f.city.safePoint()
 const preview=f.clock.preview({owner:'qa',id:'pin',durationMs:3600000,reason:'rest'})
 assert.equal(preview.reached,epoch+501)
 assert.equal(preview.status,'interrupted')
 assert.equal(f.state().authority,'live')
 assert.equal(f.skip(4000).reached,epoch+501)
 assert.equal(f.state().metres,1)
 f.tick(600,motion(600,1))
 assert.equal(f.state().authority,'remote')
})

test('late preparation publishes the latest group, even after a frozen page rollback',async t=>{
 const delayed=Promise.withResolvers()
 const f=await fixture(t,{stage:body=>delayed.promise.then(()=>body)})
 const batch=f.page('-1_0',false)
 batch.publish();batch.rollback()
 f.city.safePoint()
 assert.equal(f.bodies.size,0);assert.equal(f.state().authority,'remote')
 f.page('-1_0')
 f.skip(500)
 delayed.resolve()
 await f.city.drain()
 assert.equal(f.state().authority,'live')
 assert.equal(f.driver().state.metres,2.5)
 assert.equal(f.bodies.size,1)
 assert.equal(f.city.stats().transfers.discarded,1)
 assert.deepEqual(f.names(),['assigned','departed','ownershipChanged'])
})
