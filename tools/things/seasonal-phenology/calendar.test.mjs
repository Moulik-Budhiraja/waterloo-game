import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {min,max,day} from '../../../src/things/game-clock/calendar.ts'
import {sandbox} from '../../../src/things/environment-state/sandbox.ts'
import {install as comfort,anchors} from '../../../src/things/temperature-and-comfort/index.ts'
import {install} from '../../../src/things/seasonal-phenology/index.ts'
import {checkWindows} from './windows.mjs'

const april=Date.UTC(2026,3,25,16),oct=Date.UTC(2026,9,15,16),nov=Date.UTC(2026,10,10,17)
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
function setup(t,time=april,options={}){
  const clock=createClock(time)
  const qa=install(clock,options)
  t.after(()=>{qa.stop();clock.stop()})
  return {...qa,...qa.service,clock}
}

test('Toronto elapsed days, not wall minutes, at both transitions and the endpoints',t=>{
  const q=setup(t)
  q.setDepartures(0,0)
  for(const [date,hours] of [['2026-03-08',23],['2026-11-01',25],['2028-02-29',24]]){
    const start=q.clock.resolve(date,0)[0],ms=3600000*hours,s=q.at(start)
    assert.equal(s.dayMs,ms)
    assert.equal(s.position,s.dayKey)
    assert.equal(q.at(start+ms/2).position,s.dayKey+.5)
    assert(q.at(start+ms-1).position<s.dayKey+1)
    assert.equal(q.at(start+ms).position,s.dayKey+1)
  }
  assert.deepEqual(q.clock.resolve('2026-03-08',150),[])
  const [a,b]=q.clock.resolve('2026-11-01',90).map(q.at)
  near(b.position-a.position,1/25)
  near(q.plant('sugar-maple',b).D-q.plant('sugar-maple',a).D,1/900)
  for(const epoch of [min,max,Date.UTC(2028,1,29,17)])assert.equal(q.plant('sugar-maple',q.at(epoch)).state,'dormant')
  assert.equal(q.at(max).date,'9999-12-31')
  assert(q.at(max).position<q.at(max).dayKey+1)
  for(const epoch of [min-1,max+1,NaN,april+.5])assert.throws(()=>q.at(epoch),RangeError)
})

test('all 28 departures in each window, complete replacement on wrong date or invalid anchor',t=>{
  const calls=[]
  const q=setup(t,april,{anchors(date){
    calls.push(date)
    return {low:{date,deltaC:0},high:{date,deltaC:date.endsWith('-14')?7:0}}
  }})
  assert.equal(calls.length,28)
  assert.equal(q.current().spring,-1)
  assert.equal(q.current().autumn,1)
  for(const year of [2027,2028,2026])q.at(Date.UTC(year,5,1))
  assert.equal(calls.length,84)
  for(const key of q.keys())q.plant(key)
  assert.equal(calls.length,84)
  for(const bad of [null,NaN,'2025-03-14']){
    const r=setup(t,april,{anchors(date){
      if(date==='2026-03-14')return bad===null?null:{low:{date,deltaC:bad},high:{date:bad,deltaC:2}}
      return anchors(date,.75)
    }}).current()
    near(r.march.mean,8/28)
    assert.equal(r.september.mean,2)
    assert.equal(r.march.source,'inferred')
    assert.equal(r.september.source,'temperature-and-comfort')
  }
})

test('rounding, signed zero, provider and deterministic fallback agreement',t=>{
  const q=setup(t),r=setup(t,april,{anchors})
  for(const epoch of [min,april,oct,nov,Date.UTC(2028,1,29),max]){
    const s=q.at(epoch),a=r.at(epoch)
    assert(s.inferred&&!a.inferred)
    assert.equal(s.march.mean,a.march.mean)
    assert.equal(s.september.mean,a.september.mean)
  }
  near(q.current().march.mean,8/28)
  near(q.current().september.mean,16/28)
  for(const sign of [-1,1])for(const [d,n] of [[0,0],[.24999,0],[.25,1],[.75,2],[1.25,3],[1.75,4],[10,4]]){
    q.setDepartures(sign*d,sign*d)
    assert.equal(q.current().spring,-sign*n||0)
    assert.equal(q.current().autumn,sign*n||0)
  }
  const prior=q.current()
  for(const x of [NaN,Infinity,undefined,null])assert.throws(()=>q.setDepartures(1,x),RangeError)
  assert.equal(prior,q.current())
})

test('real comfort hooks, pinned thermometer, coalescing and provider changes',t=>{
  const environment=sandbox(april),producer=comfort(environment)
  t.after(()=>{producer.stop();environment.stop()})
  const q=setup(t,oct,{environment,anchors:producer.service.anchors})
  assert.equal(q.current().instant,april)
  const seen=[]
  q.subscribe('observer',s=>seen.push(s))
  environment.replacePins('thermometer',{celsius:-29})
  assert.equal(seen.length,0)
  producer.setDraw(.75)
  assert.equal(q.current().spring,-4)
  near(q.plant('sugar-maple').G,.1)
  producer.setDraw(.75)
  producer.setDraw(0)
  assert.equal(q.current().spring,4)
  producer.setDraw(null)
  assert.deepEqual(seen.map(x=>x.spring),[-4,4,-1])
  assert.equal(environment.bytes().writes,0)
})

test('all bundled flower and release windows at both extremes, leap and ordinary years',t=>{
  for(const start of [april,Date.UTC(2028,3,25,16)]){
    const q=setup(t,start)
    for(const d of [-2,0,2]){
      q.setDepartures(d,d)
      const {keys,windows,probes}=checkWindows(q.service,q.clock)
      assert(keys>=100&&windows>keys&&probes===5*windows)
    }
  }
})

test('independent tissues, hidden flowers, fruit, harvest and nonliving conditions',t=>{
  const q=setup(t,nov)
  q.setDepartures(0,0)
  const oak=q.plant('oak')
  assert.equal(oak,q.plant('oak',q.current(),{fertility:'unknown'}))
  near(oak.D,.5);near(oak.coloured,.5);near(oak.dry,.1);near(oak.cover,.6)
  assert.equal(q.plant('ginkgo').cover,0)
  assert.equal(q.plant('ginkgo').release,1)
  assert(q.plant('ginkgo').fertilityInferred)
  for(const condition of [{juvenile:true},{sex:'male'},{fertility:'sterile'},{fertility:'nonfruiting'}])
    assert.equal(q.plant('ginkgo',q.current(),condition).release,0)
  for(const condition of [{dead:true},{removed:true}]){
    const v=q.plant('spruce',q.current(),condition)
    for(const k of ['G','K','D','green','coloured','dry','cover','leaf','flower','release'])assert.equal(v[k],0,k)
    assert.deepEqual(v.seeds,[0])
  }
  assert.equal(q.plant('corn').harvest,1)
  assert.equal(q.plant('corn',q.current(),{harvested:true}).harvest,0)
  const peak=q.at(Date.UTC(2026,3,12,16))
  assert(q.plant('red-maple',peak).showy)
  assert.equal(q.plant('red-maple',peak).flower,1)
  assert.equal(q.plant('red-maple',peak).G,0)
  const may=q.at(Date.UTC(2026,4,3,16))
  assert.equal(q.plant('sugar-maple',may).flower,1)
  assert.equal(q.plant('sugar-maple',may).showy,false)
  assert.equal(q.plant('crimson-king',q.at(oct)).green,1)
  for(const c of [{removed:true,dead:true},{dead:'yes'},{fertility:'unknowns'},{harvested:true}])
    assert.throws(()=>q.plant('oak',q.current(),c),RangeError)
})

test('intervening years are arithmetic, including evergreen seeds and winter endpoints',t=>{
  let reads=0
  const q=setup(t,april,{anchors:d=>{reads++;return anchors(d)}})
  const span=q.between('oak',min,max)
  assert.equal(span.leaf,8000)
  assert.equal(span.seed,8000)
  assert.equal(span.petal,8000)
  assert.equal(reads,84)
  const green=q.between('spruce',min,max)
  assert.equal(green.leaf,0)
  assert.equal(green.seed,8000)
  for(const c of [{dead:true},{removed:true}]){
    const s=q.between('oak',min,max,c)
    assert.equal(s.leaf+s.seed+s.petal,0)
  }
  assert.equal(q.between('oak',min,max,{juvenile:true}).seed,0)
  assert.equal(q.between('oak',Date.UTC(2026,11,31),Date.UTC(2027,0,2)).leaf,0)
  assert.equal(q.between('oak',nov,nov).leaf,0)
  assert.throws(()=>q.between('oak',nov,oct),RangeError)
  q.setDepartures(0,0)
  near(q.between('oak',oct+10*day,nov).leaf,.4)
})

test('batch registration is atomic, order independent, deeply copied and owned',t=>{
  const q=setup(t)
  const registered=q.current(),original=q.profile('oak')
  for(const bad of [{key:' '},{B:[2,29]},{P:[11,31]},{E:[12,28]},{F:original.B},{F:[10,2]},
    {h:NaN},{h:1.01},{flowers:[[[4,25],[4,25],[5,1]]]},{release:[[[1,4],[1,14],[1,21]]]},
    {provenance:{}},{aliases:['']},{form:'alien'}]){
    assert.throws(()=>q.register('local',[{key:'first',base:'oak'},{key:'bad',base:'oak',...bad}]),RangeError)
    assert.throws(()=>q.profile('local/first'),RangeError)
  }
  for(const batch of [[{key:'fork',base:'ghost'}],[{key:'fork',base:'oak'},{key:'fork',base:'oak'}],
    [{key:'a',base:'b'},{key:'b',base:'a'}]])assert.throws(()=>q.register('local',batch),RangeError)
  assert.equal(q.current(),registered)
  const flowers=[[[4,15],[4,25],[5,1]],[[4,20],[4,30],[5,7]]]
  const remove=q.register('local',[{key:'child',base:'parent',flowers},{key:'parent',base:'oak'}])
  flowers[0][0][1]=5
  assert.equal(q.profile('local/child').flowers[0][0][1],15)
  assert(Object.isFrozen(q.profile('local/child').flowers[0][0]))
  q.setDepartures(0,0)
  assert.equal(q.plant('local/child').flower,1)
  assert.equal(q.between('local/child',min,max).petal,16000)
  const off=q.register('other',[{key:'child',base:'local/child'}])
  remove();remove()
  assert.throws(()=>q.profile('local/child'),RangeError)
  assert.equal(q.plant('other/child').flower,1)
  off()
})

test('partial setup rollback, aborted handles, skipped observers and stale callbacks',t=>{
  const clock=createClock(april)
  t.after(clock.stop)
  const environment={current:clock.now,subscribe(){throw Error('mock setup failure')}}
  assert.throws(()=>install(clock,{environment}),/mock setup failure/)
  let old
  environment.subscribe=(_,fn)=>{old=fn;return ()=>{}}
  const controller=new AbortController()
  const q=install(clock,{environment,signal:controller.signal})
  const events=[]
  q.service.subscribe('first',s=>{remove();events.push(s);throw Error('listener')})
  const remove=q.service.subscribe('second',()=>events.push('removed'))
  q.service.subscribe('last',()=>events.push('last'))
  q.setDepartures(1,1)
  assert.deepEqual(events,[q.service.current(),'last'])
  controller.abort()
  assert.throws(q.service.current,{name:'AbortError'})
  q.stop();q.stop()
  const fresh=install(clock)
  t.after(fresh.stop)
  const prior=fresh.service.current()
  old({instant:nov})
  assert.equal(fresh.service.current(),prior)
  assert.throws(q.clearOverrides,{name:'AbortError'})
  assert.throws(()=>q.service.plant('oak'),{name:'AbortError'})
})

test('scientific evidence outranks conflicting common name and coarse tree types',t=>{
  const q=setup(t,nov)
  const conflict=q.identify({latin:' Acer   PLATANOIDES ',common:'Maple, sugar'})
  assert(conflict.conflict)
  assert.equal(conflict.key,'norway-maple')
  assert.equal(q.identify({latin:"Gingko biloba 'Princeton Sentry'"}).key,'princeton-sentry')
  assert.equal(q.identify({type:2,latin:'Larix laricina'}).key,'tamarack')
  assert.equal(q.identify({type:2,latin:'Larix'}).key,'larch')
  assert.equal(q.identify({type:2}).key,'evergreen')
  assert(q.identify({latin:'Acer cf. saccharinum'}).inferred)
  assert(q.identify({}).inferred)
})

test('a rejected skip is silent and can be retried through the same participant',t=>{
  const q=setup(t,oct)
  const notices=[]
  q.subscribe('events',s=>notices.push(s.instant))
  let reject=true
  const off=q.clock.participate('storm',{snapshot:()=>({}),nextBoundary:()=>null,
    advance(){},reduce(){},commit(){},restore(){},validate(){return !reject}})
  const request={owner:'wait',id:'1',untilMs:nov,reason:'overnight'}
  const start=q.current()
  assert.equal(q.clock.skip(request).status,'failed')
  assert.equal(q.current(),start)
  assert.deepEqual(notices,[])
  reject=false
  assert.equal(q.clock.skip(request).status,'complete')
  assert.equal(q.clock.skip(request).status,'complete')
  assert.deepEqual(notices,[nov])
  off()
})

test('observer registrations preserve revision order and historical probes stay silent',t=>{
  const q=setup(t)
  const start=q.current().revision,seen=[]
  let off
  q.subscribe('installer',()=>{
    if(!off)off=q.register('nursery',[{base:'oak',key:'young'}])
  })
  q.subscribe('observer',s=>seen.push(s.revision))
  q.setDepartures(1,0)
  q.between('oak',april,nov)
  q.at(max)
  assert.deepEqual(seen,[start+1,start+2])
  off()
  assert.deepEqual(seen,[start+1,start+2,start+3])
  assert.throws(()=>q.plant('oak',{...q.current(),position:NaN}),RangeError)
})
