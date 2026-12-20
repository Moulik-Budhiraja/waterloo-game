import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from '../../../tests/world.mjs'
import {Walker} from '../../../src/physics.ts'
import {Traffic} from '../../../src/traffic.ts'
import {compile,west,site} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import {Controller} from '../../../src/things/junction-control-and-signal-timing/index.ts'
import {ticket,road,contacts} from '../../../src/things/junction-control-and-signal-timing/adapters.ts'
import {network} from '../../../src/things/junction-control-and-signal-timing/network.ts'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {checkpoints} from '../../../src/things/feature-modules/storage.ts'
import {accepts} from '../../../src/things/junction-control-and-signal-timing/storage.ts'

const epoch=Date.parse('2026-10-06T13:00:00-04:00')
function setup(){
 const lenses=new Float32Array(20),clock=createClock(epoch)
 const [a,b]=[site,west].map((id,i)=>new Controller(compile(data,id),epoch,0,lenses,i+1))
 return {a,b,clock,service:network(a,b)}
}
function driver(c,lane,index,x,z,priority=0){
 const t=new Traffic(phys,13,2,true),p=new Walker()
 Object.assign(p,{x,z,y:phys.plan.floor(x,z)})
 t.cars.length=0;t.cells.cells.clear();t.rng=()=>0
 t.signals=road(c,t)
 for(const l of t.lanes)l.entering=Infinity
 const l=t.lanes[lane],bar=l.line.stops[index][0],start=Math.min(bar-2.958,(l.entries[index]??Infinity)-.8)
 const d=t.spawn(l,start)
 Object.assign(d,{velocity:0,acceleration:1.5,priority,ratio:1})
 return {d,t,bar,start,step(i){
  c.step((epoch+Math.round(i*1000/60)-c.phase.instant)/1000)
  t.advance(1/60,i/60,p,{closed:()=>false})
 }}
}
test('live Traffic detection on lane 17 calls and clears the side phase with no injected demand',()=>{
 const {a}=setup(),{t,d,start,step}=driver(a,17,1,430,-208)
 let first=-1
 for(let i=0;i<=65*60;i++){
  step(i)
  if(i===60)assert.equal(a.stats().queued,1)
  if(d.s>start&&first<0)first=i
 }
 assert.equal(first,44*60);assert.equal(a.stats().queued,0)
 assert.equal(a.controllerAt().A,'green')
 t.signals.reset()
})
test('live Traffic all-way stop releases one traversal after continuous dwell at Westmount',()=>{
 for(const [priority,tick] of [[0,50],[1,88]]){
  const {b}=setup(),{d,start,step,bar}=driver(b,8,7,37.79,678.37,priority)
  b.fault('power',true,1)
  let first=-1,entries=0
  for(let i=0;i<12*60;i++){
   const before=d.s
   step(i)
   if(d.s>start&&first<0)first=i
   if(before<bar&&d.s>=bar)entries++
  }
  assert.equal(first,tick);assert.equal(entries,1);assert.equal(b.stats().occupied,0)
 }
})
test('shared clock, independent gates, signed page keys and one retained host retry',()=>{
 const {a,b,clock,service}=setup(),remove=[a.bind(clock,true),b.bind(clock,true)]
 assert.equal(service.stats().bindings,2)
 assert.equal(service.controllerAt(site).mode,'semi');assert.equal(service.controllerAt(west).mode,'fixed')
 const id=b.plan.roads[0],d=ticket(b,id,'driver','traffic')
 assert(service.observe(d,id,true));assert.equal(service.occupancy(site).length,0)
 assert.equal(service.occupancy(west).length,1)
 assert(service.fault(west,'cabinet',true,1));assert.equal(service.aspect(id,'drive').circle,'flash')
 assert.equal(service.controllerAt(site).A,'green')
 const record={version:1,cursor:epoch,transaction:0,sites:[a.save(),b.save()]}
 let saved,fail=true
 const open=checkpoints({read:()=>saved,write(_,r){if(fail)throw Error('full');saved=r}})
 const descriptor={id:'junction-control-and-signal-timing',version:1,accepts}
 const host=open(descriptor,assert.fail)
 assert.throws(()=>host.write(record),/full/);fail=false
 assert.deepEqual(open(descriptor,assert.fail).saved,record)
 host.write(record);assert.deepEqual(saved.data,record)
 for(const fn of remove){fn();fn()}
 a.stop();b.stop();clock.stop()
 assert.equal(service.stats().bindings,0)
 const next=new Controller(compile(data,west),epoch,0,undefined,42)
 next.restore(saved.data.sites[1]);assert.equal(next.stats().occupied,1)
 road(next).observe([]);assert.equal(next.stats().occupied,0)
})
test('player backs off the side detector and an isolated upper floor cannot retrigger it',()=>{
 const {a}=setup(),t=new Traffic(phys,13,2,true),l=t.lanes[17],s=l.line.stops[1][0]
 const player={x:0,z:0,y:0},ctx={player,physics:{},plan:{floor:()=>10}}
 const update=contacts(ctx,a,t)
 for(const [offset,y,count] of [[10,10,1],[16,10,0],[10,15,0]]){
  const [x,z]=l.at(s-offset)
  t.playerCar={x,z,a:l.headings[l.find(s)],y,body:0}
  update();assert.equal(a.stats().queued,count)
 }
 a.step(70);assert.equal(a.phase.start,epoch)
})
