import test from 'node:test'
import assert from 'node:assert/strict'
import thing,{clockQA} from '../src/things/game-clock/thing.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {cases} from '../tools/things/game-clock/cases.mjs'

for(const n of [1,2,3,4,5,10,11])test('clock acceptance '+n,()=>{
  const city={},cleanup=[]
  thing.setup({city,clock:{current:()=>({year:2026,month:12,day:17,minute:599,offset:-300})},
    signal:new AbortController().signal,onCleanup:f=>cleanup.push(f)})
  try{assert.ok(cases(n,clockQA(city)).assertions)}finally{cleanup.reverse().forEach(f=>f())}
})

import {rail,pickups} from '../src/ion-day.ts'
const E=Date.parse('2026-12-17T14:59:59Z'),date='2026-12-17'
test('live ticks deliver minute, second and absolute events at the exact right edge',()=>{
  const t=E+1000,c=createClock(t-4)
  c.registerSchedule('city','shop',{weekly:[{id:'hours',start:600,end:601}]})
  c.registerSchedule('city','rail',{additions:[{date,entries:[{id:'trip',seconds:36001}]}]})
  c.registerSchedule('city','mixed',{weekly:[{id:'meet',minute:601}],once:[{id:'alarm',instant:t+7}]})
  const tick=ms=>c.step(ms/1000).crossed.map(e=>[e.id,e.kind,e.instant-t])
  assert.deepEqual(tick(3),[])
  assert.deepEqual(tick(1),[['shop.hours','start',0]])
  assert.deepEqual(tick(7),[['mixed.alarm','deadline',7]])
  assert.deepEqual(tick(992),[])
  assert.deepEqual(tick(1),[['rail.trip','departure',1000]])
  assert.deepEqual(tick(59000),[['shop.hours','end',60000],['mixed.meet','appointment',60000]])
  assert.deepEqual(tick(1),[])
  assert.ok(Object.isFrozen(c.between('city/rail',t+1,t+2)))
  assert.throws(()=>c.between('city/rail',t+2,t+1),RangeError)
  assert.throws(()=>c.between('city/shop',t+.5,t+1),RangeError)
})

test('all 206 rail and bus services retain the service date',()=>{
  const c=createClock(E),midnight=c.boundary(date,0)
  const weekly=[...rail.flatMap((route,i)=>route.map(([id,,seconds])=>({id:'rail'+i+'-'+id,seconds}))),
    ...pickups.map(([seconds,id])=>({id:'bus'+id,seconds}))]
  c.registerSchedule('operator','service',{first:date,last:date,weekly})
  const events=c.between('operator/service',midnight-1,midnight+2*86400000)
  assert.equal(events.length,206)
  assert.deepEqual(events.map(e=>e.instant),weekly.map(e=>midnight+1000*e.seconds).sort((a,b)=>a-b))
  assert.ok(events.every(e=>e.serviceDate===date))
  for(const s of [0,86399,87000])assert.equal(c.serviceInstant(date,s),midnight+s*1000)
})

test('holiday replacements, touching windows, removals and calendar cleanup',()=>{
  const c=createClock(E),q='shop/open'
  const remove=c.registerCalendar('city',[{date,holiday:'Founders Day'}])
  c.registerSchedule('shop','open',{first:date,last:'2026-12-19',weekly:[{id:'a',start:0,end:60}],
    holiday:[{id:'a',start:600,end:650},{id:'b',start:650,end:700}],
    replace:[{date:'2026-12-18',entries:[]}],removals:[{date:'2026-12-19',ids:['a']}]})
  assert.equal(c.next(q).instant,E+1000)
  assert.equal(c.active(q,E+1000)[0].end,c.boundary(date,700))
  assert.equal(c.between(q,E,E+3*86400000).length,2)
  remove();remove()
  assert.equal(c.next(q),null)
  assert.throws(()=>c.active('bad'))
  assert.throws(()=>c.calendar('uw','2027-01-01',date))
  assert.throws(()=>c.resolve(date,0,0,0,-240))
})

test('rollback after commit failure, immutable notices and retired request sequence',()=>{
  const c=createClock(E),state={a:0,b:0},messages=[]
  const req={owner:'test',id:'20',durationMs:40,reason:'wait'}
  let fail=true
  for(const owner of Object.keys(state))c.participate(owner,{
    snapshot:()=>({ms:state[owner]}),nextBoundary:()=>null,
    advance:(a,b,d)=>d.ms+=b-a,reduce(){},validate(){},
    commit(d){state[owner]=d.ms;if(owner==='b'&&fail)throw Error('commit')},
    restore(d){state[owner]=d.ms}
  })
  c.subscribe('reader',r=>{messages.push(Object.isFrozen(r));remove()})
  const remove=c.subscribe('removed',()=>messages.push(false))
  assert.equal(c.skip(req).status,'failed')
  assert.deepEqual(state,{a:0,b:0});assert.deepEqual(messages,[])
  fail=false
  const p=c.preview(req)
  c.step(.001)
  assert.equal(c.skip({...req,revision:p.revision}).reached,E+41)
  assert.deepEqual(messages,[true,true])
  assert.deepEqual(state,{a:41,b:41})
  c.acknowledge('test',20)
  assert.throws(()=>createClock(E,{saved:c.save()}).skip(req))
})

test('spring collapse, fall interval, half-up carry and exhaustion',()=>{
  const c=createClock(E)
  c.registerSchedule('a','dst',{weekly:[{id:'gap',start:130,end:140},{id:'fold',start:90,end:120}]})
  assert.equal(c.active('a/dst',c.resolve('2026-11-01',90)[1]).length,1)
  assert.equal(c.active('a/dst',c.boundary('2026-03-08',180)).length,0)
  c.step(.0005);assert.equal(c.now().instant,E+1)
  c.step(.0005);assert.equal(c.now().instant,E+1)
  c.step(.084,true);assert.equal(c.now().instant,E+1)
  const end=createClock(253402318799998)
  assert.equal(end.step(.084).reason,'exhaustion')
  assert.equal(end.step(1),undefined)
})

test('continuous work crosses local midnight and the DST jump once',()=>{
  const c=createClock(Date.parse('2026-03-08T04:59Z'))
  let segments=[]
  c.participate('trip',{
    snapshot:()=>segments,nextBoundary:()=>null,reduce(){},validate(){},
    advance:(from,to,draft,v)=>draft.push([(to-from)/60000,v.now.minuteOfDay,v.now.offset]),
    commit:d=>segments=d,restore:d=>segments=d
  })
  const r=c.skip({owner:'trip',id:'1',reason:'ride',durationMs:122*60000})
  assert.equal(r.status,'complete')
  assert.deepEqual(segments,[[1,0,-300],[120,180,-240],[1,181,-240]])
})

import {adopt,instant,owners} from '../src/things/game-clock/owners.ts'
import {CityState} from '../src/city-state.ts'
import {start as home} from '../src/household.ts'
import {roster,syncShift} from '../src/shifts.ts'
import {load} from '../src/supply.ts'
import {enrol} from '../src/learning.ts'
function fixture(){
  const clock=createClock(E),state=new CityState(),h=home(clock.now())
  const people=['p0026','p0005','p0016','p0006','p0027'].map(id=>({id,shift:null}))
  const c={state,p:{elapsed:0},workers:people,drive:{},atTill:()=>false,crowd:{encounters:{active:new Map()},flee:new Map()}}
  const d=state.data
  d.employment={...roster(20804,599),phase:'booked'}
  d.learning=enrol(29958359)
  load(state,29958359)
  owners(clock,c,h,()=>false)
  return {clock,d,h}
}
test('one wait and every intervening deadline settle the same owners',()=>{
  const a=fixture(),b=fixture(),request={owner:'player',id:'1',reason:'course',untilMs:instant(29959800)}
  const receipt=a.clock.preview(request)
  assert.equal(receipt.status,'complete',receipt.error)
  assert.equal(a.d.employment.misses,0)
  assert.equal(a.h.phase,'planned')
  const actual=a.clock.skip(request)
  assert.deepEqual(actual.crossed,receipt.crossed)
  const crossed=[]
  for(const untilMs of new Set([...receipt.crossed.map(e=>e.instant),request.untilMs])){
    crossed.push(...b.clock.skip({...request,id:String(untilMs),untilMs}).crossed)
  }
  assert.deepEqual(crossed,receipt.crossed)
  assert.deepEqual(a.d,b.d)
  assert.deepEqual(a.h,b.h)
  assert.equal(a.h.phase,'retry')
  assert.equal(a.d.learning.now,29959800)
  assert.equal(a.d.employment.misses,1)
  assert.equal(a.d.picnic.checked,true)
  assert.equal(a.d.picnic.minute,1980)
  assert.equal(a.d.supply.minute,1)
})
test('a cashier remains signed in across a minute but walking away ends attendance',()=>{
  const state=new CityState(),s=state.data.employment={...roster(20804,854),phase:'working'}
  const at={day:20804,minute:855,here:true,busy:false,people:[]}
  syncShift(state,at)
  assert.equal(s.phase,'working')
  syncShift(state,{...at,here:false})
  assert.equal(s.phase,'booked')
})
test('first adoption compares whole dates and ignores future plans and damaged stamps',()=>{
  const {d,h}=fixture()
  d.learning.now=20804*1440+1439
  d.employment=roster(20805,20)
  h.date=20812;h.time=-10080
  d.health={latest:Number.MAX_SAFE_INTEGER}
  assert.equal(adopt(E,d,h),instant(20805*1440+20))
})

import {createHost} from '../src/things/feature-modules/index.ts'
import saveState from '../src/things/save-state/thing.ts'
import {createStore} from '../src/things/save-state/store.ts'
import {links,bridge} from '../src/things/game-clock/thing.ts'
import {outlook,waterlooSun} from '../src/weather.ts'
for(const mode of ['incompatible','unavailable','reject','cancel']){
  test('live clock host recovery: '+mode,async t=>{
    t.mock.method(console,'error',()=>{})
    t.mock.method(console,'warn',()=>{})
    const {d,h}=fixture(),city={state:new CityState(),atTill:()=>false,p:{elapsed:0},crowd:{encounters:{active:new Map()},flee:new Map()},workers:[],drive:{}}
    city.state.data=d
    const initial=JSON.stringify({version:2,data:{unknown:true}})
    let bytes=mode==='incompatible'?initial:null
    const backend={getItem(){if(mode==='unavailable')throw Error('Denied');return bytes},setItem(k,v){bytes=v}}
    const weather={value:outlook(waterlooSun(E)),choice:{},project(t){this.value=outlook(waterlooSun(t))}}
    const world={city,clock:{current:()=>weather.value}}
    links.set(city,{weather,transit:{syncTime(){},trains:[]},homes:{s:h,guard:{canSave:()=>true},save:()=>true},refresh(){}})
    let first=true
    const gate=Promise.withResolvers(),entered=Promise.withResolvers()
    const tail={id:'late',requires:['game-clock'],async setup(){
      if(first){
        first=false;entered.resolve()
        if(mode==='reject')throw Error('setup refused')
        if(mode==='cancel')await gate.promise
      }
      return {}
    }}
    const host=createHost([{id:'feature-modules',setup:()=>({})},{...saveState,createStore:items=>createStore(items,()=>backend)},thing,tail],world)
    const startup=host.start()
    if(mode==='cancel'){
      await entered.promise
      host.stop();gate.resolve()
    }
    if(mode==='cancel'||mode==='reject'){
      await assert.rejects(startup)
      assert.equal(bridge(city),undefined)
      assert.equal(weather.projection,undefined)
      assert.equal(bytes,null)
      await host.start()
    }else await startup
    bridge(city).begin(1,false)
    assert.equal(bridge(city).service.now().instant,E+1000)
    host.stop();host.stop()
    assert.equal(weather.projection,undefined)
    assert.equal(city.waitUntil,undefined)
    assert.equal(bridge(city),undefined)
    if(mode==='incompatible')assert.equal(bytes,initial)
    else if(mode==='unavailable')assert.equal(bytes,null)
    else assert.equal(JSON.parse(bytes).data.cursor,E+1000)
  })
}

import {Shift} from '../src/ion.ts'
test('late trips, delays and occupied vehicles retain their service date across midnight',()=>{
  const s=new Shift()
  s.synchronize(20804,86399,172799,false)
  s.delays.set(4235988,5700)
  assert.equal(s.synchronize(20805,600,87000,false),false)
  assert.equal(s.now,87000)
  assert.equal(s.estimated,false)
  assert.equal(s.synchronize(20805,4800,91200,false),false)
  assert.equal(s.synchronize(20805,6000,92400,true),false)
  assert.equal(s.synchronize(20805,6001,92401,false),true)
  assert.equal(s.delays.size,0)
  assert.equal(s.estimated,true)
  assert.equal(s.now,6001)
})
