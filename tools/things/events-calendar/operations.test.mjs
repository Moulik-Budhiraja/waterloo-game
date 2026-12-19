import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {createCalendar} from '../../../src/things/events-calendar/index.ts'
import {replay} from '../../../src/things/events-calendar/capture.ts'
import {cases,verify} from './scenarios.mjs'
const epoch=1782498540000
for(const [name,commands] of Object.entries(cases))test(name,async()=>{
  const clock=createClock(epoch),calendar=createCalendar(clock),adapter=replay(clock,calendar)
  adapter.prepare({case:name,catalogue:1,commands,reports:[]},12345)
  const steps=[]
  for(const command of commands){
    await adapter.ready('settled')
    if(command.op==='restart')await adapter.ready('restored')
    const obs=adapter.observe()
    assert.equal(obs.pending,0)
    steps.push(obs)
  }
  verify(name,steps)
  adapter.dispose();calendar.stop();clock.stop()
})

import {controlled} from '../../../src/things/events-calendar/fixture.ts'
import {groups,route} from '../../../src/things/events-calendar/network.ts'
import {accepts} from '../../../src/things/events-calendar/index.ts'
import {cruising} from '../../../src/things/events-calendar/catalogue.ts'
function setup(name='attendance'){
  const clock=createClock(epoch),{controls,registry}=controlled(epoch,name)
  const s=createCalendar(clock,undefined,undefined,12345,controls),r=s.next(cruising,epoch)
  const skip=t=>assert.equal(clock.skip({owner:'test',reason:'test',id:String(t),untilMs:t}).status,'complete')
  const report=(work,ok,extra={})=>s.report('adapter',work+ok,{work,ok,id:r.id,revision:1,...extra})
  skip(r.setup)
  return {controls,registry,s,r,skip,report,clock}
}
test('live travel requires the correct entrance, admission, exit and home receipts',()=>{
  const {s,r,skip,report,registry}=setup()
  const guest={person:'p0001',entrance:r.entrance,level:r.level}
  assert(report('itinerary',true,{...guest,origin:'home',minutes:20}))
  skip(r.open-1200000)
  assert.equal(s.attendance(r.id).departed,1)
  assert(!report('arrival',true,{...guest,level:'roof'}))
  assert(report('arrival',true,guest))
  skip(r.open)
  assert.equal(s.attendance(r.id).observed,0)
  assert(report('entry',true,guest))
  assert(!report('entry',true,guest))
  assert.equal(registry.facts(guest.person,'events-calendar').length,1)
  skip(r.release+300000)
  assert(!s.restrictions(r.links[0]).through)
  assert.equal(s.attendance(r.id).observed,1)
  assert(report('exit',true,guest))
  assert(s.restrictions(r.links[0]).through)
  assert(report('home',true,guest))
  assert.equal(s.attendance(r.id).complete,1)
  assert(accepts(s.save()))
})
test('live takeover, refusal, detach, generation, duplicate and damaged saves',()=>{
  const {s,r,skip,report}=setup('work')
  let respond
  const off=s.bind('police','king',(orders,send)=>{assert.equal(orders.length,1);respond=send})
  const refusal={id:r.id,revision:1,work:'police',ok:false}
  assert(respond('police',refusal));assert(!respond('police',refusal))
  assert.throws(()=>respond('police',{...refusal,ok:true}))
  assert(s.posts('king').every(p=>p.status==='unmet'))
  off();off()
  assert(!respond('late',{...refusal,ok:true}))
  report('perimeter',false)
  skip(r.setup+45*60000)
  assert.equal(s.operations(r.id).installed,0)
  report('perimeter',true)
  skip(r.setup+90*60000)
  assert.equal(s.operations(r.id).installed,2)
  report('clearance',false)
  skip(r.release)
  assert(!s.restrictions(r.links[0]).through)
  report('clearance',true)
  assert(s.restrictions(r.links[0]).through)
  for(const mutate of [j=>j.removed=-1,j=>j.plan.inbound=-1,j=>j.receipts[0]='bogus',j=>j.row.peak=1]){
    const save=s.save();mutate(save.ledger.jobs[0]);assert(!accepts(save))
  }
  s.stop();assert(!report('storm',true))
})
test('service bounds, tie break, dated edges, rail isolation and no bypass',()=>{
  assert.deepEqual([0,1,999,1000,1001,150000].map(p=>groups(p,true,false)),[0,1,1,1,2,150])
  for(const p of [-1,.5,NaN,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>groups(p,true,false))
  assert.equal(groups(0,false,true),1)
  const trip={from:'a',to:'b'},graph=['z','a'].map(id=>({...trip,id}))
  graph.push({...trip,id:'expired',minutes:1,end:epoch})
  assert.deepEqual(route(graph,trip,epoch,()=>false).links,['a'])
  assert(route(graph,trip,epoch,()=>true).transfer)
  assert(route(graph,{...trip,rail:true},epoch,()=>false).hold)
  assert(!route(graph,{...trip,emergency:true},epoch,()=>true).hold)
})
test('preview, stale travel, death, missed delivery recovery and restart mid-work',()=>{
  const {s,r,registry,clock,skip,controls}=setup()
  clock.preview({owner:'test',id:'preview',reason:'plan',untilMs:r.close})
  assert.equal(registry.serial('events-calendar'),0)
  skip(r.open-3600000)
  assert.equal(registry.serial('events-calendar'),1)
  assert.equal(registry.commit('health',1,{p0001:registry.get('p0001').revision},[{id:'p0001',kind:'death'}]).status,'committed')
  skip(r.open)
  assert.equal(s.attendance(r.id).missed,1)
  assert.equal(registry.facts('p0001','events-calendar').length,0)
  const cold=createCalendar(createClock(r.open),undefined,undefined,12345,controls)
  assert.equal(cold.operations(r.id).installed,4)
  assert.equal(cold.operations(r.id).phase,'open')
})
