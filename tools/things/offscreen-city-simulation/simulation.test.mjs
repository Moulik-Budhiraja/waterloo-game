import assert from 'node:assert/strict'
import test from 'node:test'
import {max} from '../../../src/things/game-clock/calendar.ts'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {CitySimulation} from '../../../src/things/offscreen-city-simulation/index.ts'
import {accepts} from '../../../src/things/offscreen-city-simulation/save.ts'
import {certify,sample} from '../../../src/things/offscreen-city-simulation/route.ts'
import {key} from '../../../src/things/world-streaming/index.ts'
import {search} from '../../../src/things/navigation/search.ts'
import {Cursor} from '../../../src/things/navigation/cursor.ts'
import {avenue} from './audit.mjs'

const epoch=Date.parse('2026-12-19T04:59:58Z')
const {edges,start,goal}=avenue([[0,0],[10,0],[20,0]])
const unit={id:'unit',kind:'police',vehicle:'car',crew:['driver'],pose:start,profile:{mode:'drive',pace:5},seats:1,capacity:0}
const roster={generation:1,source:'depot',coverage:['Region'],units:[unit]}
const order={id:'trip',unit:unit.id,owner:'Region',generation:1,sequence:1,issued:epoch,earliest:epoch,priority:1,calls:[{id:'visit',pose:goal}]}

function setup(t,opts={}){
 const clock=createClock(opts.epoch??epoch),listeners=new Map(),events=[]
 let gate=opts.gate??true
 let notify
 const nav={elapsed:0,on(_,fn){notify=fn;return ()=>{notify=undefined}},available:()=>true,
  quote:r=>Promise.resolve(search(opts.edges??edges,r)),
  plan(r){return {generation:1,status:'unreachable',result:this.quote(r)}},
  cursor:(u,p,r)=>new Cursor(u,p,r.metres,r.seconds),cancel(){}}
 const world={register(p){listeners.set(p.id,p);return ()=>listeners.delete(p.id)}}
 const city=new CitySimulation(clock,nav,world,opts)
 t.after(()=>{city.stop();clock.stop()})
 const remove=city.registerOperator('Region',opts.manifest??roster,{gate:()=>({open:gate})})
 city.on('*',e=>events.push(e))
 const step=ms=>{
  const result=clock.step(ms/1000)
  assert.notEqual(result?.status,'failed',result?.error)
  return result
 }
 return {city,clock,events,remove,step,change:()=>notify({generation:1,actor:unit.id}),state:()=>city.unit(unit.id),listeners,
  set:value=>{gate=value;city.recheck('signal')},
  async send(o=order){city.submit(o);await city.drain()}}
}
test('registration and assignment are atomic, detached and idempotent',async t=>{
 const {city,state,send,events}=setup(t)
 const {pose}=state()
 pose.x=500
 assert.equal(state().pose.x,0)
 assert.throws(()=>city.registerOperator('other',{...roster,units:[{...unit,id:'other'}]}),/custody/)
 assert.throws(()=>city.submit({...order,sequence:2}))
 assert.throws(()=>city.submit({...order,generation:2}))
 assert.throws(()=>city.submit({...order,calls:[{...order.calls[0],access:'permit'}]}))
 assert.equal((await city.quote(order)).metres,20)
 assert.equal(state().status,'idle')
 await send();await send()
 assert.throws(()=>city.submit({...order,priority:2}),/Conflicting/)
 assert.throws(()=>city.submit({...order,id:'next',sequence:2}),/busy/)
 assert.deepEqual(events.map(e=>e.event),['assigned','departed'])
})
test('preview, Toronto midnight, unknown gate and explicit release',async t=>{
 const {clock,city,state,send,events,step,set}=setup(t,{gate:false})
 await send()
 const r=clock.preview({owner:'test',id:'wait',reason:'test',durationMs:8000})
 assert.equal(r.reached,epoch+2000)
 assert.equal(state().metres,0);assert.equal(events.length,2)
 assert.equal(step(8000).status,'interrupted')
 assert.equal(clock.now().instant,epoch+2000)
 assert.equal(state().metres,10);assert.equal(state().status,'waiting')
 step(3000);set(true);step(1999)
 assert.equal(state().metres,19.995)
 assert.equal(city.unit(unit.id,epoch+7000),undefined)
 step(1);assert.equal(state().metres,20)
 assert.deepEqual(events.map(e=>[e.event,e.instant-epoch]),[
  ['assigned',0],['departed',0],['waiting',2000],['resumed',5000],['arrived',7000],['released',7000]])
 assert.equal(city.stats().reservations,0)
})
test('ordered via and two calls preserve the unused instant and directed supports',async t=>{
 const {city,send,step,events,state}=setup(t)
 await send({...order,calls:[
  {id:'first',pose:{...start,x:4},via:[{...start,x:1.2345}]},
  {id:'next',pose:goal}]})
 step(4000)
 assert.deepEqual(events.filter(e=>e.event==='arrived').map(e=>e.instant-epoch),[800,4000])
 assert.equal(state().call,2)
 assert.equal(city.stats().handles,0)
})
test('no fabricated transfer, immediate same-support arrival and closed access',async t=>{
 const {city,send,state,events}=setup(t)
 const call=pose=>[{id:'instant',pose}]
 await send({...order,calls:call(start)})
 assert.deepEqual(events.map(e=>e.event),['assigned','arrived','released'])
 await send({...order,id:'deck',sequence:2,calls:call({...start,support:'upper'})})
 assert.equal(state().reason,'unreachable')
 assert(!city.cancel('other','deck',state().revision))
 assert(city.cancel('Region','deck',state().revision))
 assert(!city.cancel('Region','deck',state().revision))
})
test('an interrupted clock rollback publishes no motion or reservation',async t=>{
 const {clock,city,send,events,step,state}=setup(t)
 await send()
 const remove=clock.participate('zz-fault',{snapshot:()=>({}),advance(){},nextBoundary(){},reduce(){},
  validate(){},commit(){throw Error('fault')},restore(){}})
 assert.equal(clock.step(3).status,'failed')
 assert.equal(state().metres,0);assert.equal(events.length,2);assert.equal(city.stats().reservations,0)
 remove();step(3000);assert.equal(state().metres,15);assert.equal(city.stats().reservations,1)
 assert(city.cancel('Region','trip',state().revision))
 step(1000)
 assert.equal(state().metres,20);assert.equal(state().status,'idle')
 assert.equal(city.stats().reservations,0);assert.equal(events.at(-2).event,'cancelled')
})
test('no scanning, scene loads or repeated deadlines on empty ticks and frozen frames',async t=>{
 const {clock,city,send,step,state,listeners,remove}=setup(t)
 await send()
 const before=city.stats()
 clock.step(1,true)
 for(let i=0;i<500;i++)step(1)
 const after=city.stats()
 assert.equal(after.anchors,before.anchors);assert.equal(after.boundaries,before.boundaries)
 assert.equal(after.inspections-before.inspections,500)
 assert.equal(state().metres,2.5)
 const provider=listeners.get('offscreen-city-simulation')
 const batch=provider.stage({key:key(0,0)},new AbortController().signal)
 batch.publish();assert.deepEqual(batch.snapshot(),[state()])
 batch.dispose();assert.deepEqual(batch.snapshot(),[])
 remove();remove();city.stop();city.stop()
 assert.equal(city.stats().remote,0);assert.equal(listeners.size,0)
})
test('cancelled pending result and a late rejection cannot resume a stopped unit',async t=>{
 let reject
 const {city,state,events}=setup(t,{deliver:()=>new Promise((_,fail)=>{reject=fail})})
 city.submit(order);await Promise.resolve()
 assert(city.cancel('Region','trip',state().revision))
 reject(Error('stale'));await city.drain()
 assert.equal(state().status,'idle');assert.equal(city.stats().lateDiscards,1)
 assert.deepEqual(events.map(e=>e.event),['assigned','cancelled','released'])
})
test('timed transfer, instantaneous connector and invalid or cyclic costs',()=>{
 const midway={...start,support:'upper'}
 const link={...edges[0],a:[0,0],b:[0,0],kind:'turn',row:1,to:'upper',seconds:2,metres:0,reverse:false,wait:0}
 const plan={goal:midway,sections:[link],metres:0,seconds:2,unknownWait:false}
 const build=(sections=[link])=>certify({...plan,sections},start,unit.profile,[{pose:midway}],0)
 assert.equal(sample(build(),1999).pose.support,start.support)
 assert.equal(sample(build(),2000).pose.support,'upper')
 assert.equal(sample(build([{...link,seconds:0}]),0).pose.support,'upper')
 assert.throws(()=>build([{...link,seconds:-1}]))
 assert.throws(()=>build([{...link,seconds:NaN}]))
 assert.throws(()=>build([{...link,seconds:0},{...link,seconds:0,support:'upper',to:start.support}]),/cycle/)
})
test('reload replans from the confirmed pose and retains unregistered intentions',async t=>{
 const original=setup(t)
 await original.send();original.step(1000)
 const saved=original.city.save()
 assert(accepts(saved))
 const invalid=structuredClone(saved)
 invalid.owners[0].units[0].state.metres=-1
 assert(!accepts(invalid))
 original.remove()
 assert.deepEqual(original.city.save(),saved)
 const restored=setup(t,{saved})
 await restored.city.drain()
 assert.equal(restored.state().metres,5)
 restored.step(2999)
 assert.equal(restored.state().status,'moving')
 restored.step(1)
 assert.equal(restored.state().metres,20)
 assert.deepEqual(restored.events.map(e=>e.event),['arrived','released'])
 const completed=setup(t,{saved:restored.city.save()})
 await completed.send()
 assert.equal(completed.state().status,'arrived')
 assert.equal(completed.events.length,0)
})
test('empty manifest, no driver, reservations and a delayed ordered departure',async t=>{
 const empty=setup(t,{manifest:{...roster,units:[]}})
 assert.equal(empty.city.stats().remote,0)
 const unstaffed=setup(t,{manifest:{...roster,units:[{...unit,crew:[]}]}})
 assert.throws(()=>unstaffed.city.submit(order),/Unavailable/)
 const {city,send,state,step,events}=setup(t)
 await send({...order,earliest:epoch+3000})
 step(2999)
 assert.equal(state().metres,0);assert.equal(events.length,1)
 step(1);assert.equal(events[1].instant,epoch+3000)
 step(4000)
 assert.equal(state().metres,20);assert.equal(city.stats().handles,0)
})
test('a longer truck keeps the 0.59 metre front gap before the marked line',async t=>{
 const truck={...unit,kind:'fire',profile:{...unit.profile,length:12}}
 const {state,send,step}=setup(t,{gate:false,manifest:{...roster,units:[truck]},edges:[edges[0],{...edges[1],line:862.958}]})
 await send();step(3000)
 assert.equal(state().status,'waiting')
 assert(Math.abs(862.958-state().lane-6-.59)<1e-6)
})
test('many fractional sections charge one forecast-free grant and round only the final crossing',async t=>{
 const cuts=Array.from({length:101},(_,i)=>i===100?20:i*.2+.0001*(i%2))
 const pieces=cuts.slice(1).map((x,i)=>({...edges[1],id:'part'+i,start:cuts[i],end:x,a:[cuts[i],0],b:[x,0]}))
 const {events,send,step,city}=setup(t,{edges:pieces})
 await send();step(3999)
 assert.equal(city.stats().reservations,1)
 assert(!events.some(e=>e.event==='arrived'))
 step(1)
 assert.equal(events.find(e=>e.event==='arrived')?.instant,epoch+4000)
})
test('a permission change during occupancy retains clearance until the tail exits',async t=>{
 const section={...edges[1],end:865,b:[15,0]}
 const after={...edges[0],id:'after',start:865,end:870,a:[15,0],b:[20,0]}
 const {city,change,state,step,send,events}=setup(t,{edges:[edges[0],section,after]})
 await send()
 step(2200);change()
 assert.equal(city.stats().reservations,1)
 assert.equal(state().status,'moving')
 step(1273);assert.equal(city.stats().reservations,1)
 step(1);await city.drain()
 assert.equal(city.stats().reservations,0)
 assert(Math.abs(state().metres-17.368)<1e-7)
 step(527)
 assert.equal(events.filter(e=>e.event==='arrived').length,1)
})
test('signed page cut is scheduled when the observer stays still',async t=>{
 const a={...start,x:-10},b={...goal,x:10}
 const {city,state,send,step,listeners}=setup(t,{edges:[{...edges[0],a:[-10,0],b:[10,0],end:870}],
  manifest:{...roster,units:[{...unit,pose:a}]}})
 const layer=listeners.get('offscreen-city-simulation')
 const pages=['-1_0','0_0'].map(k=>layer.stage({key:k},new AbortController().signal))
 pages.forEach(p=>p.publish())
 await send({...order,calls:[{id:'cross',pose:b}]})
 step(1999)
 assert.equal(pages[0].snapshot().length,1);assert.equal(pages[1].snapshot().length,0)
 const before=city.stats().boundaries
 step(1)
 assert.equal(city.stats().boundaries,before+1)
 assert.equal(state().metres,10)
 assert.equal(pages[0].snapshot().length,0);assert.equal(pages[1].snapshot().length,1)
})
test('clock maximum holds the last legal position with no early arrival',async t=>{
 const {state,send,step}=setup(t,{epoch:max-1000})
 await send({...order,issued:max-1000,earliest:max-1000})
 step(5000)
 assert.equal(state().instant,max)
 assert.equal(state().reason,'deadline out of range')
 assert.equal(state().metres,5)
})
test('a listener can cancel immediately after assignment without starting a stale request',async t=>{
 const {state,send,city}=setup(t)
 city.on('assigned',e=>city.cancel(e.owner,e.order,e.revision))
 await send()
 assert.equal(state().status,'idle')
 assert.equal(city.stats().handles,0)
})
