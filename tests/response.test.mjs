import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,site} from './world.mjs'
import {Walker} from '../src/physics.ts'
import {Traffic} from '../src/traffic.ts'
import {Lrv,timetable} from '../src/transit.ts'
import {Response,path,windowOpen,clear} from '../src/response.ts'
function setup(i=10,hz=24){
 const w=new Response(phys),p=new Walker(),t=new Traffic(phys,16,3)
 const rail={closed:()=>false,trains:site.tracks.flatMap(s=>[0,timetable(s).duration/2].map(k=>new Lrv(s,(s.south?1.56:9.855)+k)))}
 const go=([x,z])=>p.teleport(x,phys.height(x,z),z,0)
 go(path[i])
 function step(drive=true){
   const dt=1/hz
   p.elapsed+=dt
   for(const a of rail.trains)a.time+=dt
   if(drive)t.advance(dt,p.elapsed,p,rail)
   w.tick(dt,p,t,rail)
 }
 return {w,p,t,rail,go,step}
}
test('Gate alone is insufficient. Check both directions and the whole approach',()=>{
 const {rail}=setup()
 for(const a of rail.trains)a.time+=92
 assert.equal(windowOpen(rail),false)
 for(const a of rail.trains)a.time+=19
 assert.equal(windowOpen(rail),true)
 rail.closed=()=>true
 assert.equal(windowOpen(rail),false)
 const route=path.map(([x,z])=>({x,z}))
 for(const dir of [route,route.slice().reverse()])for(let i=1;i<dir.length;i++)assert(clear(phys,dir[i-1],dir[i],true))
})
test('Step back, leave and return without creating a call',()=>{
 const {go,w,p}=setup()
 go([44,-423]);assert.equal(w.act(p),undefined)
 go([0,0]);go(path[10]);assert.equal(w.offer(p)?.act,'push')
 assert.equal(w.cases[0].reports.length,0)
})
test('Conflicting report, interruption, assigned vehicle, arrest and release',()=>{
 const {w,p,t,go,step,rail}=setup()
 const c=w.cases[0]
 assert.equal(w.act(p),'push');assert.equal(c.holder,c.owner)
 assert.equal(w.act(p),'take')
 go([0,0])
 for(let i=0;i<120;i++)step()
 assert.deepEqual(c.reports.map(r=>r.what),['contact','heard','runner'])
 const age=w.now
 w.tick(0,p,t,rail);assert.equal(w.now,age)
 go(path[10]);accept(w,p,step);assert.equal(w.player.cash,1500)
 assert.equal(c.owner.cash,1000);assert(c.owner.inventory.has(c.bag))
 let assigned,halt=false
 for(let i=0;i<24*210&&c.state!=='contact';i++){
  step()
  if(w.driver){
   assigned=w.driver
   assert.equal(t.handoff,assigned)
   if(assigned.velocity===0&&assigned.s>685.9)halt=true
  }
 }
 assert.equal(c.state,'contact');assert(halt);assert(assigned.s>686);assert.equal(t.handoff,undefined)
 assert.equal(c.reports.at(-1).what,'correction')
 assert.equal(w.act(p),'repeat')
 for(let i=0;i<80;i++)step(false)
 assert.equal(c.state,'custody')
 assert.equal(w.act(p),'resume');assert.equal(c.state,'closed')
})
test('Second site queues while a unit is busy, then explains and separates',()=>{
 const {w,p,t,go,step}=setup(12)
 const [other,c]=w.cases
 w.act(p);w.act(p)
 w.witnesses[0].heading+=Math.PI;go(path[10]);w.act(p);w.act(p)
 assert.equal(other.severity,1);assert.equal(c.severity,2)
 go(path[12])
 for(let i=0;i<24*195&&c.state!=='contact';i++)step()
 assert.equal(c.state,'contact',JSON.stringify([w.next,w.officer]))
 assert.equal(other.state,'queued')
 go([56.5,-431.6]);accept(w,p,step);assert.equal(w.act(p),'peace')
 assert.equal(w.player.cash,1500);assert(w.player.inventory.has(other.bag))
 for(let i=0;i<24*120&&!w.driver;i++)step()
 assert.equal(w.active,other)
 t.cars=t.cars.filter(x=>x!==w.driver);step()
 assert.equal(other.state,'queued');assert.equal(t.handoff,undefined)
})
test('Loss at the pier produces identical searches regardless of hidden destination',()=>{
 function replay(end){
  const {w,p,go,step}=setup()
  const c=w.cases[0];w.act(p);w.active=c;w.change(c,'contact')
  Object.assign(w.officer,{x:44,z:-423.06})
  assert.equal(w.act(p),'repeat')
  go([48.5445,-427.3345]);step(false)
  go([53.5021,-432.2837]);step(false)
  assert.equal(c.state,'search')
  go(end)
  const trace=[]
  for(let i=0;i<180;i++){step(false);trace.push([w.officer.x,w.officer.z,c.state])}
  assert.equal(c.state,'closed')
  return trace
 }
 assert.deepEqual(replay([0,0]),replay([200,100]))
})
test('Resident memory fades independently of the original dated statement',()=>{
 const {w,p}=setup()
 w.act(p)
 const c=w.cases[0],a=w.witnesses[0]
 assert(w.recall(c,a,'contact'))
 w.now=120
 assert.equal(w.recall(c,a,'contact'),undefined)
 assert.equal(c.reports[0].time,0)
})
test('Running the approach breaks sight and the unit can walk back',()=>{
 const {w,p,t,rail}=setup()
 const c=w.cases[0]
 w.act(p);w.active=c;w.change(c,'contact')
 Object.assign(w.officer,{x:44,z:-423.06})
 assert.equal(w.act(p),'repeat')
 for(const [x,z] of [path[11],[51.0173,-428.6481],[51.6967,-429.394],[50.7248,-431.4368],[53.5021,-432.2837]]){
  for(let i=0;i<180&&Math.hypot(x-p.x,z-p.z)>.16;i++){
   p.tick(1/60,{forward:1,right:0,jump:false,run:true},Math.atan2(p.x-x,p.z-z),phys)
   w.tick(1/60,p,t,rail)
  }
  assert(Math.hypot(x-p.x,z-p.z)<.2)
 }
 assert.equal(c.state,'search')
 for(let i=0;i<24*90;i++){
  p.elapsed+=1/24
  for(const train of rail.trains)train.time+=1/24
  w.tick(1/24,p,t,rail)
 }
 assert.equal(c.state,'closed');assert.equal(w.returning,-1,JSON.stringify(w.officer))
})
function accept(w,p,step){
 assert.equal(w.act(p),'ask')
 assert.match(w.status(p),/strap/)
 assert.equal(w.act(p),'offer')
 step(false)
 assert.equal(w.act(p),'pay')
}
test('Leaving interrupts the offer. The owner can accept on return',()=>{
 const {w,p,step,go}=setup(12)
 w.act(p);w.act(p);w.act(p);w.act(p)
 go([0,0]);step(false)
 assert.equal(w.cases[1].holder,w.player)
 go(path[12]);assert.equal(w.act(p),'offer');step(false)
 assert.equal(w.cases[1].holder,w.cases[1].owner)
 assert.equal(w.player.cash,2000)
})
import {layovers} from '../src/terminal-plan.ts'
import {local} from '../src/geo.ts'
for(const order of [[12,10],[10,12]])test('Occupied platform, both full interviews '+order,()=>{
 const hz=order[0]===12?60:24
 const {w,p,step,go}=setup(order[0],hz)
 for(const i of order){
   go(path[i])
   const c=w.cases.find(q=>q.index===i)
   assert.equal(w.act(p),'push')
   let interview=0,contact=0,min=Infinity
   for(let n=0;n<hz*370&&c.state!=='closed';n++){
     step(!!w.driver||!w.onFoot)
     if(i===12&&w.next===12&&c.state==='walk'&&order[0]===10)go([55,-430.77])
     if(c.state!=='interview'&&c.state!=='contact')continue
     if(c.state==='interview')interview++
     else contact++
     const a=w.officer
     for(const b of [...w.residents,p])if(b!==a)min=Math.min(min,Math.hypot(a.x-b.x,a.z-b.z))
     const t=layovers[0],[u,v]=local(0,0,-t.angle,a.x-t.x,a.z-t.z)
     assert(t.doors.every(d=>Math.abs(d-u)>t.span/2+.32||v>4||v<0))
   }
   console.log({i,hz,interview,contact,min})
   assert(min>.8)
   assert(interview>=8*hz-1&&contact>=25*hz-1)
   assert.equal(c.state,'closed')
   go([0,0]);step(false);go(path[i]);assert.equal(w.offer(p),undefined)
 }
})
test('Walk the station crossing in both directions with ordinary movement',()=>{
 const {p,go}=setup()
 for(const route of [path,path.slice().reverse()]){
   go(route[0])
   for(const [x,z] of route.slice(1)){
     for(let n=0;n<900&&Math.hypot(x-p.x,z-p.z)>.15;n++){
       p.tick(1/60,{forward:1,right:0,jump:false,run:false},Math.atan2(p.x-x,p.z-z),phys)
     }
     assert(Math.hypot(x-p.x,z-p.z)<.16,JSON.stringify([x,z,p.x,p.z]))
   }
 }
})
test('Out of reach misses and an owner too far to accept keeps waiting',()=>{
 const {w,p,go,step}=setup(12)
 const c=w.cases[1]
 go([0,0]);assert.equal(w.act(p),undefined);assert.equal(c.state,'quiet')
 go(path[12]);assert.equal(w.act(p),'push');assert.equal(w.act(p),'take')
 assert.equal(w.act(p),'ask')
 go([55,-430.77]);assert.equal(w.act(p),'offer');step(false)
 assert.equal(c.holder,w.player);assert.equal(w.player.cash,2000)
 go(path[12]);assert.equal(w.act(p),'offer');step(false)
 assert.equal(c.holder,c.owner)
})
test('Arrest beside the bench returns the bag in person and frees the unit for stop 1260',()=>{
 const {w,p,go,step}=setup(12)
 const [west,bay]=w.cases
 assert.equal(w.act(p),'push')
 assert.equal(w.act(p),'take')
 for(let n=0;n<24*220&&bay.state!=='contact';n++)step()
 assert.equal(bay.state,'contact')
 assert.equal(w.act(p),'repeat')
 // Follow the same line as holding W toward the orange bench.
 for(let n=0;n<41;n++){
   const t=(n+1)/41
   go([57.43-3.077*t,-431.853-1.023*t])
   p.speed=1.9
   step()
 }
 p.speed=0
 for(let n=0;n<72&&bay.state!=='custody';n++)step()
 assert.equal(bay.state,'custody')
 assert.equal(bay.holder,w.officer)
 assert(Math.hypot(p.x-bay.owner.x,p.z-bay.owner.z)>3.8)
 assert(!clear(phys,w.officer,{x:path[11][0],z:path[11][1]},true))
 assert.equal(w.act(p),'resume')
 assert.equal(bay.holder,w.officer)
 assert.match(w.status(p),/returning/)
 for(let n=0;n<24*9&&bay.holder===w.officer;n++)step()
 assert.equal(bay.holder,bay.owner)
 assert.match(w.status(p),/returned/)
 assert(clear(phys,w.officer,bay.owner))
 assert(Math.hypot(w.officer.x-bay.owner.x,w.officer.z-bay.owner.z)<1.2)
 go([44,-423]);assert.equal(w.offer(p),undefined)
 go(path[10]);assert.equal(w.act(p),'push')
 for(let n=0;n<24*200&&west.state!=='interview';n++)step()
 assert.equal(west.state,'interview')
 assert.equal(bay.reports.filter(r=>r.what==='returned').length,1)
})
