import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {CitySimulation} from '../../../src/things/offscreen-city-simulation/index.ts'
import {accepts} from '../../../src/things/offscreen-city-simulation/save.ts'
import {search} from '../../../src/things/navigation/search.ts'
import {Cursor} from '../../../src/things/navigation/cursor.ts'
import {avenue,reconcile} from './audit.mjs'

const epoch=Date.parse('2026-12-19T04:59:58Z')
const {start,goal,edges}=avenue([[0,0],[10,0],[20,0]],false)
const unit={id:'unit',kind:'courier',vehicle:'van',crew:['driver'],pose:start,load:['parcel'],
 passengers:['rider'],profile:{mode:'drive',pace:5},seats:2,capacity:1}
const manifest={generation:1,source:'depot',coverage:['Kitchener','Waterloo'],units:[unit]}
const call={id:'stop',pose:goal,target:'door',revision:1,operation:'deliver',durationMs:2000,serviceDate:'2026-12-18',release:['parcel']}
const blade={support:'lane:9',row:9,from:850,to:870,width:3.2,offset:0,treatment:'clear'}
const plow={id:'street',pose:goal,target:'road',revision:1,operation:'plow',blade,serviceDate:'2026-12-18'}
const order={id:'job',unit:unit.id,owner:'Region',generation:1,sequence:1,issued:epoch,earliest:epoch,priority:1,calls:[call]}
function setup(t,options={}){
 const events=[],ledger=options.ledger??[],clock=createClock(options.instant??epoch)
 const flags={revision:1,writes:0}
 let invalidate
 const nav={elapsed:0,on(_,f){invalidate=f;return ()=>{}},available:()=>true,
  plan:r=>({generation:1,status:'unreachable',result:Promise.resolve(search(options.edges??edges,r))}),
  cursor:(u,p,r)=>new Cursor(u,p,r.metres,r.seconds),cancel(){}}
 const adapter={
  readTarget:target=>({revision:flags.revision,receipts:ledger.filter(r=>r.target===target)}),
  validateWork:()=>flags.denied,
  draftEffect:({call,spans})=>({count:1,type:call.operation,metres:spans?.reduce((n,p)=>n+Math.abs(p.to-p.from),0)??0}),
  applyReceipt(r){
   flags.writes++
   if(flags.fail===r.target)return false
   assert(!ledger.find(x=>x.id===r.id))
   ledger.push(r)
   return !flags.lost
  },...options.adapter
 }
 let layer
 const sim=new CitySimulation(clock,nav,{register(p){layer=p;return ()=>{}}},{saved:options.saved,...options.config})
 t.after(()=>{sim.stop();clock.stop()})
 sim.on('*',e=>events.push(e))
 const remove=sim.registerOperator('Region',options.manifest??manifest,options.empty?{}:adapter)
 const state=()=>sim.unit('unit')
 const run=async(...calls)=>{sim.submit({...order,calls:calls.length?calls:[call]});await sim.drain()}
 const advance=(ms,preview=false)=>{
  const q={id:String(ms),reason:'travel',owner:'probe',untilMs:epoch+ms}
  const result=preview?clock.preview(q):clock.skip(q)
  assert.notEqual(result.status,'failed',result.error)
  return result
 }
 return {page(){const b=layer.stage({key:'0_0'},new AbortController().signal);b.publish();sim.safePoint();return b},sim,events,ledger,clock,state,flags,remove,run,advance,adapter,
  invalidate:()=>invalidate({actor:'unit',generation:1}),times:name=>events.filter(e=>e.event===name).map(e=>e.instant-epoch)}
}
test('productive boundary, target proof, duplicate, custody, detached reads and reload',async t=>{
 const f=setup(t)
 await f.run()
 f.advance(5999)
 assert.equal(f.state().elapsedMs,1999);assert.equal(f.state().status,'working')
 assert.deepEqual(f.times('arrived'),[4000]);assert.deepEqual(f.times('workStarted'),[4000])
 assert.deepEqual(f.sim.work('door'),[])
 assert.deepEqual(f.state().load,['parcel'])
 f.advance(6000);await f.run()
 assert.deepEqual(f.times('completed'),[6000]);assert.deepEqual(f.times('released'),[6000])
 const [receipt]=f.sim.work('door')
 receipt.delta.count=2
 assert.equal(f.ledger[0].delta.count,1);assert.equal(f.sim.stats().durable,1)
 assert.deepEqual(f.state().load,[]);assert.deepEqual(f.state().passengers,['rider'])
 assert.deepEqual(f.sim.work('door',epoch+5999),[]);assert.deepEqual(f.sim.work('door',epoch+7000),[])
 const saved=f.sim.save()
 assert(accepts(saved))
 const g=setup(t,{saved,ledger:f.ledger,instant:epoch+6000})
 await g.run();assert.deepEqual(g.state().load,[]);assert.equal(g.ledger.length,1);assert.equal(g.events.length,0)
})
test('preview, same-ms cancellation and clock rollback cannot publish the stop',async t=>{
 const f=setup(t)
 await f.run()
 assert(f.sim.cancel('Region','job',1,epoch+6000))
 const before=f.sim.save()
 f.advance(7000,true)
 assert.deepEqual(f.sim.save(),before)
 const remove=f.clock.participate('zzz',{snapshot(){return {}},advance(){},nextBoundary(){},reduce(){},validate(){},
  commit(){throw Error('reject')},restore(){}})
 assert.equal(f.clock.step(7).status,'failed')
 assert.deepEqual(f.sim.save(),before);assert.equal(f.ledger.length,0);remove()
 f.advance(7000)
 assert.deepEqual(f.times('cancelled'),[6000]);assert.deepEqual(f.times('completed'),[])
 assert.equal(f.ledger.length,0);assert.equal(f.sim.stats().operations,0)
})
test('pause, save, restart, grant and final millisecond against the same revision',async t=>{
 const f=setup(t)
 await f.run();f.advance(5270)
 assert(f.sim.pause('job',1));f.advance(9000)
 const saved=f.sim.save()
 assert(accepts(saved))
 const g=setup(t,{saved,instant:epoch+9000})
 assert.equal(g.state().elapsedMs,1270)
 g.flags.revision++
 assert(!g.sim.resume('job',1))
 g.flags.revision--
 assert(g.sim.resume('job',1));g.advance(9729)
 assert.equal(g.state().elapsedMs,1999);g.advance(9730)
 assert.deepEqual(g.times('completed'),[9730]);assert.deepEqual(g.times('arrived'),[])
})
test('working restart keeps deadline, canceled order cannot be resurrected',async t=>{
 const f=setup(t)
 await f.run();f.advance(5500)
 const g=setup(t,{saved:f.sim.save(),instant:epoch+5500})
 g.advance(6000);assert.deepEqual(g.times('completed'),[6000])
 assert(!g.sim.cancel('Region','job',1))
})
test('access refused on arrival and target changes at final validation hold for explicit retry',async t=>{
 const f=setup(t)
 f.flags.denied='locked'
 await f.run();assert.equal(f.advance(6000).reached,epoch+4000)
 assert.deepEqual(f.times('missed'),[4000]);assert.equal(f.state().reason,'locked')
 f.flags.denied=undefined;assert(f.sim.resume('job',1))
 f.advance(5000);f.flags.revision=2
 assert.equal(f.advance(8000).reached,epoch+6000)
 assert.deepEqual(f.times('missed'),[4000,6000]);assert(!f.sim.resume('job',2));assert.equal(f.ledger.length,0)
 assert(f.sim.cancel('Region','job',2))
 assert.deepEqual(f.state().load,['parcel'])
})
test('ordered calls including immediate pickup and a second stop wait for productive work',async t=>{
 const f=setup(t)
 await f.run({...call,id:'pickup',target:'desk',pose:start,release:[],durationMs:0},call)
 f.advance(6000)
 assert.deepEqual(f.times('arrived'),[0,4000]);assert.deepEqual(f.times('completed'),[0,6000])
 assert.equal(f.ledger.length,2)
})
test('denied delivery, lost acknowledgement, verified restart and sparse compaction',async t=>{
 const f=setup(t)
 f.flags.fail='desk'
 await f.run({...call,id:'pickup',target:'desk',pose:start,release:[],durationMs:0},call)
 f.advance(6000)
 assert.equal(f.sim.stats().pending,1);assert.equal(f.sim.work('desk').length,1)
 assert(!f.sim.acknowledge(f.sim.work('desk')[0].id))
 const saved=f.sim.save()
 assert.deepEqual(saved.owners[0].journal.sparse,[2]);assert(accepts(saved))
 f.flags.fail=undefined;f.flags.lost=true;f.sim.flush()
 assert.equal(f.sim.stats().pending,1);assert.equal(f.ledger.length,2)
 const g=setup(t,{saved:f.sim.save(),ledger:f.ledger,instant:epoch+6000})
 assert.equal(g.flags.writes,0);assert.equal(g.sim.stats().pending,0)
 assert.deepEqual(g.sim.save().owners[0].journal,{high:2,sparse:[],pending:[]})
})
test('overnight coverage is time and support specific, including initial contact',async t=>{
 const f=setup(t)
 await f.run(plow)
 f.advance(36002000,true)
 assert.equal(f.sim.work('road')[0].spans.length,1);assert.equal(f.ledger.length,0)
 f.advance(2000)
 const [p]=f.sim.work('road')
 assert.deepEqual(p.spans,[{initial:true,from:850,to:850,start:epoch,end:epoch},
  {initial:false,from:850,to:860,start:epoch,end:epoch+2000}])
 f.advance(4000)
 assert.equal(f.ledger.length,1);assert.equal(f.ledger[0].delta.metres,20)
 assert.equal(f.sim.work('road',epoch+1000)[0].spans.at(-1).to,855)
 assert.equal(f.sim.work('road',epoch+1000)[0].delta.metres,5)
 assert.deepEqual(f.times('completed'),[4000])
 const g=setup(t)
 await g.run(plow);g.advance(36002000)
 assert.deepEqual(g.ledger,f.ledger)
})
test('interruption, cancel and reload retain only confirmed travel and no full pass',async t=>{
 const f=setup(t)
 f.clock.registerSchedule('snow','weather',{once:[{id:'stop',kind:'interrupt',instant:epoch+2000}]})
 await f.run(plow);assert.equal(f.advance(36002000).reached,epoch+2000)
 assert(f.sim.cancel('Region','job',1))
 assert.deepEqual(f.times('completed'),[]);assert.deepEqual(f.times('cancelled'),[2000])
 assert.equal(f.ledger[0].delta.metres,10)
 const g=setup(t,{saved:f.sim.save(),instant:epoch+2000,ledger:f.ledger})
 g.advance(36002000);assert.equal(g.sim.work('road')[0].spans.at(-1).to,860)
 assert.equal(g.state().metres,10)
})
test('reload and replan coalesce equal-speed spans, tool offset clips, other deck untouched',async t=>{
 const f=setup(t)
 await f.run({...plow,blade:{...blade,offset:2}})
 f.advance(1000);const saved=f.sim.save()
 assert(accepts(saved))
 const g=setup(t,{saved,instant:epoch+1000})
 await g.sim.drain();g.advance(2000);g.invalidate();await Promise.resolve();await g.sim.drain()
 g.advance(4000)
 assert.equal(g.ledger[0].spans.length,2);assert.equal(g.ledger[0].delta.metres,18)
 const h=setup(t)
 await h.run({...plow,blade:{...blade,support:'upper'}});h.advance(4000)
 assert.deepEqual(h.times('missed'),[4000]);assert.equal(h.ledger.length,0)
})
test('work requires an adapter, operation reservation and intact pending save',async t=>{
 const empty=setup(t,{empty:true})
 assert.throws(()=>empty.sim.submit(order),/adapter/)
 const other={...unit,id:'other',vehicle:'truck',crew:['second'],load:[],passengers:[]}
 const f=setup(t,{manifest:{...manifest,units:[unit,other]}})
 await f.run()
 assert.throws(()=>f.sim.submit({...order,id:'dup',sequence:2,unit:'other'}),/Reserved/)
 f.flags.fail='door';f.advance(6000)
 const saved=f.sim.save()
 assert(accepts(saved))
 for(const corrupt of [j=>j.pending[0].serial++,j=>j.pending[0].receipt.target='x',j=>j.high++,j=>j.pending.push(j.pending[0])]){
  const v=structuredClone(saved);corrupt(v.owners[0].journal);assert(!accepts(v))
 }
})
test('each target enforces its declared stages, including zero-duration retries',async t=>{
 const steps=['secure','replace']
 const f=setup(t,{adapter:{readTarget(){return {revision:1,operations:steps,receipts:f.ledger}}}})
 const calls=steps.map(operation=>({...call,operation,id:operation,durationMs:0,release:[]}))
 assert.throws(()=>f.sim.submit({...order,calls:[...calls].reverse()}),/Unordered/)
 assert.throws(()=>f.sim.submit({...order,calls:[calls[0],{...calls[0],id:'other'}]}),/Unordered/)
 await f.run(...calls);f.advance(4000)
 assert.deepEqual(f.ledger.map(r=>r.operation),steps)
 assert.equal(f.sim.stats().operations,0)
 const g=setup(t)
 g.flags.denied='busy';await g.run({...call,durationMs:0});g.advance(4000)
 g.flags.denied=undefined
 assert(g.sim.resume('job',1));assert.deepEqual(g.times('released'),[4000])
 assert.equal(g.ledger.length,1)
})
test('a refused or thrown consumer cannot lose the committed delivery on host flush',async t=>{
 let sim,authority,deny=true,attempts=0
 const f=setup(t,{config:{checkpoint(){
  if(deny){sim.storage='pending';return}
  authority=sim.hostSave()
  assert(accepts(authority))
  sim.storage='durable'
 }},adapter:{applyReceipt(r){
  if(!attempts++)throw Error('denied')
  f.ledger.push(r);return true
 }}})
 sim=f.sim
 await f.run();f.advance(6000)
 assert.equal(sim.storage,'pending');assert.equal(attempts,0);assert.equal(authority,undefined)
 assert.equal(sim.work('door').length,1)
 deny=false;sim.flush()
 assert.equal(authority.owners[0].journal.pending.length,1)
 assert.equal(f.ledger.length,0)
 authority=sim.hostSave()
 assert.equal(f.ledger.length,1);assert.equal(authority.owners[0].journal.pending.length,0)
 assert.equal(authority.owners[0].journal.high,1)
})
test('a saved cancellation wins its deadline even after a stop has been restored',async t=>{
 const f=setup(t)
 await f.run();f.advance(5500)
 assert(f.sim.cancel('Region','job',1,epoch+6000))
 const saved=f.sim.save()
 assert(accepts(saved))
 const g=setup(t,{saved,instant:epoch+5500})
 g.advance(6000);assert.deepEqual(g.times('cancelled'),[6000]);assert.equal(g.ledger.length,0)
})
test('a revoked grant is checked against the final work instant',async t=>{
 const f=setup(t)
 await f.run();f.advance(5999);f.flags.denied='clearance withdrawn'
 f.advance(6000)
 assert.deepEqual(f.times('missed'),[6000]);assert.equal(f.ledger.length,0)
 assert.equal(f.state().reason,'clearance withdrawn')
})
test('no stationary elapsed work accrues before a fractional arrival is published',async t=>{
 const f=setup(t)
 await f.run({...call,pose:{...goal,x:19.996}})
 f.advance(5999);assert.equal(f.state().elapsedMs,1999)
 f.advance(6000);assert.deepEqual(f.times('completed'),[6000])
})
test('same travel in the opposite direction leaves the other lane untouched',async t=>{
 const f=setup(t,{edges:edges.map(e=>({...e,oneWay:false})),manifest:{...manifest,units:[{...unit,pose:goal}]}})
 await f.run({...plow,pose:start,blade:{...blade,from:870,to:850}})
 f.advance(4000)
 assert.equal(f.ledger[0].spans.at(-1).to,850)
 assert.equal(f.ledger[0].delta.metres,20)
})
test('a real return trip follows the last completed operation and never resets distance',async t=>{
 const f=setup(t,{edges:edges.map(e=>({...e,oneWay:false}))})
 f.sim.submit({...order,returnTo:start});await f.sim.drain()
 f.advance(6000);assert.equal(f.ledger.length,1)
 assert.equal(f.state().status,'moving');f.advance(10000)
 assert.deepEqual(f.times('released'),[10000]);assert.equal(f.state().metres,40)
 assert.equal(f.state().pose.x,0)
})
test('the live blade uses only accepted controller sweeps and transfers its contact back',async t=>{
 const f=setup(t,{adapter:{stageLive:()=>({publish(){},refresh(){},dispose(){}}),releaseLive(){},snapshotLive(){}}})
 await f.run(plow)
 const page=f.page()
 assert.equal(f.state().authority,'live')
 f.sim.beforePhysics();f.clock.step(2);f.sim.update({tick:1})
 const report={instant:epoch+2000,metres:4,pose:{...start,x:4},speed:2,wheel:3,brake:0,braking:false,tick:1,yaw:0}
 assert.equal(f.sim.work('road')[0].delta.metres,0)
 assert(!f.sim.progress('unit',1,{...report,pose:goal}))
 assert(f.sim.progress('unit',1,report))
 assert(!f.sim.progress('unit',1,report))
 assert.equal(f.sim.work('road')[0].delta.metres,4)
 page.dispose();f.sim.safePoint()
 assert.equal(f.state().authority,'remote')
 f.advance(5200)
 assert.deepEqual(f.ledger[0].spans.map(p=>[p.from,p.to,p.start-epoch,p.end-epoch]),
  [[850,850,0,0],[850,854,0,2000],[854,870,2000,5200]])
})
test('production audit counts physical vehicles once and catches a missing or wrongly directed row',async t=>{
 const f=setup(t)
 await f.run(plow)
 const sources=f.sim.sources(),units=f.sim.inventory()
 const result=reconcile({sources,units})
 assert.equal(result.physical,1);assert.equal(Object.keys(result.totals).length,2)
 assert.throws(()=>reconcile({sources,units:[]}),/Missing/)
 units[0].stops[0].direction=-1
 assert.throws(()=>reconcile({sources,units}))
 assert.equal(f.sim.inventory()[0].stops[0].direction,1)
})
test('cancel during a granted sweep keeps the actual blade cutoff through clearance and reload',async t=>{
 const gated=avenue([[0,0],[10,0],[20,0]])
 const config={edges:gated.edges,adapter:{gate:()=>({open:true})}}
 const f=setup(t,config)
 await f.run(plow);f.advance(2600)
 assert(f.sim.cancel('Region','job',1))
 assert.deepEqual(f.times('cancelled'),[2600])
 assert.equal(f.ledger[0].delta.metres,13)
 assert.equal(f.sim.stats().reservations,1)
 const saved=f.sim.save()
 assert(accepts(saved))
 const g=setup(t,{...config,instant:epoch+2600,saved,ledger:f.ledger})
 await g.sim.drain()
 g.advance(4000)
 assert.deepEqual(g.times('cancelled'),[]);assert.deepEqual(g.times('released'),[4000])
 assert.equal(g.sim.stats().reservations,0);assert.equal(g.ledger.length,1)
 assert.equal(g.ledger[0].delta.metres,13)
})
