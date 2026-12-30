import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../src/things/game-clock/index.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {createEphemeris,campus} from '../src/things/sun-moon-ephemeris/index.ts'
import thing from '../src/things/sun-moon-ephemeris/thing.ts'
import {altitude,azimuth,cycles,degrees,lit,lunarRadius,phaseState,rad} from '../src/things/sun-moon-ephemeris/orbits.ts'
import {crossings} from '../src/things/sun-moon-ephemeris/events.ts'
import {horizons,verify} from '../tools/things/sun-moon-ephemeris/cases.mjs'
import {waterlooSun,outlook} from '../src/weather.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {sandbox} from '../src/things/environment-state/sandbox.ts'
import {createView,minutes,open,orbitalReader,owner,project,sunlight,views} from '../src/things/sun-moon-ephemeris/live.ts'
import {fetchRun} from '../src/park-plan.ts'
import {liveScene} from '../src/things/perception/scene.ts'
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
  const env=sandbox(J,{sky:'Clear'})
  t.after(()=>env.stop())
  const host=createHost([{id:'game-clock',setup:()=>({service:clock})},{id:'environment-state',setup:()=>({service:env})},thing,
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

const E={x:165.0124,y:6.002,z:-371.311}
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-10,a+' vs '+b)
function sameSky(a,b){
  for(const k of ['sun','moonDirection'])a[k].forEach((v,i)=>near(v,b[k][i]))
  near(a.moonPhase,b.moonPhase)
  near(a.altitude,b.altitude)
}

test('player and fetch run solar minutes agree with millisecond roots, including DST and extrapolated dates',t=>{
  const {service,clock}=fixture(t),solar=minutes(clock)
  for(const date of ['2000-01-01','2026-03-08','2026-06-21','2026-11-01','2026-12-21','2028-02-29','9999-12-31']){
    for(const p of [E,fetchRun,K,{x:-37061.36,z:52221.7},{x:43858.64,z:-58888.3}]){
      const d=service.day(p,date),s=solar(p,date)
      assert.equal(solar({...p,y:800},date),s)
      assert.deepEqual(s,{sunrise:d.sunrise[0].minute,sunset:d.sunset[0].minute})
    }
  }
  for(const d of ['2026-06-21','2026-12-21']){
    const times=solar(fetchRun,d),start=Math.max(360,times.sunrise)
    assert.deepEqual([start-.00001,start,times.sunset-.00001,times.sunset].map(m=>open(m,times)),[false,true,true,false])
  }
  assert.equal(open(1380,{sunrise:0,sunset:1440}),false)
})

test('surface lookup precedes the shadow ray and only the final sun controls daylight',t=>{
  const {service,clock}=fixture(t),rays=[],raw=outlook(waterlooSun(J),null,'Clear')
  let sites=0
  const env=createEnvironment(clock,()=>raw,undefined,{
    site(){sites++;return {surface:'path',exposure:'open'}},
    shadow(p,sun){rays.push(sun);return sun[0]===1}
  })
  t.after(env.stop)
  env.register(owner,owner,orbitalReader(service))
  const city=env.current(),sample=env.at(E)
  sameSky(city,service.at(campus))
  sameSky(sample,service.at(E))
  assert.equal(sample.origins.altitude,'provider')
  assert.deepEqual(rays.pop(),sample.sun)
  assert.equal(env.current(),city)
  env.replacePins('test',{global:{sun:[0,1,0]},local:[{surface:'path',values:{sun:[1,0,0]}}]})
  const side=env.at(E)
  assert.deepEqual(rays.pop(),[1,0,0])
  assert.equal(side.origins.altitude,'pin')
  assert.equal(side.light,3/16)
  sameSky(side,env.skyAt(E))
  const count=sites
  assert.equal(env.skyAt(E,false).altitude,90)
  assert.equal(sites,count)
  env.capture({sun:[0,-1,0]});env.refresh()
  assert.equal(env.at(E).light,0)
  assert.deepEqual(rays.pop(),[0,-1,0])
  env.release();env.clearPins('test')
  sameSky(env.at(E),sample)
  assert.deepEqual(env.trace().failures,[])
})

test('held samples use a separate orbital patch for every point, with no partial failure or recursive reads',t=>{
  const {service}=fixture(t),env=sandbox(J)
  t.after(env.stop)
  const calls=[],read=orbitalReader(service)
  const remove=env.register(owner,owner,(s,p)=>{calls.push(p??null);return read(s,p)})
  env.inject({source:'Open-Meteo',time:J,code:0,celsius:19,cloud:0,wind:9,direction:257,rate:0})
  assert.equal(env.conditions().reported,true)
  env.capture({moonPhase:.5});env.refresh()
  const n=calls.length
  for(const p of [E,{...K,y:0},E]){
    sameSky(env.at(p),{...service.at(p),moonPhase:.5})
    sameSky(env.skyAt(p),env.at(p))
  }
  assert.equal(calls.length,n+2)
  assert.equal(env.conditions().reported,false)
  env.release()
  assert.equal(env.conditions().reported,true)
  remove();remove()
  for(const broken of [()=>({sun:[1,0,0],moonPhase:1}),()=>env.at(E),()=>{throw Error('bad')} ]){
    const off=env.register(owner,owner,broken)
    sameSky(env.at(E),service.at(campus))
    assert.deepEqual(env.trace().failures,[owner])
    off()
  }
})

test('perception samples the observed point, including the altitude ramp, without resolving a site',()=>{
  const city={},ctx={city,rooms:{},physics:{},ground:{at:()=>0}}
  const local=outlook(waterlooSun(J),null,'Clear')
  const seen=[]
  sunlight.set(city,p=>{
    seen.push(p.x)
    return {sun:[0,1,0],altitude:p.x===E.x?-6:2}
  })
  const scene=liveScene(ctx,local)
  assert.equal(scene.light(E),0)
  assert.equal(scene.light({...K,y:2}),.5)
  assert.deepEqual(seen,[E.x,K.x])
})

test('projected view survives restart and rejects a second producer without replacing the first',async t=>{
  const clock=createClock(J),city={},player={...E}
  const env=sandbox(J,{sky:'Clear'}),change=()=>{}
  const weather={onChange:change,projection:()=>J,get value(){return env.conditions()}}
  let applied,service,observer
  const view=createView(weather,player,(c,p)=>{applied=c;observer=p})
  views.set(city,view)
  const host=createHost([{id:'game-clock',setup:()=>({service:clock})},{id:'environment-state',setup:()=>({service:env})},thing,
    {id:'observer',requires:[owner],setup(ctx){service=ctx.get(owner);return {}}}],{city})
  t.after(()=>{host.stop();env.stop();clock.stop()})
  const off=env.register('first',owner,()=>({moonPhase:.25}))
  await assert.rejects(host.start(),/Invalid environment input/)
  assert.equal(env.current().moonPhase,.25)
  off()
  await host.start()
  const initial=applied,stale=weather.onChange
  assert.notEqual(initial,weather.value)
  assert.deepEqual(initial,project(weather.value,env.at(E),minutes(clock)(E,'2026-06-21')))
  const camera={...K,y:400}
  view.draw(camera)
  assert.equal(service.current().longitude,service.at(K).longitude)
  // A weather refresh can run between draws while the flight is held.
  // Its lighting observer must still match the projected sky.
  observer=undefined
  weather.onChange()
  assert.equal(observer,camera)
  assert.deepEqual([applied.east,applied.up,applied.south],env.skyAt(camera).sun)
  view.draw()
  assert.equal(observer,player)
  assert.deepEqual(applied,initial)
  host.stop();host.stop()
  assert.equal(weather.onChange,change)
  assert.equal(applied,weather.value)
  assert.equal(sunlight.has(city),false)
  await host.start()
  const next=applied
  stale()
  assert.equal(applied,next)
  assert.deepEqual(next,initial)
})
