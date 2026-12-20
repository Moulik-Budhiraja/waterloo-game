import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../src/things/game-clock/index.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {createEphemeris,campus} from '../src/things/sun-moon-ephemeris/index.ts'
import thing from '../src/things/sun-moon-ephemeris/thing.ts'
import {altitude,azimuth,cycles,degrees,lit,lunarRadius,phaseState,rad} from '../src/things/sun-moon-ephemeris/orbits.ts'
import {crossings} from '../src/things/sun-moon-ephemeris/events.ts'
import {horizons,verify} from '../tools/things/sun-moon-ephemeris/cases.mjs'
import {waterlooSun} from '../src/weather.ts'
import {lunarDirection} from '../src/lunar.ts'

const J=Date.parse('2026-06-21T17:24Z'),UW={x:161.84,z:0},K={x:4207.84,z:2222.2}
function fixture(t,clock=createClock(J)){
  const abort=new AbortController(),runtime=createEphemeris(clock,abort.signal)
  t.after(()=>{runtime.stop();clock.stop()})
  return {...runtime,clock,abort}
}
for(const [index,title] of ['solar almanacs and durations','irregular moonsets and transit','USNO phases and JPL directions',
  'Toronto gaps, folds and adjacent days','survey limits, endpoints and cache eviction'].entries()){
  test(title,t=>{
    const {service,stats,clock}=fixture(t)
    const result=verify({n:index+1,rows:horizons()},{service:()=>service,stats},clock)
    assert.ok(result.assertions>100)
  })
}

test('angle conventions, angular sizes and phase extrema',()=>{
  assert.deepEqual([-1,0,359,360].map(degrees),[359,0,359,0])
  assert.deepEqual([-2,-1,0,1,2].map(altitude),[-90,-90,0,90,90])
  assert.deepEqual([[0,0,-1],[1,0,0],[0,0,1],[-1,0,0],[0,1,0],[0,-1,0]].map(azimuth),[0,90,180,270,null,null])
  const phases=[-.25,0,.25,.5,.75,1].map(cycles)
  assert.deepEqual(phases,[.75,0,.25,.5,.75,0])
  assert.deepEqual(phases.map(phaseState),['waning','new','waxing','full','waning','new'])
  assert.deepEqual([-2,-1,0,1,2].map(lit),[1,1,.5,0,0])
  for(const [i,d] of [55,60,65].entries())assert.ok(Math.abs(lunarRadius(d)-[.28377,.26012,.24011][i])<.00001)
})

test('midnight, tangencies, elapsed duration and final partial brackets',()=>{
  const end=86400000,f=t=>t*(end-t)
  assert.deepEqual(crossings(0,end,f),{roots:[{instant:0,rising:true}],aboveMs:end})
  assert.deepEqual(crossings(end,end*2,f),{roots:[{instant:end,rising:false}],aboveMs:0})
  for(const sign of [1,-1]){
    for(const t of [0,1800000,2300000]){
      assert.deepEqual(crossings(0,end,x=>sign*(x-t)**2),{roots:[],aboveMs:sign>0?end:0})
    }
  }
  assert.deepEqual(crossings(0,end+123,t=>t-end-10.25),{roots:[{instant:end+11,rising:true}],aboveMs:112})
  assert.equal(crossings(0,end,()=>1).aboveMs,end)
  assert.equal(crossings(0,end,()=>-1).aboveMs,0)
})

test('extrapolated long days can contain two sets or two rises, even with a last-minute event',t=>{
  const {service}=fixture(t)
  for(const [date,kind] of [['6407-11-04','moonset'],['8958-11-05','moonrise']]){
    const r=service.day(UW,date)
    assert.equal(r.end-r.start,90000000)
    assert.equal(r[kind].length,2)
    const [a,b]=r[kind]
    assert.ok(a.instant>=r.start&&a.instant<b.instant&&b.instant<r.end)
    assert.ok(a.minute<3&&b.minute>1439)
    assert.deepEqual([a.offset,b.offset],[-240,-300])
  }
})

test('manual labels use clock offsets, gap boundary and fractional minutes at the campus station',t=>{
  const {service}=fixture(t)
  const gap=Date.parse('2026-03-08T05:30Z')
  assert.deepEqual(waterlooSun(gap,150.5),waterlooSun(Date.parse('2026-03-08T07:00Z')))
  for(const hour of ['05','06']){
    const start=Date.parse('2026-11-01T'+hour+':00Z'),instant=start+1800123
    const v=waterlooSun(instant),r=service.at(campus,instant)
    assert.deepEqual(waterlooSun(start,v.minute),v)
    assert.deepEqual(v.lunar,lunarDirection(instant,43.4704*rad,-80.5429))
    assert.deepEqual([v.east,v.up,v.south],r.sun)
    assert.deepEqual([v.lunar.x,v.lunar.y,v.lunar.z],r.moonDirection)
    assert.equal(v.moon,r.moonPhase)
    assert.equal(v.offset,r.offset)
  }
  const sunset=waterlooSun(Date.parse('2026-12-18T15:00Z')).sunset
  assert.equal(sunset.toFixed(3),'1007.526')
  assert.equal(Math.round(sunset),1008)
})

test('exact survey inputs, same horizontal site across floors, LRU refresh and immutable publication',t=>{
  const {service,publish,stats}=fixture(t)
  const a=publish(UW,J)
  assert.equal(service.at({...UW,y:400}),a)
  assert.throws(()=>{a.sun[0]=9},TypeError)
  const b=service.at(K,J)
  assert.ok(Math.abs((b.localSiderealDeg-a.localSiderealDeg)*240-12)<.001)
  assert.ok(Math.abs(b.altitude-a.altitude-.02)<.001)
  assert.equal(a.moonPhase,b.moonPhase)
  assert.notDeepEqual(service.at({...UW,x:UW.x+.01},J).sun,a.sun)
  const dates=Array.from({length:17},(_,i)=>'2026-06-'+String(i+1).padStart(2,'0'))
  const first=dates.slice(0,16).map(date=>service.day(UW,date))
  assert.equal(first[0],service.day({...UW,y:-2},dates[0]))
  service.day(UW,dates[16])
  assert.equal(first[0],service.day(UW,dates[0]))
  assert.notEqual(first[1],service.day(UW,dates[1]))
  assert.equal(stats().searches,18)
  assert.equal(service.current(),a)
})

test('preview, refusal, interruption, movement, failed skip, recovery and reload',t=>{
  const {service,clock,publish,stats}=fixture(t)
  const current=publish(UW,J),after=J+2*86400000
  const request={owner:'sky',id:'1',reason:'wait',untilMs:after}
  const cancel=clock.registerSchedule('sky','break',{once:[{id:'interrupt',instant:J+86400000,kind:'interrupt'}]})
  const count=stats().evaluations
  assert.equal(clock.preview(request).status,'interrupted')
  assert.throws(()=>clock.skip({...request,untilMs:J-1}),RangeError)
  assert.equal(service.current(),current)
  assert.equal(clock.skip(request).status,'interrupted')
  assert.equal(stats().evaluations,count+1)
  assert.equal(service.current().instant,J+86400000)
  cancel()
  const changed=publish(K)
  const refuse=clock.participate('fail',{snapshot:()=>0,nextBoundary:()=>null,advance(){},validate:()=>false})
  const retry={...request,id:'2'}
  assert.equal(clock.skip(retry).status,'failed')
  assert.equal(service.current(),changed)
  refuse()
  assert.equal(clock.skip(retry).status,'complete')
  const result=service.current()
  assert.equal(result.instant,after)
  assert.equal(result,service.at(K))
  assert.equal(clock.skip(retry).status,'complete')
  assert.equal(service.current(),result)
  const restored=fixture(t,createClock(J,{saved:clock.save()}))
  assert.deepEqual(restored.publish(K),result)
})

test('feature host cleanup protects other owners and ignores delayed notifications',async t=>{
  const clock=createClock(J),subscribe=clock.subscribe
  let late,service,count=0
  clock.subscribe=(owner,fn)=>{
    const off=subscribe(owner,fn)
    count++;late=fn
    return ()=>{off();count--}
  }
  const host=createHost([{id:'game-clock',setup:()=>({service:clock})},thing,
    {id:'consumer',requires:[thing.id],setup(ctx){service=ctx.get(thing.id);return {}}}],{})
  t.after(()=>{host.stop();clock.stop()})
  await host.start()
  const old=service,callback=late
  assert.throws(()=>createEphemeris(clock,new AbortController().signal),/Duplicate/)
  assert.equal(count,1)
  host.stop();host.stop()
  assert.equal(count,0)
  await host.start()
  const value=service.current()
  callback({reached:J+60000})
  assert.equal(service.current(),value)
  for(const fn of [old.current,()=>old.at(UW),()=>old.day(UW,'2026-06-21')])assert.throws(fn,{name:'AbortError'})
  assert.equal(count,1)
  clock.step(.5)
  assert.equal(service.current().instant,J+500)
})

test('invalid or aborted setup leaves the listener free and clock data revisions expire both caches',t=>{
  const clock=createClock(J),now=clock.now,abort=new AbortController()
  abort.abort()
  assert.throws(()=>createEphemeris(clock,abort.signal),{name:'AbortError'})
  assert.throws(()=>createEphemeris(clock,new AbortController().signal,'sun-moon-ephemeris',
    {point:{x:NaN,z:0},instant:J}),RangeError)
  const {service,stats}=fixture(t,clock)
  const p=service.at(UW),day=service.day(UW,p.date)
  clock.now=()=>({...now(),dataRevision:'revised'})
  assert.notEqual(service.at(UW),p)
  assert.notEqual(service.day(UW,p.date),day)
  assert.equal(stats().searches,2)
})
