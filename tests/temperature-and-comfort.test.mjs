import test from 'node:test'
import assert from 'node:assert/strict'
import {Waterloo,skies} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {min,max,day} from '../src/things/game-clock/calendar.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {sandbox} from '../src/things/environment-state/sandbox.ts'
import {anchors,curve,derive,id,install} from '../src/things/temperature-and-comfort/index.ts'
import {constrain,readFront,saturation} from '../src/things/temperature-and-comfort/air.ts'
import {normals,extremes} from '../tools/things/temperature-and-comfort/probes.mjs'

const jan=Date.UTC(2026,0,15,11),jul=Date.UTC(2026,6,15,20),h=3600000
const point={x:57.8,y:5.207,z:58.1}
const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
function pair(s,t,r){near(s.celsius,t);near(s.humidityPct,r)}
const packet={time:jul,source:'Open-Meteo',code:0,celsius:20,humidityPct:50,cloud:0,rate:0,wind:18,direction:270}
const dry={sky:'Clear',precipitation:'none',rateMmH:0},snow={sky:'Snow',precipitation:'snow',rateMmH:1}
const transition={instant:jul,weight:.5,outgoing:dry,incoming:snow}
function fixture(t,when=jul,config={},frontAt){
  const env=sandbox(when,config)
  const instance=install(env,frontAt)
  t.after(()=>{instance.stop();env.stop()})
  return {...instance,env,...instance.service}
}

test('winter, summer and all station anchors with reproducible cold, humid and cool departures',t=>{
  const qa=fixture(t,jan)
  qa.env.replacePins('debug',{...dry,wind:[3,4]})
  assert.equal(normals(qa).length,24)
  pair(qa.current(),-10.3,85.2)
  near(qa.current().windChill,-17.821933)
  qa.setDraw(0)
  near(qa.current().apparent,-40.342309)
  qa.setDraw(null)
  near(qa.curve(jan).from.draw,.598371)
  pair(qa.current(),-10.3,85.2)
  const summer=fixture(t)
  summer.setDraw(.5)
  pair(summer.current(),26.6,55.5)
  near(summer.current().apparent,31.760326)
  near(summer.current().dewPointC,16.946451)
  summer.setDraw(0)
  pair(summer.current(),30.6,65.5)
  near(summer.current().humidex,40.986264)
  summer.setDraw(45/181)
  pair(summer.current(),22.6,55.5)
})

test('Gregorian fifteenths, elapsed cosine weights, midnight, leap day and clock ends',()=>{
  near(anchors('2026-04-30',.5).low.celsius,3.15)
  near(anchors('2028-02-29',.5).low.celsius,-10.3+14/29*4.7)
  near(anchors('2026-01-01',.5).low.celsius,-6.3-17/31*4)
  near(curve(jan+4.5*h,.5).weight,.5)
  near(curve(jan+16.5*h,.5).weight,.5)
  for(const time of [min,max,jan,jul,Date.UTC(2028,1,29,5)]){
    const s=curve(time)
    assert(s.from.instant<=time&&time<s.to.instant)
    assert(Number.isFinite(s.celsius)&&Number.isFinite(s.humidityPct))
    assert(Object.isFrozen(s.from)&&Object.isFrozen(s))
  }
  assert.equal(curve(min).from.date,'1999-12-31')
  assert.equal(curve(max).to.date,'+010000-01-01')
  for(const edge of ['2026-01-01T05:00Z','2026-03-08T07:00Z','2026-11-01T06:00Z','2028-02-29T05:00Z']){
    const time=Date.parse(edge)
    for(const key of ['celsius','humidityPct'])near(curve(time-1)[key],curve(time+1)[key],.00001)
  }
  const first=Date.parse('2026-11-01T01:30-04:00')
  assert.notEqual(curve(first).celsius,curve(first+h).celsius)
  for(const time of [min-1,max+1,NaN,jan+.1])assert.throws(()=>curve(time),RangeError)
  assert.throws(()=>anchors('2026-02-29'),RangeError)
})

test('two-day block identity, exact cutoffs, neighbouring dates and query order',()=>{
  for(const [month,width] of [[1,2/186],[2,2/167],[7,45/181],[8,36/177]]){
    const at=draw=>curve(Date.UTC(2026,month-1,15,20),draw).from
    assert.equal(at(width-1e-8).deltaC,month<3?-18:4)
    assert.equal(at(width).deltaC,month<3?-2:-4)
    assert.equal(at(month<3?.25:2*width).deltaC,0)
    assert.equal(at(.75).deltaC,month<3?2:0)
    assert.equal(at(1-Number.EPSILON).deltaC,month<3?2:0)
  }
  const a=curve(jan),b=curve(jan+day)
  assert.equal(a.from.draw,b.from.draw)
  assert.notEqual(a.from.draw,curve(jan+2*day).from.draw)
  assert.notEqual(a.from.draw,curve(jan+365*day).from.draw)
  const end=curve(Date.UTC(2026,0,31,22))
  assert.equal(end.from.seed,20260115)
  assert.equal(end.to.seed,20260200)
  assert.deepEqual(end.to,anchors('2026-02-01').low)
  assert.deepEqual(curve(jan),a)
})

test('indices, extreme humidity, precision and invalid inputs',t=>{
  const qa=fixture(t)
  assert.equal(extremes(qa).length,11)
  const s=qa.current()
  near(qa.derive({...s,celsius:0,wind:[4.999999/3.6,0]}).windChill,-1.59)
  near(derive({...s,celsius:20,humidityPct:611.2/saturation(20)}).dewPointC,0)
  assert(Number.isFinite(qa.derive({...s,humidityPct:Number.MIN_VALUE,celsius:-70}).dewPointC))
  for(const fields of [{humidityPct:101},{humidityPct:NaN},{celsius:Infinity},{celsius:-71},{wind:[0,26]},{wind:[NaN,0]}])
    assert.throws(()=>qa.derive({...s,...fields}),RangeError)
  for(const r of [1,-1,NaN,Infinity,undefined,'0']){
    assert.throws(()=>qa.setDraw(r),RangeError)
    assert.equal(s,qa.current())
  }
})

test('phase limits, all humidity floors, fog precedence and blend endpoints',()=>{
  const air={celsius:2,humidityPct:60}
  const s={...dry,instant:jul,origins:{}}
  for(const w of [0,.5,1])pair(constrain(air,s,readFront({...transition,weight:w})),2-w,60+25*w)
  for(const [p,floor] of [['none',0],['snow',85],['icePellets',85],['rain',95],['drizzle',95],['freezingRain',95],['mixed',95],['hail',95]]){
    for(const r of [0,floor,100])near(constrain({...air,humidityPct:r},{...s,precipitation:p},null).humidityPct,Math.max(floor,r))
  }
  for(const [p,from,to] of [['freezingRain',-6,-5],['freezingRain',-5,-5],['freezingRain',0,0],['freezingRain',1,0],
    ['snow',2,1],['snow',1,1],['rain',0,.5],['rain',.5,.5],['drizzle',-3,.5],['icePellets',2,2]])
    pair(constrain({...air,celsius:from},{...s,sky:'Fog',precipitation:p},null),to,100)
})

test('front snapshots, pin precedence and synchronous fallback for invalid, failed and late records',t=>{
  let value=transition
  const qa=fixture(t,jul,{},()=>{if(value==='fault')throw Error('front');return value})
  qa.setDraw(.5)
  pair(qa.current(),13.8,70.25)
  const copy=structuredClone(transition)
  qa.setFront(copy)
  copy.incoming.precipitation='rain'
  qa.env.invalidate(id)
  pair(qa.current(),13.8,70.25)
  qa.env.replacePins('test',{...snow})
  pair(qa.current(),1,85)
  qa.env.replacePins('test',{sky:'Clear'})
  pair(qa.current(),26.6,55.5)
  qa.env.clearPins('test')
  qa.setFront(null)
  for(value of [null,{...transition,instant:jul-1},{...transition,weight:2},{...transition,incoming:{...snow,rateMmH:NaN}},
    {...transition,outgoing:{...dry,rateMmH:1}},Promise.resolve(transition),'fault']){
    qa.env.invalidate(id)
    pair(qa.current(),26.6,55.5)
    assert.deepEqual(qa.env.trace().failures,[])
  }
  value=transition
  qa.env.invalidate(id)
  pair(qa.current(),13.8,70.25)
})

test('preserve reports per field, including missing airport RH, first failure and exact wall-age boundaries',t=>{
  for(const [source,minutes] of [['CYKF',92],['Open-Meteo',55]]){
    const qa=fixture(t),{env}=qa
    qa.setDraw(.5)
    env.inject({...packet,source,humidityPct:source==='CYKF'?undefined:50})
    assert.equal(env.advanceWall(jul+minutes*60000).source,'report')
    assert.equal(env.advanceWall(jul+minutes*60000+1).source,'cached')
    env.advanceWall(jul+10800000)
    const s=qa.current()
    assert.equal(s.source,'cached')
    pair(s,20,source==='CYKF'?55.5:50)
    assert.deepEqual(s.inferred,source==='CYKF'?['humidityPct']:[])
    env.advanceWall(jul+10800001)
    pair(qa.current(),26.6,55.5)
    assert.equal(qa.current().source,'offline')
    env.inject({...packet,humidityPct:0})
    env.fail()
    pair(qa.current(),20,0)
    assert.equal(qa.current().source,'cached')
    env.inject({...packet,humidityPct:101})
    pair(qa.current(),20,55.5)
    assert.equal(env.bytes().writes,0)
  }
})

test('automatic provider estimates, independent omissions, global and local pins and capture release',t=>{
  const qa=fixture(t),{env}=qa
  qa.setDraw(.5)
  env.inject(packet)
  let weather={...snow,celsius:-5,humidityPct:100}
  const off=env.register('weather-system','weather-system',()=>weather)
  pair(qa.current(),1,85)
  assert.deepEqual(qa.current().inferred,['celsius','humidityPct'])
  weather={...snow,humidityPct:100}
  env.invalidate('weather-system')
  pair(qa.current(),20,85)
  assert.deepEqual(qa.current().inferred,['humidityPct'])
  weather={...snow,celsius:-5}
  env.invalidate('weather-system')
  pair(qa.current(),1,50)
  assert.deepEqual(qa.current().inferred,['celsius'])
  env.replacePins('debug',{global:{celsius:-3},local:[{surface:'floor',values:{celsius:21,humidityPct:100}}]})
  pair(qa.current(),-3,50)
  const inside=qa.at({...point,surface:'floor',enclosure:{exposure:'inside'}})
  pair(inside,21,100)
  assert.equal(inside.windKmh,0)
  assert.equal(inside.precipitation,'none')
  assert.deepEqual(inside.inferred,[])
  assert(inside.humidex>21)
  env.clearPins('debug')
  off()
  env.capture({wind:[3,4]})
  env.refresh()
  env.advanceWall(jul+10800001)
  qa.setDraw(0)
  pair(qa.current(),20,50)
  env.release()
  pair(qa.current(),30.6,65.5)
})

test('six explicit presets survive spells, failed feed and pin release',t=>{
  const values=[[19,45],[19,55],[19,75],[19,100],[9,95],[-3,85]]
  for(const [i,sky] of skies.entries()){
    const qa=fixture(t,jul,{sky})
    qa.setDraw(0)
    qa.env.inject(packet)
    qa.env.fail()
    assert.equal(qa.current().source,'manual')
    pair(qa.current(),...values[i])
    qa.env.replacePins('debug',{celsius:0,humidityPct:10})
    pair(qa.current(),0,10)
    qa.env.clearPins('debug')
    pair(qa.current(),...values[i])
    assert.deepEqual(qa.current().inferred,[])
  }
})

test('read after publish, no nested lookups, one delivery, exposure and stopped generation',t=>{
  const qa=fixture(t,jan),{env}=qa,seen=[]
  assert(Object.isFrozen(qa.service))
  const off=qa.subscribe('observer',e=>seen.push([e,qa.current()]))
  env.replacePins('check',{celsius:-10,humidityPct:85})
  const open=qa.at({...point,enclosure:{exposure:'open'}})
  const inside=qa.at({...point,enclosure:{exposure:'inside'}})
  const covered=qa.at({...point,enclosure:{exposure:'covered'}})
  assert.equal(inside.windChill,null)
  near(covered.apparent,-14.890286)
  near(open.apparent,covered.apparent)
  assert.equal(seen.length,1)
  const [[event,s]]=seen
  assert.equal(event.revision,s.revision)
  assert.equal(event.instant,s.instant)
  assert(event.changed.includes('celsius'))
  assert.equal(s,qa.current())
  let fromReader
  const remove=env.register('surface-weather-layer','surface-weather-layer',sample=>{
    fromReader=qa.derive(sample)
  })
  const local=qa.at(point)
  assert.equal(fromReader.celsius,local.celsius)
  assert.equal(fromReader.apparent,local.apparent)
  assert.equal(local.ice,0)
  assert.deepEqual(env.trace().failures,[])
  remove()
  const before=seen.length,late=()=>qa.setDraw(0)
  assert.throws(()=>install(env),RangeError)
  qa.stop();qa.stop();off()
  assert.equal(seen.length,before)
  const next=install(env)
  for(const fn of [qa.current,()=>qa.derive(s),()=>qa.curve(jan),()=>qa.at(point),late])
    assert.throws(fn,{name:'AbortError'})
  const held=env.current()
  assert.throws(late,{name:'AbortError'})
  assert.equal(env.current(),held)
  next.stop()
})

test('committed clock projection through preview, interruption, retry, resume and reload',t=>{
  const start=Date.parse('2026-11-01T01:30-04:00'),target=start+5*h
  const clock=createClock(start),w=new Waterloo(true)
  w.projection=()=>clock.now().instant
  const env=createEnvironment(clock,()=>w.value,w)
  const off=clock.subscribe('projection',e=>{if(!('kind' in e))env.refresh()})
  const qa=install(env)
  t.after(()=>{qa.stop();off();env.stop();clock.stop()})
  const req={owner:'trip',id:'1',reason:'ride',untilMs:target}
  clock.registerSchedule('phone','calls',{once:[{id:'ring',instant:start+h,kind:'interrupt',reason:'call'}]})
  const before=qa.service.current()
  assert.equal(clock.preview(req).reached,start+h)
  assert.equal(before,qa.service.current())
  assert.equal(clock.skip(req).status,'interrupted')
  const reached=qa.service.current()
  assert.equal(reached.instant,start+h)
  assert.equal(reached.celsius,curve(start+h).celsius)
  assert.notEqual(before.celsius,reached.celsius)
  assert.equal(w.value.celsius,reached.celsius)
  clock.skip(req)
  assert.equal(qa.service.current(),reached)
  assert.equal(clock.skip({...req,id:'2'}).status,'complete')
  const final=qa.service.current()
  assert.equal(final.instant,target)
  assert.equal(final.celsius,curve(target).celsius)
  const resumed=createClock(start,{saved:clock.save()})
  const replay=fixture(t,resumed.now().instant)
  pair(replay.current(),final.celsius,final.humidityPct)
  resumed.stop()
})

test('bad projection falls through, then recovers on the next valid projection',t=>{
  const env=sandbox(jan)
  let fault=true
  const qa=install({...env,register(owner,slot,reader){
    return env.register(owner,slot,s=>reader(fault?{...s,instant:NaN}:s))
  }})
  t.after(()=>{qa.stop();env.stop()})
  pair(env.current(),19,55)
  assert.deepEqual(env.trace().failures,[id])
  fault=false
  env.invalidate(id)
  pair(env.current(),-10.3,85.2)
  assert.deepEqual(env.trace().failures,[])
})

test('feature startup interrupted after registration cleans up and reattaches once',async t=>{
  const {default:thing}=await import('../src/things/temperature-and-comfort/thing.ts')
  const {createHost}=await import('../src/things/feature-modules/index.ts')
  const env=sandbox(jan)
  const opened=Promise.withResolvers(),finish=Promise.withResolvers()
  let active=0,removed=0,service
  const counted={...env,register(...args){
    const off=env.register(...args)
    active++
    return ()=>{active--;removed++;off()}
  }}
  const host=createHost([
    {id:'feature-modules',setup:()=>({})},{id:'game-clock',setup:()=>({})},
    {id:'environment-state',setup:()=>({service:counted})},thing,
    {id:'reader',requires:[id],async setup(ctx){
      service=ctx.get(id)
      opened.resolve()
      await finish.promise
      return {}
    }}
  ],{city:{},clock:{current:()=>({})}})
  t.after(()=>{host.stop();env.stop()})
  const pending=host.start()
  await opened.promise
  const old=service
  assert.equal(active,1)
  host.stop()
  finish.resolve()
  await assert.rejects(pending,{name:'AbortError'})
  assert.deepEqual([active,removed],[0,1])
  pair(env.current(),19,55)
  await host.start()
  assert.throws(old.current,{name:'AbortError'})
  pair(service.current(),-10.3,85.2)
  assert.deepEqual([active,removed],[1,1])
  host.stop();host.stop()
  assert.deepEqual([active,removed],[0,2])
})
