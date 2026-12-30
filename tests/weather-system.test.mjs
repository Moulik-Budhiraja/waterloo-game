import test from 'node:test'
import assert from 'node:assert/strict'
import {verify} from '../tools/things/weather-system/cases.mjs'
import {integration} from '../tools/things/weather-system/integration.mjs'
import {controls} from '../src/things/weather-system/capture.ts'
import {probes} from '../src/things/weather-system/sandbox.ts'
import {createWeather} from '../src/things/weather-system/index.ts'
import {draw,rows,validateClimate} from '../src/things/weather-system/climate.ts'
import {accepts,install} from '../src/things/weather-system/world.ts'
import weather from '../src/things/weather-system/thing.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {createStore} from '../src/things/save-state/store.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {min,max} from '../src/things/game-clock/calendar.ts'
import {Waterloo,outlook,waterlooSun} from '../src/weather.ts'

const Q=1791306000000,H=3600000
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' versus '+y)
const O={1:.2,2:.2,8:.6}
for(const [i,title] of ['dated normals and deterministic replay','ramps, shoulders and midnight integrals',
  'thirteen labels and conditional cutoffs','Toronto gaps, folds, recovery and interruption'].entries()){
  test(title,()=>verify(i+1,probes()))
}

test('model validation, corrupt rows and exact save schema including zero',()=>{
  validateClimate()
  for(const patch of [{wetDays:32},{liquidDays:0},{waterMm:0},{speedKmh:NaN},{snowCm:-1},{wind:[26,0]},{thunder:2}]){
    assert.throws(()=>validateClimate([{...rows[0],...patch},...rows.slice(1)]),RangeError)
  }
  assert.throws(()=>validateClimate(rows.slice(1)),RangeError)
  for(const seed of [0,17,4294967295])assert(accepts({seed,model:1}))
  for(const bad of [null,[],{},...[-1,NaN,1.5,4294967296,'0'].map(seed=>({seed,model:1})),
    {seed:0,model:1,cursor:Q},{seed:0,model:2}])assert(!accepts(bad))
  assert.equal(draw(0,0,0),0)
  assert.deepEqual([0,17,4294967295].map(seed=>[0,1,11].map(stream=>draw(seed,20732,stream)*2**32)),
    [[1129650214,3852497329,2358314895],[39763479,298161823,161248081],[599470358,2668225910,468818693]])
  const qa=probes(),s=qa.sandbox(17,Q,{bytes:JSON.stringify({version:1,data:{seed:0,model:1}})})
  assert.deepEqual(s.save(),{seed:0,model:1})
  assert.equal(qa.trace().writes,0)
  qa.stop()
})

test('immutable readings, empty ranges, invalid queries and iterator disposal',()=>{
  const qa=probes(),s=qa.sandbox(17,Q)
  qa.force({'*':O})
  const plan=s.plan('2026-10-06')
  assert.throws(()=>{plan.phases[0].start=0},TypeError)
  assert.throws(()=>{s.at(Q).wind[0]=0},TypeError)
  assert.throws(()=>s.plan('2026-04-31'),RangeError)
  for(const value of [min-1,max+1,Infinity,NaN,Q+.5]){
    assert.throws(()=>s.at(value),RangeError)
    assert.throws(()=>s.between(Q,value),RangeError)
  }
  for(const fixture of [{'2026-04-31':{}},{'*':{12:.2}},{'*':{1:Infinity}},{'*':{1:'0'}}]){
    assert.throws(()=>s.force(fixture),RangeError)
    assert.equal(s.plan('2026-10-06'),plan)
  }
  assert.throws(()=>s.totals(Q,Q-1),RangeError)
  assert.deepEqual([...s.between(Q,Q)],[])
  assert.deepEqual(s.totals(Q,Q),{waterMm:0,newSnowCm:0,freezingLiquidMm:0,liquidMm:0})
  const stream=s.between(Q,Q+H*6)
  assert(Object.isFrozen(stream.next().value))
  qa.stop()
  for(const stale of [s.current,()=>s.at(Q),()=>s.plan('2026-10-06'),()=>stream.next(),s.save]){
    assert.throws(stale,{name:'AbortError'})
  }
})

test('unchanged queries, override precedence, listener ordering, exceptions and cleanup',()=>{
  const clock=createClock(Q),env=createEnvironment(clock,()=>outlook(waterlooSun(Q),null,'Clear'))
  const s=createWeather(clock,env,0,{manual:()=>'Clear'})
  const seen=[]
  const remove=s.subscribe('first',pair=>{seen.push(pair.revision);removeNext();throw Error('observer')})
  const removeNext=s.subscribe('second',()=>seen.push('removed'))
  s.subscribe('third',pair=>seen.push(pair.effective.sky))
  assert.throws(()=>s.subscribe('third',()=>{}),RangeError)
  assert.throws(()=>createWeather(clock,env,17),RangeError)
  const pair=s.current(),stats=s.stats()
  for(let i=0;i<1000;i++)assert.equal(s.current(),pair)
  assert.deepEqual(stats,s.stats())
  env.refresh()
  assert.deepEqual(seen,[])
  env.replacePins('debug',{precipitation:'rain',rateMmH:2})
  const snapshot=s.snapshotOverrides()
  assert.equal(s.current().source,'pin')
  assert.deepEqual(seen,[2,'Rain'])
  remove();remove()
  env.clearPins('debug')
  assert.deepEqual(seen,[2,'Rain','Clear'])
  assert.equal(s.effectiveAt(Q+H,snapshot).rateMmH,2)
  assert.equal(s.current().effective.sky,'Clear')
  assert.deepEqual(s.at(Q),pair.natural)
  s.stop();env.stop();clock.stop()
})

test('host adopts the seed, checkpoints once after readiness, and releases the old service',async()=>{
  let raw=null,writes=0,service
  const store=createStore([weather],()=>({getItem:()=>raw,setItem(_,value){raw=value;writes++}}))
  const local=outlook(waterlooSun(Q),null,'Clear')
  const clock=createClock(Q),env=createEnvironment(clock,()=>local)
  const entries=[
    {id:'game-clock',setup:()=>({service:clock})},
    {id:'environment-state',setup:()=>({service:env})},
    {id:'save-state',setup:ctx=>({service:store.connect(ctx.signal)})},
    weather,{id:'reader',requires:['weather-system'],setup(ctx){service=ctx.get('weather-system');return {}}}]
  const host=createHost(entries,{city:{},clock:{current:()=>local}},store)
  await host.start()
  const old=service,forecast=service.plan('2026-10-06')
  for(let i=0;i<5;i++)host.update({dt:.01,elapsed:.01*i,local})
  assert.equal(writes,1)
  assert.deepEqual(JSON.parse(raw),{version:1,data:service.save()})
  assert.equal(service.durability(),'durable')
  host.stop();host.stop()
  assert.throws(old.current,{name:'AbortError'})
  await host.start()
  assert.deepEqual(service.plan('2026-10-06'),forecast)
  host.stop()
  assert.equal(writes,1)
  env.stop();clock.stop()
})

test('a year of exact water totals agrees with all unforced date budgets in common and leap years',()=>{
  const qa=probes(),s=qa.sandbox(17,Q)
  for(const year of [2026,2028]){
    let water=0,liquid=0,snow=0,freezing=0
    const start=s.plan(year+'-01-01').start,end=s.plan((year+1)+'-01-01').start
    for(let day=start;day<end;){
      const p=s.plan(s.clock.at(day).date)
      for(const f of p.phases){
        water+=f.amountMm
        if(f.family==='liquid')liquid+=f.amountMm
        else snow+=f.amountMm
        if(f.kind==='freezing rain')freezing+=f.amountMm
        if(p.row.month>=6&&p.row.month<=9)assert(f.family==='liquid'&&f.kind!=='freezing rain')
      }
      day=p.end
    }
    const actual=s.totals(start,end)
    near(actual.waterMm,water);near(actual.newSnowCm,snow);near(actual.liquidMm,liquid);near(actual.freezingLiquidMm,freezing)
    assert.equal(s.stats().cached,10)
  }
  qa.stop()
})

test('two cloud crossings inside one half hour survive a reversal of the midnight blend',()=>{
  const qa=probes(),s=qa.sandbox(17,Q)
  qa.force({'*':{0:.8,1:.2,2:.2,8:0},'2026-10-04':{0:.1,1:.99,2:.99}})
  const {start}=s.plan('2026-10-06')
  const events=[...s.between(start,start+H)].filter(e=>e.changed)
  assert.deepEqual(events.map(e=>[e.instant-start,e.state]),[[106480,'few clouds'],[1373318,'broken'],[1800000,'overcast']])
  for(const e of events){
    assert.notEqual(s.at(e.instant-1).state,e.state)
    assert.equal(s.at(e.instant-1).nextBoundary,e.instant)
  }
  qa.stop()
})

test('cross-year snow front blends monthly targets, with no midnight shoulder or double counting',()=>{
  const qa=probes(),s=qa.sandbox(17,Q)
  const snow={1:.3,3:.9,5:.8}
  qa.force({'*':snow,'2026-12-31':{...snow,11:.05},'2027-01-01':{...snow,3:.99}})
  const a=s.plan('2026-12-31'),b=s.plan('2027-01-01'),m=b.start
  assert.equal(a.phases[0].id,b.phases[0].id)
  assert.equal(a.phases[0].midnight,m)
  for(const t of [m-1,m,m+1])assert.equal(s.at(t).state,'steady snow')
  near(s.at(m).celsius,(-2.8-6.3)/2)
  near(s.at(m).wind[0],(16.2+16.5)*.75/3.6)
  near(s.at(m).rateMmH,Math.min(a.phases[0].amountMm,b.phases[0].amountMm)/3.5)
  for(const d of [a,b])near(s.totals(d.start,d.end).newSnowCm,d.phases[0].amountMm)
  const parts=[m-4*H,m-H-1531,m-91055,m+987654,m+3*H+1,m+4*H]
  const sum=parts.slice(1).reduce((v,t,i)=>v+s.totals(parts[i],t).waterMm,0)
  near(sum,a.phases[0].amountMm+b.phases[0].amountMm)
  qa.stop()
})

test('flurries and storms keep continuous physical fields across instantaneous label changes',()=>{
  const qa=probes(),s=qa.sandbox(17,Q)
  for(const [d,draws,v,factor,temperature] of [
    ['2026-01-06',{1:.2,3:.9,5:0},350,3,-6.3],['2026-07-06',{1:.2,4:.9},1500,2.5,20.2],
    ['2026-01-06',{1:.55,6:0},3000,1.25,-1]]){
    qa.force({'*':draws})
    const p=s.plan(d),f=p.phases[0]
    near(s.at(f.start+.1*H).gain,.191296)
    near(s.at(f.start).gain,0);near(s.at(f.end).gain,0)
    for(const t of [f.start+1,f.peakStart-1,f.peakStart,f.peakEnd,f.end-1]){
      const r=s.at(t)
      near(r.celsius,temperature);near(r.cloud,1)
      near(Math.hypot(...r.wind),p.row.speedKmh/3.6*factor)
      near(r.humidityPct,f.family==='snow'?90:95)
      if(t>=f.peakStart&&t<=f.peakEnd)near(r.visibilityM,v)
      assert(r.rateMmH>0)
    }
  }
  qa.stop()
})

test('projection, report expiry, failures, exact fades and picnic decisions',()=>{
  const {readings,history}=integration(probes())
  assert.equal(readings.length,36)
  for(const row of history)assert.equal(row.history.filter(line=>line.includes('cancelled')).length,Number(row.mode!=='manual'))
})

test('live projection follows a joined front and both occurrences of a repeated hour',()=>{
  const qa=probes(),s=qa.sandbox(0,Q)
  s.force({'*':O,'2026-10-06':{...O,11:.1}})
  s.select()
  const midnight=s.plan('2026-10-07').start
  const phase=s.at(midnight).phaseId
  for(const t of [midnight-1,midnight,midnight+1]){
    s.project(t)
    const pair=s.current()
    assert.equal(pair.natural.phaseId,phase)
    near(pair.effective.rateMmH,s.plan('2026-10-06').phases[0].amountMm/3.5)
  }
  const zero=Object.fromEntries(Array.from({length:12},(_,i)=>[i,0]))
  s.force({'*':zero})
  const fold=s.clock.resolve('2026-11-01',90)
  const rates=fold.map(t=>{s.project(t);return s.current().effective.rateMmH})
  assert(rates[0]>0)
  near(rates[0]*2,rates[1])
  const gap=Date.parse('2026-03-08T07:00Z')
  assert.equal(s.project(gap).minute,180)
  assert.equal(s.current().natural.stage,'peak')
  qa.stop()
})

test('snapshots freeze overrides while natural rain, phase and hourly totals evolve',()=>{
  const qa=probes(),s=qa.sandbox(0,Q)
  s.force({'*':O});s.select()
  const automatic=s.snapshotOverrides()
  assert.deepEqual(s.effectiveAt(Q,automatic),s.current().effective)
  s.env.replacePins('debug',{precipitation:'none',rateMmH:0})
  const dry=s.snapshotOverrides()
  s.env.replacePins('capture',{precipitation:'snow',rateMmH:1})
  const snow=s.snapshotOverrides()
  assert.throws(()=>s.env.replacePins('capture',{precipitation:'none',rateMmH:1}),RangeError)
  near(s.current().effective.snow,.546)
  s.env.clearPins('capture')
  assert.equal(s.current().effective.sky,'Overcast')
  s.env.clearPins('debug')
  assert.equal(s.current().effective.sky,'Rain')
  s.select('Clear')
  assert.equal(s.effectiveAt(Q+4*H,automatic).sky,'Clear')
  near(s.effectiveTotals(Q-H,Q+3*H,automatic).liquidMm,s.plan('2026-10-06').phases[0].amountMm)
  near(s.effectiveTotals(Q-H,Q+3*H,dry).waterMm,0)
  near(s.effectiveTotals(Q-H,Q+3*H,snow).newSnowCm,4)
  s.select()
  s.env.replacePins('debug',{storm:true})
  const forecast=s.forecast()
  s.env.clearPins('debug')
  assert.equal(forecast.at(Q+5*H),true)
  assert.equal(forecast.next(Q,Q+5*H),null)
  qa.stop()
})

test('the permit releases exactly at 20:30 and the next inspection waits for the storm to end',()=>{
  const qa=probes(),s=qa.sandbox(17,Date.parse('2026-07-06T19:00Z'))
  const d=s.picnic()
  const advance=iso=>{
    const receipt=s.clock.skip({owner:'picnic',id:String(Date.parse(iso)),reason:'wait',untilMs:Date.parse(iso)})
    assert.equal(receipt.status,'complete',receipt.error)
    return receipt
  }
  advance('2026-07-07T00:29:59.999Z')
  assert.equal(d.picnic.permit,'confirmed')
  advance('2026-07-07T00:30Z')
  assert.deepEqual([d.picnic.permit,d.picnic.minute],['released',1230])
  // 08:00 onset, 09:00–11:00 storm. The inspection is due at 09:00.
  s.force({'*':{1:.2,4:.9,8:.4}})
  s.select()
  advance('2026-07-07T13:00Z')
  assert.equal(s.current().effective.storm,true)
  assert.equal(d.picnic.checked,false)
  const receipt=advance('2026-07-07T19:00Z')
  assert(receipt.crossed.some(e=>e.id==='picnic-storm'&&e.instant===Date.parse('2026-07-07T15:00Z')))
  assert.equal(d.picnic.checked,true)
  assert.equal(d.picnic.minute,1440+11*60)
  const f=s.forecast()
  qa.stop()
  assert.throws(()=>f.at(Q),{name:'AbortError'})
})

test('one accepted weather sample drives both channels through the capture freeze',()=>{
  const clock=createClock(Q),w=new Waterloo(true)
  w.projection=()=>Q
  const env=createEnvironment(clock,()=>w.value,w)
  let gain=.5,count=0
  const off=env.register('changing','weather-system',()=>({precipitation:'snow',rateMmH:1}),
    ()=>{count++;return {gain,dryMist:.19}})
  env.capture({});env.replacePins('debug',{cloud:.31})
  near(w.value.snow,.273);near(w.value.mist,.19)
  const before=count
  gain=.9
  env.invalidate('changing')
  env.replacePins('debug',{cloud:.32})
  near(w.value.snow,.273)
  assert.equal(count,before)
  env.release()
  near(w.value.snow,.546*.9)
  env.replacePins('debug',{snowDepthM:.25,precipitation:'snow'})
  near(w.value.snow,.546);near(w.value.snowDepthM,.25)
  assert.equal(w.value.presentation,undefined)
  off();env.stop();clock.stop()
})

test('capture keeps a zero seed and clock pin through cancellation and rejects bad rows before applying',async()=>{
  const clock=createClock(Q),w=new Waterloo(true),cleanup=[]
  w.refresh=async()=>{}
  w.projection=()=>Q
  w.choice={sky:'Clear',minute:780}
  const env=createEnvironment(clock,()=>w.value,w)
  const world=install(clock,env,{seed:23,model:1},fn=>cleanup.push(fn),()=>{},{manual:()=>w.choice.sky})
  const {capture}=controls(w,env,world)
  const params={seed:0,draws:{'*':O},automatic:true}
  for(const bad of [{automatic:1},{unknown:1},{seed:-1},{draws:{'*':{3:1}}}])assert.throws(()=>capture.prepare(bad,17),RangeError)
  assert.equal(w.value.sky,'Clear')
  capture.prepare(params,17)
  capture.dispose()
  assert.deepEqual(w.choice,{sky:'Clear',minute:780})
  assert.equal(env.trace().held,false)
  for(const automatic of [false,true]){
    capture.prepare({...params,automatic},17)
    await capture.ready('published')
    const {current}=capture.observe()
    assert.equal(current.effective.sky,automatic?'Rain':'Clear')
    assert(current.natural.phaseId.startsWith('1/0/'))
    assert.deepEqual(world.save(),{seed:23,model:1})
    capture.dispose()
  }
  cleanup.reverse().forEach(fn=>fn())
  assert.equal(w.value.simulated,undefined)
  env.stop();clock.stop()
})

test('passive planner leaves an existing weather producer in control and freezes its accepted fields',()=>{
  const clock=createClock(Q),w=new Waterloo(true)
  w.projection=()=>Q
  const env=createEnvironment(clock,()=>w.value,w)
  const off=env.register('fixture','weather-system',()=>({sky:'Rain',precipitation:'rain',rateMmH:2,storm:true}))
  const initial=env.current()
  const s=createWeather(clock,env,17)
  assert.equal(s.current().effective,initial)
  const snapshot=s.snapshotOverrides()
  off()
  const effective=s.effectiveAt(Q+H,snapshot)
  assert.deepEqual([effective.sky,effective.storm,effective.rateMmH,effective.origins.precipitation],['Rain',true,2,'provider'])
  assert.equal(s.current().effective.sky,'Partly cloudy')
  assert.equal(s.effectiveAt(Q+H,s.snapshotOverrides()).storm,false)
  s.stop();env.stop();clock.stop()
})
