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
