import test from 'node:test'
import assert from 'node:assert/strict'
import {random} from '../src/geo.ts'
import {sandbox} from '../src/things/environment-state/sandbox.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {max,min} from '../src/things/game-clock/calendar.ts'
import {install as surface} from '../src/things/surface-weather-layer/service.ts'
import {install,dailyDraw} from '../src/things/temperature-and-comfort/index.ts'

const winter=Date.UTC(2026,0,15,11),summer=Date.UTC(2026,6,15,20),hour=3600000
const point={x:57.8,y:5.207,z:58.1}
const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
const water={liquidMm:1,iceMm:0,hours:1,contactC:null}
function scene(t,instant=summer){
  const env=sandbox(instant)
  const instance=install(env)
  instance.setDraw(.5)
  t.after(()=>{instance.stop();env.stop()})
  return {env,...instance,...instance.service}
}

test('outdoor destination, cold indoor crossing and resampling a discarded proposal',t=>{
  const q=scene(t,winter)
  q.env.replacePins('example',{wind:[3,4]})
  const first=q.resident(q.at({...point,enclosure:{exposure:'open'}}),false,.5)
  near(first.apparent,-17.821933)
  assert.equal(first.target,'parka')
  assert.deepEqual(first.wait,['sheltered'])
  assert(Object.isFrozen(first)&&Object.isFrozen(first.wait))
  q.env.replacePins('example',{celsius:-10,humidityPct:85})
  const inside=q.at({...point,enclosure:{exposure:'inside'}})
  const covered=q.at({...point,enclosure:{exposure:'covered'}})
  assert.equal(q.resident(inside,false,.5).target,'coat')
  near(q.resident(covered,false,.5).apparent,-14.890286)
  assert.equal(q.resident(covered,false,.5).target,'parka')
  q.env.replacePins('example',{local:[{surface:'room/other-floor',values:{celsius:24,humidityPct:0}}]})
  const next=q.resident(q.at({...point,surface:'room/other-floor',enclosure:{exposure:'inside'}}),false,.5)
  assert(next.revision>first.revision)
  assert.equal(next.target,'summer')
  assert.equal(first.target,'parka')
  assert.equal(q.env.bytes().writes,0)
})

test('exact clothing, shorts and preference boundaries on the unrounded apparent scale',t=>{
  const q=scene(t),s=q.current()
  for(const [celsius,target,wait] of [
    [-10.001,'parka',['sheltered']],[-10,'coat',['sheltered']],[-9.999,'coat',[]],[4.999,'coat',[]],
    [5,'jacket',[]],[7.999,'jacket',[]],[8,'jacket',[]],[14.999,'jacket',[]],[15,'light',[]],[23.999,'light',[]],
    [24,'summer',[]],[29.999,'summer',[]],[30,'summer',['shade']],[39.999,'summer',['shade']],[40,'summer',['indoors','shade']]
  ]){
    const sample={...s,celsius,humidityPct:0,wind:[0,0]}
    for(const student of [true,false])for(const r of [0,.049,.05,1-Number.EPSILON]){
      const d=q.resident(sample,student,r)
      assert.equal(d.target,target)
      assert.equal(d.shorts,student&&celsius>=8&&celsius<15&&r<.05)
      assert.deepEqual(d.wait,wait)
    }
  }
  for(const r of [NaN,1,-1,Infinity,'0',null,undefined,{}, {residentId:' '}])
    assert.throws(()=>q.resident(s,true,r),RangeError)
  assert.throws(()=>q.resident(s,1,.5),RangeError)
  assert.equal(s,q.current())
})

test('stable UTF-8 FNV-1a fallback follows the Toronto service day across DST and local midnight',t=>{
  const q=scene(t),id='Zoë/冬'
  assert.equal(dailyDraw(id,'2026-03-08'),.17164378543384373)
  assert.notEqual(dailyDraw(id,'2026-03-09'),dailyDraw(id,'2026-03-08'))
  assert.throws(()=>dailyDraw(id,'2026-02-29'),RangeError)
  const s={...q.current(),celsius:8}
  let count=0
  for(let i=0;i<100;i++){
    const residentId=id+i
    const d=q.resident(s,true,{residentId})
    const r=dailyDraw(residentId,s.date)
    assert.deepEqual(d,q.resident(s,true,r))
    assert.deepEqual(d,q.resident(s,true,{residentId}))
    assert.deepEqual(d,q.resident({...s,date:'2026-07-16'},true,{residentId,serviceDate:s.date}))
    count+=Number(d.shorts)
  }
  assert(count>0&&count<100)
  const fold=Date.parse('2026-11-01T01:30-04:00')
  const at=instant=>scene(t,instant).current()
  for(const instant of [fold,fold+hour,Date.parse('2026-11-01T23:59-05:00')]){
    const local={...at(instant),celsius:8}
    assert.equal(local.date,'2026-11-01')
    assert.deepEqual(q.resident(local,true,{residentId:id}),q.resident(local,true,dailyDraw(id,'2026-11-01')))
  }
})

test('accessible shelter by shortest wait, shade in plan order, indoor priority, refusal and fallback',t=>{
  const q=scene(t),s=q.current()
  const wait=celsius=>q.resident({...s,celsius,wind:[0,0],humidityPct:0},true,.5).wait
  const original={accessible:true,waitMs:0}
  const options=[{accessible:false,sheltered:true,shade:true,indoors:true,waitMs:1},
    {accessible:true,sheltered:true,shade:true,waitMs:20},
    {accessible:true,sheltered:true,shade:true,waitMs:10},
    {accessible:true,sheltered:true,indoors:true,waitMs:10}]
  for(const [c,index] of [[-10,2],[30,1],[40,3]])assert.equal(q.chooseWait(wait(c),original,options),options[index])
  assert.equal(q.chooseWait(wait(40),original,options.slice(0,3)),options[1])
  assert.equal(q.chooseWait(wait(40),original,options.slice(0,1)),original)
  assert.equal(q.chooseWait(wait(20),original,options),original)
  assert.equal(q.chooseWait(wait(-11),original,[]),original)
  assert.throws(()=>q.chooseWait(wait(-11),original,[{...options[1],waitMs:NaN}]),RangeError)
})

test('humid air freezes and thaws a cold film, then lower RH permits drying',t=>{
  const q=scene(t)
  assert.deepEqual(q.resident(q.current(),false,.5).wait,['shade'])
  q.setDraw(0)
  const s=q.current()
  near(s.humidex,40.986264)
  assert.deepEqual(q.resident(s,false,.5).wait,['indoors','shade'])
  const frozen=q.film(s,{...water,contactC:-4})
  assert(Object.isFrozen(frozen))
  assert.deepEqual(frozen,{liquidMm:0,iceMm:1,contactC:-4,inferred:false,condensation:'frost',frozenMm:1,thawedMm:0,driedMm:0})
  const thawed=q.film(s,{...frozen,contactC:4,hours:1})
  assert.deepEqual([thawed.liquidMm,thawed.iceMm,thawed.thawedMm,thawed.driedMm,thawed.condensation],[1,0,1,0,'dew'])
  q.env.replacePins('dry',{celsius:20,humidityPct:50})
  const dry=q.current(),result=q.film(dry,water)
  near(result.liquidMm,.766517)
  near(result.driedMm,.233483)
  assert.equal(result.inferred,true)
  assert.equal(result.contactC,20)
  assert.equal(result.condensation,null)
  for(const step of [{hours:0},{contactC:0}]){
    const r=q.film(dry,{...water,...step})
    assert.deepEqual([r.liquidMm,r.iceMm,r.driedMm],[1,0,0])
  }
  for(const precipitation of ['snow','drizzle','icePellets','freezingRain','mixed','hail','rain'])
    assert.equal(q.film({...dry,precipitation},water).driedMm,0)
  assert.equal(q.film({...dry,humidityPct:100},water).driedMm,0)
  assert.equal(q.film(dry,{...water,contactC:dry.dewPointC}).driedMm,0)
  assert.equal(q.film({...dry,humidityPct:0},{...water,contactC:-40}).condensation,null)
  assert.equal(q.film({...dry,celsius:0,humidityPct:100},water).condensation,'dew')
  const windy={...dry,celsius:-2,wind:[25,0]}
  assert(q.derive(windy).windChill< -10)
  assert.equal(q.film(windy,{...water,contactC:1}).frozenMm,0)
  assert.equal(q.film(windy,water).frozenMm,.5)
})

test('limits, conservation, roundoff and invalid steps retain the same published revision',t=>{
  const q=scene(t),s=q.current(),dry={...s,humidityPct:0}
  for(const contactC of [-70,-.01,0,.01,70]){
    const r=q.film(dry,{liquidMm:500,iceMm:500,contactC,hours:1})
    near(r.frozenMm,.25*Math.max(0,-contactC))
    near(r.thawedMm,.25*Math.max(0,contactC))
    if(contactC===70)near(r.driedMm,6.2147074)
    near(r.liquidMm+r.iceMm+r.driedMm,1000)
  }
  const full=q.film(s,{liquidMm:121.21689448680951,iceMm:878.7831055131905,contactC:-4*3.3981382494953056,hours:1})
  assert.equal(full.liquidMm+full.iceMm,1000)
  q.film(s,{...full,hours:1})
  const r=random(72)
  for(let i=0;i<500;i++){
    const liquidMm=r()*20,iceMm=r()*20,hours=r(),contactC=140*r()-70
    const sample={...s,celsius:140*r()-70,humidityPct:r()*100}
    const step=q.film(sample,{liquidMm,iceMm,contactC,hours})
    assert(step.liquidMm>=0&&step.iceMm>=0&&step.driedMm>=0)
    assert(!step.thawedMm||!step.frozenMm)
    near(step.liquidMm+step.iceMm+step.driedMm,liquidMm+iceMm,1e-10)
  }
  for(const fields of [{liquidMm:-1},{iceMm:-1},{liquidMm:999,iceMm:1.01},{liquidMm:NaN},{iceMm:Infinity},
    {hours:1.000001},{hours:NaN},{hours:-.01},{contactC:Infinity},{contactC:undefined},{contactC:-71},{contactC:71}])
    assert.throws(()=>q.film(s,{...water,...fields}),RangeError)
  assert.equal(s,q.current())
  assert.equal(q.env.bytes().writes,0)
})

test('real surface reader input needs no recursive environment calls, and the material owner keeps its units',t=>{
  const q=scene(t,winter),env=q.env
  let transfer
  const remove=env.register('surface-weather-layer','surface-weather-layer',sample=>{
    transfer=q.film(sample,water)
  })
  q.at(point)
  assert.equal(transfer.frozenMm,1)
  assert.deepEqual(env.trace().failures,[])
  remove()
  const ground={groundAt:()=>({normal:[0,1,0],code:4,part:'path'}),groundChanged:()=>()=>{}}
  const layer=surface(env,ground,()=>[],new AbortController().signal,()=>winter,async()=>{})
  try{
    env.replacePins('probe',{celsius:20,humidityPct:50})
    const hit=layer.service.sample(point),s=q.at({...point,surface:hit.key})
    assert.equal(hit.celsius,s.celsius)
    assert.equal(hit.wetness,s.wetness)
    assert.equal(hit.ice,s.ice)
    const dry=q.film(s,water)
    near(dry.driedMm,.233483)
    assert.deepEqual(layer.service.sample(point),hit)
    assert.deepEqual(env.trace().failures,[])
  }finally{layer.stop()}
})

test('split at each hour and weather/contact change, resume a fold interruption and retry a failed commit',t=>{
  const from=Date.parse('2026-11-01T01:30-04:00'),through=from+2*hour,clock=createClock(from)
  t.after(()=>clock.stop())
  const q=scene(t,from),s=q.current()
  const initial=Object.freeze({instant:from,liquidMm:2,iceMm:0})
  const change=from+hour/4,thaw=from+hour,stopRain=from+1.25*hour
  const reads=[]
  function read(instant){
    reads.push(instant)
    const precipitation=instant<stopRain?'rain':'none'
    const nextChange=[change,thaw,stopRain].find(t=>t>instant)??null
    return {sample:{...s,instant,precipitation,celsius:20,humidityPct:50},nextChange,
      contactC:instant<change?-8:instant<thaw?-4:20}
  }
  const all=q.filmThrough(initial,through,read)
  assert.deepEqual(reads,[from,change,from+hour/2,thaw,stopRain,from+1.5*hour])
  near(all.frozenMm,1.25)
  near(all.thawedMm,1.25)
  near(all.driedMm,.75*.23348313850926639)
  near(all.liquidMm,2-all.driedMm)
  assert.equal(all.instant,through)
  assert.equal(all.iceMm,0)
  const request={owner:'trip',id:'1',reason:'ride',untilMs:through}
  clock.registerSchedule('phone','calls',{once:[{id:'ring',instant:thaw,kind:'interrupt',reason:'call'}]})
  assert.equal(clock.preview(request).reached,thaw)
  assert.equal(clock.now().instant,from)
  const cut=clock.skip(request)
  assert.equal(cut.status,'interrupted')
  const paused=q.filmThrough(initial,cut.reached,read)
  assert.equal(paused.iceMm,1.25)
  assert.equal(clock.skip(request).reached,cut.reached)
  assert.equal(clock.skip({...request,id:'2'}).status,'complete')
  const resumed=q.filmThrough(paused,clock.now().instant,read)
  near(resumed.iceMm,all.iceMm)
  near(resumed.liquidMm,all.liquidMm)
  let saved=initial
  function commit(write){
    const candidate=q.filmThrough(saved,through,read)
    write(candidate)
    saved=candidate
  }
  assert.throws(()=>commit(()=>{throw Error('Storage unavailable')}),/Storage unavailable/)
  assert.equal(saved,initial)
  commit(()=>{})
  assert.deepEqual(saved,all)
  assert.throws(()=>q.filmThrough(initial,through,t=>({...read(t),nextChange:t})),RangeError)
  assert.throws(()=>q.filmThrough(initial,through,t=>read(t+1)),RangeError)
  assert.throws(()=>q.filmThrough(initial,from-1,read),RangeError)
  for(const instant of [min,max]){
    const zero=q.filmThrough({...initial,instant},instant,()=>assert.fail('zero elapsed'))
    assert.equal(zero.liquidMm,2)
    assert.equal(zero.driedMm,0)
  }
})

test('spring gap consumes one physical hour and stopped generations reject all new queries',t=>{
  const from=Date.parse('2026-03-08T01:30-05:00'),through=Date.parse('2026-03-08T03:30-04:00')
  const q=scene(t,from),s=q.current(),initial={instant:from,liquidMm:2,iceMm:0}
  const read=instant=>({sample:{...s,instant},contactC:-4,nextChange:null})
  const span=()=>q.filmThrough(initial,through,read)
  assert.equal(span().frozenMm,1)
  q.stop()
  for(const call of [span,()=>q.film(s,water),()=>q.resident(s,false,.5),()=>q.chooseWait([],{},[])])
    assert.throws(call,{name:'AbortError'})
  const next=install(q.env)
  try{assert.equal(next.service.filmThrough(initial,through,read).frozenMm,1)}finally{next.stop()}
})
