import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from '../../../tests/world.mjs'
import {Walker,Bounds} from '../../../src/physics.ts'
import {Track,railCrossings} from '../../../src/rail-line.ts'
import {Lrv,positionAt} from '../../../src/transit.ts'
import {Traffic} from '../../../src/traffic.ts'
import {Controller} from '../../../src/things/junction-control-and-signal-timing/index.ts'
import {compile,installed} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import {caroline,bauer,columbia} from '../../../src/things/junction-control-and-signal-timing/layout.ts'
import {ticket,road} from '../../../src/things/junction-control-and-signal-timing/adapters.ts'
import {fleetGate} from '../../../src/things/junction-control-and-signal-timing/fleet.ts'
import {trainBridge} from '../../../src/things/junction-control-and-signal-timing/trains.ts'
import {overlapMs} from '../../../src/things/junction-control-and-signal-timing/rail.ts'

function setup(id=caroline){
 const c=new Controller(compile(data,id),0,0)
 c.reset(0,0)
 const at=t=>c.step((t-c.phase.instant)/1000)
 const train=(patch={})=>({owner:'live',kind:'ION',support:'track:1',direction:1,visit:0,run:'115',day:20804,
  crossing:c.plan.rail,generation:c.generation,revision:c.plan.revision,at:c.phase.instant,sequence:c.phase.instant,
  nose:5,rear:95,braking:2,clear:true,alarm:true,released:true,eta:15000,...patch})
 const read=()=>c.controllerAt()
 const send=patch=>c.requestRail(train(patch))
 function refresh(start=1,end=14,patch={}){
  for(let i=start;i<=end;i++){at(i*1000);assert(send(patch))}
 }
 return {c,at,train,read,send,refresh}
}
test('7. both directed sweeps preserve all minima, release by rear, then two red seconds',()=>{
 for(const direction of [1,-1]){
  const {c,at,send,read}=setup(),patch={direction,support:'track:'+direction}
  const t=new Track(data,phys.plan.terrain,direction===1)
  const cuts=railCrossings(t).filter(q=>q.signals)
  assert.equal(cuts.length,direction===1?2:1)
  assert.equal(+cuts[0].signalD.toFixed(6),direction===1?2797.892232:2791.766324)
  assert(Number.isFinite(t.sample(cuts[0].signalD).a))
  for(let i=1;i<=15;i++){
   at(i*1000-1)
   assert.equal(read().A,i<=8?'green':i<=12?'amber':'red')
   at(i*1000)
   assert(send({...patch,nose:i===15?0:15-i}))
   assert.equal(read().rail.proceed,i===14)
  }
  assert(read().rail.entered);at(24999);assert(c.railClosed())
  at(25000);assert(send({...patch,nose:-100,rear:-.001}))
  at(26999);assert(c.railClosed());at(27000);assert(!c.railClosed())
  assert.equal(read().B,'green')
 }
})
test('7. no departure, prediction boundaries, obstructions and stopped-short acknowledgement',()=>{
 const a=setup()
 a.at(1000)
 for(const patch of [{released:false},{kind:'bus'},{eta:21001},{eta:999},{support:'track:-1'}])assert(!a.send(patch))
 assert(a.send({eta:21000}));assert.equal(a.c.stats().queued,1)
 a.at(38000);assert.equal(a.read().A,'amber')
 assert.deepEqual([0,8000,9000].map(overlapMs),[0,8000,8000])
 const b=setup()
 b.refresh(1,12);b.at(13000);assert(b.send({clear:false}))
 b.at(14000);assert(!b.read().rail.proceed);assert.equal(b.read().B,'green')
 b.refresh(14,28,{eta:29000})
 assert(b.read().rail.proceed)
 const d=setup()
 d.refresh();d.at(14500);assert(d.send({action:'cancel'}));assert(!d.read().rail.proceed)
 d.at(17000);assert(d.c.railClosed())
 assert(!d.send({action:'stopped',braking:6}))
 assert(d.send({action:'stopped'}));d.at(18999);assert(d.c.railClosed());d.at(19000);assert.equal(d.read().B,'green')
})
test('7. a walk owns its full flash clearance before priority',()=>{
 const {c,read,at,refresh}=setup()
 const walk=c.plan.walks[0]
 c.phase.walkTimes[walk]=12000
 c.call(walk,ticket(c,walk,'test','test'))
 refresh(1,8);refresh(9,21,{eta:29000})
 at(21999);assert.equal(c.aspect(walk,'walk').digits,1)
 refresh(22,27,{eta:29000})
 at(27999);assert(!read().rail.proceed);at(28000);assert(read().rail.proceed)
})
test('7/8. simultaneous trains, fair intervening service, remote handoff, save and stale owner',()=>{
 const {c,at,train,read,send}=setup()
 const reverse={run:'206',direction:-1,support:'track:-1'}
 const road=c.plan.roads[2],d=ticket(c,road,'D','traffic')
 c.detect(d,road,{nose:2,length:4})
 const events=[]
 c.on('*',e=>events.push(e))
 for(let i=1;i<=14;i++){
  at(i*1000);assert(send(reverse));assert(send({}))
 }
 assert.match(read().rail.key,/115/)
 const reservation=read().rail.reservation
 at(15000);assert(send({nose:0}));assert(read().rail.entered)
 for(let i=16;i<25;i++){
  at(i*1000)
  assert(send({...reverse,eta:i*1000+1000}))
  if(i===20||i===24){
   const owner=i===20?'live':'remote',to=i===20?'remote':'live'
   const t=train({owner,nose:-10})
   assert(c.requestRail(t));assert(c.handoff(t,to))
   assert(!c.requestRail({...t,sequence:t.sequence+2,rear:-1}))
   assert.equal(read().rail.reservation,reservation)
  }
  if(i===21)c.restore(c.save(),true)
 }
 at(25000);assert(send({nose:-100,rear:-1}))
 for(let i=25;i<=63;i++){
  at(i*1000);assert(send({...reverse,eta:i*1000+1000,sequence:i*1000+1}))
  if(i>=27&&i<57)assert.equal(read().B,'green')
  if(i<63)assert(!read().rail.proceed)
 }
 assert(read().rail.proceed);assert.match(read().rail.key,/206/)
 assert.equal(events.filter(e=>e.event==='entered'&&e.movement==='rail:11').length,1)
 assert.equal(events.filter(e=>e.event==='cleared'&&e.movement==='rail:11').length,1)
})
test('extra: stalled, stale and failed cabinet never release an unconfirmed lock',()=>{
 const {c,at,read,send,refresh}=setup()
 refresh();at(16000);assert(!read().rail.proceed);assert(c.railClosed())
 at(17000);assert(send({nose:-1}));assert(read().rail.entered)
 c.fault('power',true,1);at(18000);c.fault('power',false,2)
 at(120000);assert(c.railClosed());assert.equal(read().A,'red')
 assert(send({nose:-100,rear:-1}));at(121999);assert(c.railClosed())
 at(124000);assert(!c.railClosed());assert.equal(read().A,'green')
})
test('7. real free-roam LRV movement through the directed sites, with an actual stop on red',()=>{
 for(const south of [true,false]){
  const path=new Track(data,phys.plan.terrain,south)
  const lrv=new Lrv(path,0),station=lrv.signals[11],p=new Walker(),barriers=new Bounds()
  const sites=[setup(),setup(bauer)]
  // Start on the real trajectory 70 m before the conflict. For the
  // reverse direction the start of the trajectory is already nearby.
  lrv.time=south?lrv.schedule.runs[2].start:0
  while(south&&(station-positionAt(lrv.schedule,lrv.time).d)>116)lrv.time+=1/60
  lrv.state=positionAt(lrv.schedule,lrv.time);lrv.poses=lrv.positions(lrv.state.d)
  const bridge=trainBridge({trains:[lrv]},sites.map(q=>q.c),()=>20804,()=>false)
  const times=[]
  for(const s of sites)s.c.on('*',e=>{if(['granted','entered','cleared'].includes(e.event))times.push([e.movement,e.event,e.instant])})
  let stopped=0
  for(let i=1;i<=75*60;i++){
   for(const s of sites)s.at(Math.round(i*1000/60))
   const before=lrv.time
   lrv.step(1/60,p,{},barriers,bridge.observe(lrv))
   bridge.observe(lrv,true)
   if(before===lrv.time)stopped++
   if(times.filter(q=>q[1]==='cleared').length===(south?2:1))break
  }
  console.log({south,stopped,times})
  if(south)assert(stopped>0)
  assert(times.find(t=>t[1]==="entered")[2]>=14000)
  for(const i of [11,12]){
   const events=times.filter(t=>t[0]==='rail:'+i)
   assert.deepEqual(events.map(t=>t[1]),south||i===11?['granted','entered','cleared']:[])
  }
  if(south)assert(times.find(t=>t[1]==='cleared')[2]<times.find(t=>t[0]==='rail:12'&&t[1]==='entered')[2])
 }
})
test('7. both earlier physical rail holds still veto a bound green',()=>{
 for(const [i,index,until] of [[36,5,10],[38,1,3]]){
  const {c,at}=setup()
  c.reset(0,i===36?0:1)
  const t=new Traffic(phys,13,2,true),p=new Walker()
  Object.assign(p,{x:1349.6,z:640.77,y:-6.9})
  t.cars.length=0;t.cells.cells.clear();t.rng=()=>0;t.signals=road(c,t)
  for(const lane of t.lanes)lane.entering=Infinity
  const l=t.lanes[i],start=Math.min(...[index,index-1].map(k=>Math.min(l.line.stops[k][0]-2.958,(l.entries[k]??Infinity)-.8)))
  const d=t.spawn(l,start)
  Object.assign(d,{velocity:0,acceleration:1.5,priority:0,ratio:1,turn:undefined})
  for(let j=1;j<=until*60;j++){
   at(Math.round(j*1000/60));t.advance(1/60,j/60,p,{closed:k=>k===11&&j<until*60})
   if(j<until*60)assert.equal(d.s,start)
  }
  assert(Math.abs(d.s-start-1.5/3600)<1e-7)
 }
})
test('Columbia scripted fleet uses the same gates, rejects amber and reports exit',()=>{
 const {c,at}=setup(columbia),gate=fleetGate(c)
 assert(!gate('stop:16:0',1));assert(gate('stop:0:2',1))
 gate('stop:0:2',-.1);at(44000);assert.equal(c.controllerAt().B,'red')
 gate('stop:0:2',-44);assert(gate('stop:16:0',1))
 at(74000);assert(!gate('stop:16:0',1))
})
test('detached camera probes reproduce all named boundary states without advancing the scene',async()=>{
 const {prepare3,cases3,verify3}=await import('./priority.mjs')
 const {controls}=await import('../../../src/things/junction-control-and-signal-timing/qa.ts')
 const {c}=setup()
 const j=controls({gfx:{junctionLens:{value:new Float32Array(198)}}},c,{},road(c))
 const trains=[true,false].map(d=>new Lrv(new Track(data,phys.plan.terrain,d),0))
 globalThis.window={};globalThis.frame=()=>({});globalThis.walk={junctionQA:{caroline:j},transit:{trains}}
 try{
  for(const [kind,times] of Object.entries(cases3)){
   prepare3({kind,when:0})
   for(const ms of [0,...times.flatMap(t=>[t*1000-1,t*1000])]){
    try{verify3(assert,kind,window.sample(ms))}
    catch(e){throw Error(kind+'/'+ms,{cause:e})}
   }
  }
 }finally{j.stop();delete globalThis.window;delete globalThis.frame;delete globalThis.walk}
})
test('extra: a dropped approach never releases a second intruding car, even after a skip',()=>{
 const {c,at,read,refresh,send}=setup()
 refresh();at(15000);assert(send({nose:-1}))
 const other={direction:-1,support:'track:-1',run:'206'}
 assert(send({...other,nose:-3}))
 at(25000);assert(send({nose:-100,rear:-1}));at(45000)
 assert(read().rail.entered);assert(c.railClosed())
 assert(send({...other,nose:-110,rear:-5}));at(46999);assert(c.railClosed())
 at(47000);assert(!c.railClosed())
})
test('lease renewed at two seconds, entry timeout, stopped short, then a new decision',()=>{
 const {c,at,read,refresh,send}=setup()
 refresh(1,14,{eta:21000})
 at(16000);assert(send({eta:23000}));assert(read().rail.proceed)
 for(let i=17;i<=26;i++){at(i*1000);assert(send({eta:i*1000+2000}))}
 assert.equal(read().rail.reason,'entry timeout');assert(c.railClosed())
 at(27000);assert(send({action:'stopped'}));at(29000);assert(!c.railClosed())
 refresh(29,43,{eta:44000})
 assert(read().rail.proceed);assert.equal(read().rail.reservation,2)
})
test('a riding link reads a traffic head even when WALK is absent, and a dismounted user waits',()=>{
 const {c}=setup(columbia),id='cross:1898'
 const d=ticket(c,id,'person','cycles')
 assert(!c.requestEntry(d,id,true))
 assert(c.requestEntry({...d,role:'ride'},id,true))
 assert(!c.call(id,{...d,role:'ride'}))
 const b=setup(bauer)
 assert.equal(b.c.aspect('cross:2063','ride').status,'unknown')
})
test('an unannounced train at a resting signal clears the hold and restarts service',()=>{
 const {c,at,read,send}=setup(bauer)
 c.reset(0,0,false,{mode:'semi'})
 at(45000);assert.equal(read().A,'green')
 assert(send({nose:-1,eta:null}));assert.equal(read().A,'red')
 at(70000);assert.equal(read().A,'red')
 assert(send({nose:-105,rear:-2,eta:null}))
 at(71999);assert.equal(read().A,'red')
 at(72000);assert.equal(read().A,'green');assert.equal(read().reason,'resting')
})
test('a riding forecast uses green duration and a pending train invalidates a fixed promise',()=>{
 const cycle=setup(columbia)
 assert.equal(cycle.c.forecast('cross:1898',15000,{mode:'ride'}).wait,0)
 const {c,at,send}=setup()
 at(1000);assert(send({}))
 const f=c.forecast(c.plan.roads[2],1000,{mode:'drive'})
 assert(f.unknownWait);assert.equal(f.wait,13)
})
test('a second train breaks an actuated rest only after unshortened road service',()=>{
 const {c,at,read,refresh,send}=setup()
 c.reset(0,0,false,{mode:'semi'})
 const id=c.plan.roads[0]
 c.detect(ticket(c,id,'D','traffic'),id,{nose:2,length:4})
 refresh();at(15000);assert(send({nose:0}))
 at(25000);assert(send({nose:-100,rear:-1}))
 at(27000);assert.equal(read().A,'green')
 for(let i=28;i<=71;i++){
  at(i*1000);assert(send({run:'206',direction:-1,support:'track:-1',eta:i*1000+1000}))
  if(i<65)assert.equal(read().A,'green')
  if(i<71)assert(!read().rail.proceed)
 }
 assert(read().rail.proceed)
})
