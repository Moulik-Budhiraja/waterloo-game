import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from './world.mjs'
import {Controller} from '../src/things/junction-control-and-signal-timing/index.ts'
import {compile,heads,revision,site} from '../src/things/junction-control-and-signal-timing/plan.ts'
import {amber,initial,advance} from '../src/things/junction-control-and-signal-timing/fixed.ts'
import {contacts,road,ticket} from '../src/things/junction-control-and-signal-timing/adapters.ts'
import {Traffic} from '../src/traffic.ts'
import {Walker} from '../src/physics.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {search} from '../src/things/navigation/search.ts'
import {paged} from '../src/things/navigation/paged.ts'
import {partition} from '../tools/things/navigation/pack.mjs'
const plan=compile(data),epoch=Date.parse('2026-10-06T13:00:00-04:00')
const cross='cross:1356',main='stop:9:4',side='stop:17:1'
const newCase=(g=0)=>{
 const c=new Controller(plan,epoch,0)
 c.reset(epoch,g)
 return c
}
const at=(c,ms)=>c.step((epoch+ms-c.phase.instant)/1000)
const ask=(c,id=cross,name='7')=>ticket(c,id,name,'test')
const near=(a,b)=>assert(Math.abs(a-b)<.000001,a+' != '+b)
test('1. both orientations, remote/via fragment and legacy regression',async()=>{
 const c=newCase(),edges=[...partition(data.streets,data.streetPlan.signals).values()].flat().filter(e=>e.gate===cross)
 const point=([x,z])=>({x,z,support:'ground'})
 assert.equal(edges.length,2)
 assert.ok(c.call(cross,ask(c)))
 const windows={[cross]:c.window(cross,0)}
 for(const reverse of [false,true]){
  const [start,goal]=(reverse?data.streets[1356].p.slice().reverse():data.streets[1356].p).map(point)
  const r={actor:'7',trip:'unit',start,goal,profile:{mode:'walk',pace:1.25},departure:0}
  const waits=q=>q.sections.map(e=>e.wait)
  assert.deepEqual(waits(search(edges,r)),[27,0])
  assert.deepEqual(waits(search(edges,r,[cross])),[0,0])
  for(const via of [[],[point(edges[0].b)]]){
   const q={...r,via}
   const live=search(edges,q,[cross],windows)
   assert.deepEqual(waits(live),[44,0])
   assert.equal(live.unknownWait,false)
   assert.deepEqual(waits(await paged(q,async()=>({edges,ports:{}}),[cross],windows)),[44,0])
  }
  assert.deepEqual(waits(search(edges,{...r,departure:54},[cross],windows)),[70,0])
 }
 assert.equal(c.forecast(cross,epoch,{mode:'walk'}).wait,44)
 assert.equal(c.stats().queued,1)
 assert.equal(c.aspect(cross,'ride').status,'unknown')
 assert.equal(c.aspect('bike:missing','ride').allowed,false)
 assert.equal(c.controllerAt('not a site').status,'unknown')
 assert.equal(c.controllerAt(site,epoch+1).status,'stale')
})
test('1. aspects, digits, conflict after the quote, bike stays on its lane',()=>{
 const c=newCase(),walker=ask(c),car=ask(c,main)
 c.call(cross,walker);c.call(cross,walker)
 assert.equal(c.stats().queued,1)
 for(const [ms,a,b,walk,digits] of [
  [37999,'green','red'],[38000,'amber','red'],[41999,'amber','red'],[42000,'red','red'],
  [43000,'red','red'],[43999,'red','red'],[44000,'red','green','walk'],[45000,'red','green','walk'],
  [53999,'red','green','walk'],[54000,'red','green','flash',12],[54500,'red','green','flash',12],
  [65999,'red','green','flash',1],[66000,'red','green'],[74000,'red','amber'],[78000,'red','red'],[80000,'green','red']]){
  at(c,ms)
  if(ms===44000)c.observe(car,main,true)
  if(ms===45000)c.observe(car,main,false)
  const r=c.aspect(cross,'walk'),v=c.controllerAt()
  assert.deepEqual([v.A,v.B,r.walk,r.digits],[a,b,walk??'hand',digits??null])
  if(ms===54500)assert.equal(r.lit,false)
  assert.equal(c.requestEntry(walker,cross,true),walk==='walk'&&ms!==44000)
  assert.equal(c.aspect(side,'ride').bicycle,b)
  if([43000,45000].includes(ms))assert.equal(c.requestEntry({...ask(c,side),role:'ride'},side,true),ms===45000)
  assert.equal(c.permit(main,0,0),a==='green')
 }
 assert.equal(heads.length,8)
})
test('2. a cancelled crossing holds all red through actual rear clearance',()=>{
 const c=newCase(1),t=ask(c),events=[]
 c.on('*',e=>events.push(e.event))
 c.call(cross,t);at(c,9000);assert.ok(c.requestEntry(t,cross,true))
 c.observe(t,cross,true);at(c,10000)
 assert.equal(c.requestEntry(ask(c,cross,'8'),cross,true),false)
 at(c,11000);c.withdraw(t)
 at(c,36000);assert.equal(c.controllerAt().A,'red')
 at(c,52939);assert.equal(c.permit(main,0,0),false)
 at(c,52940);c.observe(t,cross,false);c.observe(t,cross,false)
 assert.equal(c.permit(main,0,0),true)
 assert.deepEqual(events.filter(s=>['entered','cleared'].includes(s)),['entered','cleared'])
 assert.equal(c.observe({...t,support:'bridge'},cross,true),false)
 assert.equal(c.observe({...t,revision:revision-1},cross,true),false)
 c.reset(epoch,0)
 assert.equal(c.call(cross,t),false)
 assert.equal(c.stats().occupied,0)
 const u=ask(c)
 c.call(cross,u);at(c,8000);c.withdraw(u);at(c,44000)
 assert.equal(c.aspect(cross,'walk').walk,'hand')
})
test('3. actual Traffic holds both directions on green until an exit is free',()=>{
 const t=new Traffic(phys,13,2),p=new Walker()
 Object.assign(p,{x:430,z:-208,y:8.69})
 t.rng=()=>0
 for(const l of t.lanes)l.entering=Infinity
 for(const [i,start] of [[9,868.434],[10,1849.335931056835]]){
  const c=newCase(1),id='stop:'+i+':'+(i===9?4:5)
  t.signals=road(c);t.cars.length=0;t.cells.cells.clear()
  const d=t.spawn(t.lanes[i],start)
  Object.assign(d,{velocity:0,turn:undefined,acceleration:1.5,ratio:1})
  c.setExit(id,false)
  for(let k=0;k<=46*60;k++){
   at(c,Math.round(k*1000/60))
   if(k===36*60)assert.equal(c.aspect(id,'drive').circle,'green')
   if(k===37*60)c.setExit(id,true)
   const prior=d.s
   t.advance(1/60,k/60,p,{closed:()=>false})
   if(k<37*60)assert.equal(d.s,start)
   if(k===37*60)near(d.s-start,1.5/3600)
   assert.ok(d.s>=prior)
  }
  assert.ok(d.s>start+40)
  assert.equal(c.stats().occupied,0)
 }
 assert.deepEqual([[7.029,7.62,1.084],[7.03,7.62,1.084],[0,0,4],[0,7.62,.084]].map(q=>amber(...q)),[true,false,false,false])
})
test('clock transactions skip idle rounds, never publish a preview or a failed commit',()=>{
 const clock=createClock(epoch),c=newCase(),off=c.bind(clock)
 const skip={owner:'unit',id:'1',durationMs:44000,reason:'test'}
 clock.preview(skip);assert.equal(c.phase.instant,epoch)
 const bad=clock.participate('zz',{snapshot:()=>({}),nextBoundary:()=>null,advance(){},reduce(){},validate(){},commit(){throw Error('no')},restore(){}})
 assert.equal(clock.skip(skip).status,'failed')
 assert.equal(c.phase.instant,epoch);bad()
 clock.skip(skip);clock.skip(skip);assert.equal(c.phase.instant,epoch+44000)
 for(let i=0;i<60;i++)clock.step(1/60)
 assert.equal(c.phase.instant,epoch+45000)
 off();off();clock.stop()
 const p=initial(epoch,0)
 advance(p,epoch+800000,[])
 assert.equal(p.start,epoch+800000)
})
test('additional arms, a latched button, a withdrawn waiting ticket, and the turning driver',()=>{
 const c=newCase()
 const minor='cross:2923',other='cross:2922'
 c.call(minor,ask(c,minor))
 assert.equal(c.permit(main,0,0,false),true)
 assert.equal(c.permit(main,0,0,true),false)
 const latch=ask(c,other,'button'),waiting=ask(c,other,'walker')
 c.call(other,latch,'button');c.call(other,waiting)
 assert.equal(c.withdraw(latch),false)
 assert.equal(c.withdraw(waiting),true)
 assert.equal(c.stats().queued,1)
 at(c,22000);assert.equal(c.permit(main,0,0,true),true)
 at(c,44000)
 assert.equal(c.aspect(other,'walk').walk,'walk')
 assert.equal(c.aspect(cross,'walk').walk,'hand')
 assert.equal(c.permit(side,0,0),false)
 at(c,65000);assert.equal(c.permit(side,0,0),true)
 assert.equal(c.stats().queued,0)
})
test('a grant expires without contact, while a confirmed body survives withdrawal',()=>{
 const c=newCase(1),t=ask(c),pose={movement:cross}
 c.call(cross,t)
 assert(c.requestEntry(t,cross,true))
 at(c,1)
 assert(!c.acknowledge(t,'entered',pose,c.tick))
 assert(c.requestEntry(t,cross,true))
 c.withdraw(t)
 assert(!c.acknowledge(t,'entered',pose,c.tick))
 assert(c.requestEntry(t,cross,true))
 assert(c.acknowledge(t,'entered',pose,c.tick))
 c.withdraw(t)
 assert.equal(c.stats().occupied,1)
 assert(c.acknowledge(t,'cleared',pose,c.tick))
 assert.equal(c.stats().occupied,0)
})
test('projection settlement and manual play each count movement only once',()=>{
 const c=newCase(),clock=createClock(epoch),off=c.bind(clock)
 c.projection({from:45000,to:135000});c.projection({from:135000,to:135000})
 assert.equal(c.phase.instant,epoch+90000)
 clock.skip({owner:'test',reason:'duty',id:'1',durationMs:90000})
 c.projection()
 assert.equal(c.phase.instant,epoch+90000)
 for(let i=0;i<60;i++)c.step(1/60)
 for(let i=0;i<60;i++)clock.step(1/60)
 assert.equal(c.phase.instant,epoch+92000)
 off();clock.stop()
})
test('ground sweep, isolated deck five metres higher and driver backing out',()=>{
 const c=newCase(),events=[]
 c.on('*',e=>events.push(e.event))
 const player={x:471.516351,z:-238.060138,y:15,height:1.74}
 const ctx={player,physics:{},plan:{floor:()=>10}}
 const probe=contacts(ctx,c)
 probe()
 assert.equal(c.stats().occupied,0)
 player.y=10;probe();probe()
 assert.equal(c.stats().occupied,1);assert(!c.permit(main,0,0))
 assert.equal(events.filter(e=>e==='violation').length,1)
 player.x=430;probe()
 assert(c.permit(main,0,0))
 const t=new Traffic(phys,13,2,true),lane=t.lanes[9]
 const car=contacts(ctx,c,t),a=lane.headings[lane.find(874.3)]
 const place=s=>{
  const [x,z]=lane.at(s)
  t.playerCar={x,z,a,y:10,body:0}
  car()
 }
 place(871);assert.equal(c.stats().occupied,0)
 place(872);assert.equal(c.stats().occupied,1)
 place(871);assert.equal(c.stats().occupied,0)
})
test('missed selection holds for the next window and an illegal rider never gets a walk',()=>{
 const c=newCase(1),t=ask(c)
 at(c,1000);c.call(cross,t)
 assert.equal(c.forecast(cross,epoch+1000,{mode:'walk'}).wait,79)
 assert.equal(c.requestEntry(t,cross,true),false)
 at(c,80000);assert.equal(c.requestEntry(t,cross,true),true)
 assert.equal(c.requestEntry({...t,role:'ride'},cross,true),false)
})
test('the amber gate uses the bound lamp and actual remaining time',()=>{
 const c=newCase()
 at(c,40916)
 assert.equal(c.aspect(main,'drive').circle,'amber')
 assert(c.permit(main,7.029,7.62))
 assert(!c.permit(main,7.03,7.62));assert(!c.permit(main,0,0))
 at(c,41916);assert(!c.permit(main,0,7.62))
})
