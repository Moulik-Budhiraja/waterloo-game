import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compile,west,revision} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import {Controller} from '../../../src/things/junction-control-and-signal-timing/index.ts'
import {ticket,road} from '../../../src/things/junction-control-and-signal-timing/adapters.ts'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {sweep,stopPassed,turnAllowed,leftKind} from '../../../src/things/junction-control-and-signal-timing/turns.ts'
import {changeTime,offsetMs,recovery,initial,advance,period} from '../../../src/things/junction-control-and-signal-timing/fixed.ts'
import {accepts} from '../../../src/things/junction-control-and-signal-timing/storage.ts'
import data from '../../../public/assets/campus.json' with {type:'json'}

const epoch=Date.parse('2026-10-06T13:00:00-04:00'),p=compile(data),w=compile(data,west)
const main=p.roads[1],side=p.roads[4],cross=p.walks[0]
const make=(plan=p,settings={mode:plan.mode},start=epoch)=>{
 const c=new Controller(plan,start,0)
 c.reset(start,0,false,settings)
 return c
}
const person=(c,id,name='1')=>ticket(c,id,name,'test')
const at=(c,t)=>c.step((epoch+t-c.phase.instant)/1000)
const call=(c,nose=12,bike=false)=>c.detect({...person(c,side),role:bike?'ride':'drive'},side,
 nose===null?null:{nose,length:bike?1.8:4.736})
const aspects=c=>[c.controllerAt().A,c.controllerAt().B]
test('4. semi, full, rain, withdrawal, inclusive detection and bicycle',()=>{
 for(const [mode,peak,onset] of [['semi',false,44000],['semi',true,56000],['full',false,14000]]){
  for(const [nose,withdraw,bike] of [[null],[12],[12.001],[12,true],[12,false,true]]){
   const c=make(p,{mode,peak})
   at(c,1000)
   if(nose!==null)assert.equal(call(c,nose,bike),nose===12)
   if(withdraw){at(c,2000);call(c,null)}
   if(nose!==12||withdraw){
    at(c,70000);assert.deepEqual(aspects(c),['green','red']);assert.equal(c.phase.start,epoch)
    continue
   }
   at(c,onset-1);assert.deepEqual(aspects(c),['red','red'])
   at(c,onset);assert.equal(c.stats().queued,1);call(c,null,bike)
   assert.deepEqual(aspects(c),['red','green'])
   at(c,onset+8000)
   if(mode==='full'){assert.deepEqual(aspects(c),['red','green']);continue}
   assert.deepEqual(aspects(c),['red','amber'])
   at(c,onset+14000);assert.deepEqual(aspects(c),['green','red'])
  }
 }
})
test('4. gap expiry, rest, cancelled yellow, failed detector and conflicting body',()=>{
 for(const [last,duration] of [[0,8],[5,8],[6,9],[30,30]]){
  const c=make();call(c);at(c,44000+last*1000);call(c,null)
  at(c,44000+duration*1000)
  assert.equal(c.controllerAt().B,'amber')
 }
 const c=make()
 at(c,100000);call(c);assert.equal(c.controllerAt().A,'amber');call(c,null)
 at(c,105999);assert.deepEqual(aspects(c),['red','red'])
 at(c,106000);assert.equal(c.controllerAt().A,'green')
 const f=make(),sensor='detector:'+side
 f.fault(sensor,true,1);f.fault(sensor,true,1)
 for(const t of [44000,124000]){at(f,t);assert.equal(f.controllerAt().B,'green')}
 f.fault(sensor,false,2);at(f,250000);assert.equal(f.controllerAt().A,'green')
 assert.equal(f.phase.start,epoch+138000)
 const g=make();call(g);at(g,43000)
 g.observe(person(g,main),main,true);at(g,60000);assert.equal(g.controllerAt().B,'red')
 g.observe(person(g,main),main,false);assert.equal(g.controllerAt().B,'green')
})
test('4. swept contact, support, stationary arrival and a complete rear',()=>{
 const c=make()
 assert.deepEqual(sweep({previous:16,nose:-8,length:4,from:100},200),{present:false,hit:true,first:117,last:184})
 for(const t of [{direction:-1},{support:'bridge'},{role:'walk'},{owner:''},{generation:0}]){
  assert(!c.detect({...person(c,side),...t},side,{nose:0,length:4.736}))
 }
 assert(!c.detect(person(c,side),side,{nose:0,length:4.736,connected:false}))
 assert(call(c,-4.736));assert(!call(c,-4.737))
 assert.equal(c.stats().queued,0)
 const driver={id:71,lane:{index:17},half:2.368,s:data.drives[17].stops[1][0]-14.368},a=road(c)
 a.observe([driver]);assert.equal(c.stats().queued,1)
 driver.s-=.001;a.observe([driver]);assert.equal(c.stats().queued,0)
})
test('4. actual waiting ticket protects its complete floor after the vehicle leaves',()=>{
 const c=make()
 c.call(cross,person(c,cross));at(c,44000)
 assert.equal(c.aspect(cross,'walk').walk,'walk')
 at(c,65999);assert.equal(c.aspect(cross,'walk').digits,1)
 at(c,66000);assert.equal(c.controllerAt().B,'amber')
 const minor=p.walks[2]
 at(c,120000);c.call(minor,person(c,minor));assert.equal(c.aspect(minor,'walk').walk,'walk')
 at(c,130000);c.call(minor,person(c,minor,'2'));call(c)
 assert.equal(c.aspect(minor,'walk').walk,'flash')
 at(c,140000);assert.notEqual(c.aspect(minor,'walk').walk,'walk')
})
test('5. fixed rounds, speed classes, coordination and offset bounds',()=>{
 assert.deepEqual([50,60,60.001,70,70.001,80,null].map(changeTime),[4000,4000,4200,4200,4600,4600,4600])
 for(const speed of [0,-1,81,NaN])assert.throws(()=>changeTime(speed))
 for(const peak of [false,true])for(const speed of [50,80]){
  const a=initial(epoch,0,false,{peak,speed},w),round=(peak?100000:80000)+(speed===80?1200:0)
  assert.equal(period(a),round);advance(a,epoch+10*round,[]);assert.equal(a.start,a.instant)
 }
 assert.deepEqual([0,50,100].map(x=>offsetMs(80000,1,x)),[0,40000,0])
 assert.deepEqual([0,79,80].map(x=>offsetMs(80000,x)),[0,79000,0])
 for(const x of [-1,101,NaN])assert.throws(()=>offsetMs(80000,1,x))
 assert.deepEqual([0,1000,79000].map(x=>recovery(x,80000)),[0,1000,3000])
 const coordinated=make(w,{anchor:epoch+2000})
 at(coordinated,39999);assert.equal(coordinated.controllerAt().A,'green')
 at(coordinated,40000);assert.equal(coordinated.controllerAt().A,'amber')
 at(coordinated,82000);assert.equal(coordinated.phase.extension,0)
})
const yielding={route:true,clear:true,opposing:9,clearance:2}
test('5. independent channels, no invented turns or automatic red rights',()=>{
 const c=make(w)
 for(const [road,crossing] of w.channels){
  const id='channel:'+road,q={...yielding,kind:'channel'}
  assert(!c.turn(id,q));assert(c.turn(id,{...q,yield:true}))
  c.channel(crossing,true);assert(!c.turn(id,{...q,yield:true}))
  c.channel(crossing,false);assert(c.turn(id,{...q,yield:true}))
 }
 assert(!c.turn('channel:604',{...yielding,kind:'channel',yield:true}))
 const red={...yielding,kind:'right',redAllowed:true,stopped:true}
 assert(!make().turn(side,red));assert(c.turn(w.roads[4],red))
 for(const fail of [{stopped:false},{route:false},{rail:true},{banned:true},{clear:false},{opposing:3},{opposing:undefined}])
  assert(!c.turn(w.roads[4],{...red,...fail}))
 assert(turnAllowed({...yielding,kind:'split',circle:true}))
 assert.deepEqual([0,1,2].map(n=>leftKind(true,n)),['permissive','advance','protected'])
 assert.equal(leftKind(false,3),'permissive')
})
test('5. detached Westmount pocket, advance setback, protection, lead and permissive yield',()=>{
 for(const [kind,second,lead,through] of [['advance',true,0,9],['advance',false,0,0],['protected',false,0,11],['protected',false,5000,16]]){
  const id='test:left',c=make(w),a=w.roads[1],walk=w.walks[2]
  c.reset(epoch-36000,1,false,{lefts:[{id,group:0,kind}],lead})
  const front=person(c,a),back=person(c,a,'back'),opp=person(c,w.roads[2],'opp')
  c.detect(opp,w.roads[2],{nose:0,length:4.736})
  c.call(walk,person(c,walk,'walker'))
  assert.equal(c.detect(front,id,{nose:.59,length:4.736}),kind==='protected')
  if(second)assert(c.detect(back,id,{nose:7,length:4.736}))
  at(c,0);c.detect(front,id,null);c.detect(back,id,null)
  const turn=()=>c.turn(id,{...yielding,kind})
  if(through){
   assert(turn());assert(!c.permit(w.roads[2],0,0))
   at(c,4999);assert.equal(c.controllerAt().arrow,'green')
   at(c,5000);assert.equal(c.controllerAt().arrow,'amber');assert(!turn())
   at(c,kind==='protected'?9000:8000);assert.equal(c.controllerAt().arrow,'red')
   at(c,through*1000-lead-1);assert.equal(c.aspect(walk,'walk').walk,'hand')
   at(c,through*1000-lead);assert.equal(c.aspect(walk,'walk').walk,'walk')
   if(lead)assert(!c.permit(w.roads[2],0,0))
  }
  at(c,through*1000);assert(c.permit(w.roads[2],0,0));assert(!turn())
  at(c,through*1000+26000);assert.equal(turn(),kind==='advance')
 }
})
test('5. compatible protected pair, lag interlock, and incompatible movement order',()=>{
 const a={id:'a',group:0,kind:'protected',recall:true}
 assert.throws(()=>make(w,{lefts:[{...a,lag:true}]}))
 assert.throws(()=>make(w,{lefts:[a,a]}))
 const b={...a,id:'b'}
 const pair=make(w,{lefts:[{...a,compatible:['b']},{...b,compatible:['a']}]})
 assert.deepEqual(pair.controllerAt().arrowIds,['a','b'])
 const sequential=make(w,{lefts:[b,a]})
 assert.deepEqual(sequential.controllerAt().arrowIds,['a'])
 at(sequential,14000);assert.deepEqual(sequential.controllerAt().arrowIds,['b'])
 at(sequential,28000);assert.equal(sequential.controllerAt().A,'green')
 const lag=make(w,{lefts:[{...a,lag:true,opposingHeld:true}]})
 at(lag,44000);assert.equal(lag.controllerAt().arrow,'green');assert(!lag.permit(w.roads[1],0,0))
})
test('6. flash, dark, flash, all-red, continuous recovery, stale event and reload',()=>{
 for(const occupied of [false,true]){
  const c=make(w),driver=person(c,w.roads[0]),events=[]
  c.on('*',e=>events.push(e))
  at(c,1000);c.fault('cabinet',true,1);assert.equal(c.controllerAt().fault,'flash')
  at(c,2000);c.fault('power',true,1);assert.equal(c.controllerAt().A,'dark')
  at(c,3000);c.fault('power',false,2);assert.equal(c.controllerAt().fault,'flash')
  if(occupied)c.observe(driver,w.roads[0],true)
  const copy=make(w)
  copy.restore(JSON.parse(JSON.stringify(c.save())),true)
  for(const r of [c,copy]){
   at(r,4000);r.fault('cabinet',false,2);assert.deepEqual(aspects(r),['red','red'])
   assert(!r.fault('cabinet',false,1));assert(!r.fault('power',true,3,r.generation-1))
   if(occupied){at(r,7000);assert.equal(r.controllerAt().fault,'recovering');r.observe(driver,w.roads[0],false)}
   const t=occupied?9000:6000
   at(r,t-1);assert.deepEqual(aspects(r),['red','red'])
   at(r,t);assert.deepEqual(aspects(r),['green','red'])
  }
  assert.deepEqual(copy.save(),c.save())
  assert.equal(events.filter(e=>e.event==='phaseChanged'&&e.instant>epoch+4000).length,1)
 }
 const c=make(w)
 c.fault('signal',true,1);c.fault('signal',false,2);at(c,1999);c.fault('power',true,1)
 at(c,2000);c.fault('power',false,2);at(c,3999);assert(!c.permit(w.roads[0],0,0))
 at(c,4000);assert(c.permit(w.roads[0],0,0))
})
test('6. redundant vs required head and strict all-way stop dwell with loss of sight',()=>{
 const lenses=new Float32Array(20),c=new Controller(w,epoch,0,lenses)
 c.fault(w.heads[0].id,true,1);assert.equal(lenses[8],3);assert.equal(lenses[9],0)
 c.fault(w.heads[1].id,true,1);c.fault(w.heads[2].id,true,1)
 assert.equal(c.controllerAt().fault,'flash')
 for(const [priority,expect] of [[0,50],[1,88]]){
  const r=make(w);r.fault('power',true,1)
  let first=-1
  for(let i=0;i<100;i++){
   at(r,Math.round(i*1000/60))
   if(r.stopPermit('car',w.roads[0],0,0,priority,true)){first=i;break}
  }
  assert.equal(first,expect);assert(!r.stopPermit('car',w.roads[0],0,0,priority,false))
  assert(!r.stopPermit('car',w.roads[0],.45,0,priority,true))
  assert(!r.stopPermit('car',w.roads[0],0,0,priority,true))
 }
 assert(!stopPassed(0,0,.818,0));assert(!stopPassed(0,.3,2,0))
})
test('6. active page timeout, abort, stale results, atomic revision, restart with occupancy',async()=>{
 const c=make(w),id=w.roads[1],t=person(c,id)
 c.observe(t,id,true)
 let disposed=0
 const page=key=>({key,revision:revision+1,dispose(){disposed++}})
 const jobs=[]
 function stage(stalled=true,signal){
  return c.stagePlans({revision:revision+1,plan:{...w,revision:revision+1},keys:['0_2','-1_2'],
   load:key=>key==='-1_2'&&stalled?new Promise((resolve,reject)=>jobs.push({resolve,reject})):Promise.resolve(page(key))},signal)
 }
 const a=stage();await Promise.resolve()
 c.activeTime(44999);c.activeTime(0);assert.equal(c.stats().timers,1)
 c.activeTime(1);assert.equal(await a,'timeout')
 const abort=new AbortController(),b=stage(true,abort.signal);abort.abort()
 assert.equal(await b,'cancelled');assert.equal(await stage(false),'committed')
 jobs[0].resolve(page('-1_2'));jobs[1].reject(Error('late'))
 await Promise.resolve();assert.equal(disposed,5)
 assert.equal(c.stats().occupied,1);assert.equal(c.controllerAt().revision,revision+1)
 const record=c.save()
 c.stop();c.stop();assert.equal(c.stats().bindings,0)
 const next=make({...w,revision:revision+1});next.restore(record)
 assert.equal(next.stats().bindings,1);assert.equal(next.stats().occupied,1)
})
test('6. serializable records retain faults and occupancy, drop unconfirmed demand, reject damage',()=>{
 const c=make(),driver=person(c,main)
 c.observe(driver,main,true);call(c);c.call(cross,person(c,cross,'walk'))
 c.call(cross,person(c,cross,'button'),'button')
 c.fault('power',true,1)
 const save=JSON.parse(JSON.stringify({version:1,cursor:epoch,transaction:4,sites:[c.save(),make(w).save()]}))
 assert(accepts(save))
 const copy=make();copy.restore(save.sites[0])
 assert.equal(copy.stats().occupied,1);assert.equal(copy.stats().queued,1);assert.equal(copy.controllerAt().A,'dark')
 save.sites[0].phase.start='bad';assert(!accepts(save))
})
test('6. transactional skip, manual residual, normal clock, weekday holidays and band cutover',()=>{
 const a=make(),clock=createClock(epoch),off=a.bind(clock,true),r={owner:'test',id:'1',reason:'wait',durationMs:14400000}
 const before=a.save(),preview=clock.preview(r)
 assert.deepEqual(a.save(),before)
 const bad=clock.participate('zz',{snapshot:()=>({}),nextBoundary:()=>null,advance(){throw Error('rejected')},reduce(){},validate(){},commit(){},restore(){}})
 assert.equal(clock.skip(r).status,'failed');assert.deepEqual(a.save(),before);bad()
 assert.equal(clock.skip(r).status,'complete');clock.skip(r)
 assert.equal(preview.reached,epoch+r.durationMs);assert.equal(a.phase.instant,preview.reached)
 assert.equal(a.phase.bands-before.phase.bands,1);assert.equal(a.phase.start,before.phase.start);assert(a.phase.peak)
 off();clock.stop()
 const c=make(),live=createClock(epoch),release=c.bind(live)
 call(c)
 for(let i=0;i<60;i++)c.step(1/60)
 assert.equal(live.now().minuteOfDay,780);assert.equal(c.phase.instant,epoch+1000)
 for(let i=0;i<60;i++)live.step(1/60)
 assert.equal(c.phase.instant,epoch+2000)
 release();live.stop()
 for(const [date,peak] of [['06',true],['10',false],['12',false]]){
  const t=Date.parse('2026-10-'+date+'T15:59:59-04:00'),b=make(w,{},t),clock=createClock(t),remove=b.bind(clock)
  clock.step(1);assert(!b.phase.peak);assert.equal(b.phase.pending,peak)
  clock.step(79);assert.equal(b.phase.peak,peak)
  remove();clock.stop()
 }
})
test('6. pinned and advancing copies agree with the four-hour skip and retain a pending call through midnight',()=>{
 const skip=make(),continuous=make(),a=createClock(epoch),b=createClock(epoch)
 const off=skip.bind(a,true),release=continuous.bind(b,true)
 a.skip({owner:'scenario',id:'skip',durationMs:14400000,reason:'travel'})
 for(let i=0;i<240;i++)b.step(60)
 assert.deepEqual(continuous.phase,skip.phase)
 off();release();a.stop();b.stop()
 const t=Date.parse('2026-10-06T23:59:59-04:00'),late=make(p,{mode:'semi'},t)
 const clock=createClock(t),remove=late.bind(clock)
 call(late);clock.step(1)
 assert.equal(clock.now().minuteOfDay,0);assert.equal(late.phase.start,t)
 assert.equal(late.stats().queued,1);remove();clock.stop()
})
test('additional case: a peak change during a protected left does not retime the current sequence',()=>{
 const t=Date.parse('2026-10-06T15:59:58-04:00'),clock=createClock(t)
 const c=make(w,{lefts:[{id:'lag-test',kind:'protected',group:0,recall:true}]},t)
 const off=c.bind(clock)
 clock.step(8);assert.equal(c.controllerAt().arrow,'amber')
 clock.step(6);assert.equal(c.controllerAt().A,'green');assert(!c.phase.peak)
 clock.step(80);assert(c.phase.peak);assert.equal(c.controllerAt().arrow,'green')
 clock.step(12);assert.equal(c.controllerAt().arrow,'amber')
 off();clock.stop()
})
test('coordination progresses once from its commissioning reference, including over midnight',()=>{
 for(const [coordination,elapsed] of [[{source:79},79000],[{source:80},0],[{source:99,percent:50},40000],[{source:1,matched:29000},29000]]){
  const p=initial(epoch,0,false,{coordination},w)
  assert.equal(p.anchor,epoch-elapsed)
  advance(p,epoch+80000-elapsed,[])
  assert.equal(p.start,p.instant)
  assert.equal(p.extension,0)
 }
})
