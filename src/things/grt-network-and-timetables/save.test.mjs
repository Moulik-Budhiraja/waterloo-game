import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {sample} from '../../../tools/things/grt-network-and-timetables/sample.mjs'
import {Shift} from '../../ion.ts'
import {createClock} from '../game-clock/index.ts'
import {serviceInstant} from '../game-clock/calendar.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import {createStore} from '../save-state/store.ts'
import thing from './thing.ts'

const date='2026-12-17',start=serviceInstant(date,29760)
const pack=sample(),revision=pack.meta.revision,bytes=gzipSync(JSON.stringify(pack))
const digest=createHash('sha256').update(bytes).digest('hex')

function session(t){
  const before=globalThis.location
  t.after(()=>{if(before===undefined)delete globalThis.location;else globalThis.location=before})
  t.mock.method(globalThis,'fetch',async url=>url.endsWith('index.json')?
    Response.json([{digest,revision}]):new Response(bytes))
  const data=new Map(),backend={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
  const open=()=>checkpoints(createStore([thing],()=>backend))(thing,(_,error)=>{throw error})
  return (instant,search='')=>{
    globalThis.location={search,hostname:'localhost'}
    const clock=createClock(instant),city={},cleanup=[],slot=open()
    hosts.set(city,{transit:{shift:new Shift()}})
    const ports={'game-clock':clock,navigation:{registerGate:()=>()=>{}},'grt-bus-fleet':{setDestination:()=>true}}
    const {service,save}=thing.setup({city,saved:slot.saved,player:{x:85,z:-449},
      get:id=>ports[id],signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn)})
    t.after(()=>{for(const fn of cleanup.reverse())fn();clock.stop();hosts.delete(city)})
    return {clock,service,checkpoint(){slot.write(save());return open().saved}}
  }
}
test('inactive, loading and off-hours timetables checkpoint through the feature store',async t=>{
  const launch=session(t)
  const qa=launch(start,'?qa')
  assert.deepEqual(qa.checkpoint(),{revision:''})
  await qa.service.ready
  assert.deepEqual(qa.checkpoint(),{revision})
  const late=launch(serviceInstant(date,86399))
  await late.service.ready
  assert.deepEqual(late.checkpoint(),{revision})
})
test('a saved crossing survives a pending load and a QA session, then charges once',async t=>{
  const launch=session(t),bus=launch(start)
  await bus.service.ready
  const run=bus.service.trip('4235941',date)[0].run
  assert(bus.service.queue(run,{id:'A',ready:start,to:'2531',assisted:undefined}))
  assert(bus.service.queue(run,{id:'B',ready:start+24000,valid:false,support:undefined}))
  bus.clock.step(17)
  const saved=bus.checkpoint()
  assert.equal(saved.block.active.id,'A')
  assert.equal(saved.block.remaining,1000)
  assert.equal(saved.block.queue[0].valid,false)
  const qa=launch(saved.block.at,'?qa')
  await qa.service.ready
  assert.deepEqual(qa.checkpoint(),saved)
  const next=launch(saved.block.at)
  assert.deepEqual(next.checkpoint(),saved)
  await next.service.ready
  next.clock.step(53)
  const {block}=next.checkpoint()
  assert.deepEqual(block.aboard,['A'])
  assert.deepEqual(block.receipts,[JSON.stringify([run,'A',1])])
  assert.equal(block.events.find(e=>e.state==='denied'&&e.id==='B').reason,'permission')
  assert.equal(block.phase,'departed')
})
