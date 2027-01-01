import assert from 'node:assert/strict'
import test from 'node:test'
import {setFlagsFromString} from 'node:v8'
import {runInNewContext} from 'node:vm'
import {createClock} from '../src/things/game-clock/index.ts'
import {boundary,iso,key} from '../src/things/game-clock/calendar.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createReplay} from '../src/things/environment-state/replay.ts'
import {install as weather} from '../src/things/weather-system/world.ts'
import {install as comfort} from '../src/things/temperature-and-comfort/index.ts'
import {film} from '../src/things/temperature-and-comfort/film.ts'
import {install as surface} from '../src/things/surface-weather-layer/service.ts'
import {centre} from '../src/things/surface-weather-layer/film.ts'
import {packWinter} from '../src/things/surface-weather-layer/render.ts'
import {SurfaceStage} from '../src/things/surface-weather-layer/shader.ts'
import ice from '../src/things/ice-and-black-ice/thing.ts'
import {Waterloo} from '../src/weather.ts'

const hour=3600000,night=date=>[boundary(date,1320),boundary(iso(key(date)+1),480)]
// Level paving with one 5 mm hollow beside Engineering 7.
const hollow={x:165.125,z:-371.375}
const floor=(x,z,level='ground')=>level==='ground'?{x,z,level,normal:[0,1,0],code:4,part:'walk',
  y:Math.hypot(x-hollow.x,z-hollow.z)<.1?4.995:5}:null
const ground={groundAt:floor,supportsAt:()=>[],groundChanged:()=>()=>{},groundReady:async()=>{}}

// The real clock, weather, air, paving and ice. Only the scene is a stub.
function world(t,seed,instant,{sky,report=null,planned=true,late=false,saved}={}){
  const clock=createClock(instant),w=new Waterloo(true),off=[]
  let projected,drafts=0
  w.projection=()=>projected??clock.now().instant
  w.report=report;w.choice={sky}
  const env=createEnvironment(clock,()=>w.value,w)
  let attached
  function attach(){
    const sky=weather(clock,env,{seed,model:1},fn=>off.push(fn),()=>{},{manual:()=>w.choice.sky})
    off.push(comfort(env).stop)
    return sky
  }
  if(planned&&!late)attached=attach()
  const [x,z]=centre(-2,0),p={x,y:5,z,surface:'ground/'+Math.floor(2*x)+'/'+Math.floor(2*z)}
  env.supply(p.surface,{exposure:'open'})
  const ctl=new AbortController()
  const layer=surface(env,ground,()=>[],ctl.signal,()=>clock.now().instant,async()=>{})
  if(planned&&late)attached=attach()
  clock.subscribe('environment-state',e=>{if(!('kind' in e)&&e.reason!=='tick'){projected=undefined;env.refresh()}})
  const before=globalThis.location
  globalThis.location={hostname:'example.org'}
  const services={'game-clock':clock,'environment-state':env,'surface-weather-layer':layer.service,
    'ground-surfaces':ground,'temperature-and-comfort':{film}}
  const frozen=ice.setup({city:{},signal:ctl.signal,saved,gfx:{surfaceStage:new SurfaceStage()},
    get:id=>services[id],onCleanup:f=>off.push(f),checkpoint(){}})
  globalThis.location=before
  layer.recall?.()
  frozen.update()
  t.after(()=>{
    ctl.abort();layer.stop()
    for(const fn of off.reverse())fn()
    env.stop();clock.stop()
  })
  const read=()=>{
    const {wetness,ice,snowDepthM}=layer.service.sample(p)
    const {films,cells}=frozen.save()
    const pool=Object.values(cells).find(c=>c.pool)
    // The ice layer's water also wets the paving. Keep the rain film apart.
    return {wetness,rain:layer.film().sample(1,300),ice,snowDepthM,films:(films??Array(3).fill({L:0,I:0})).map(({L,I})=>({L,I})),pool:{L:pool?.L??0,I:pool?.I??0}}
  }
  return {clock,w,env,layer,frozen,p,read,plan:attached?.service,
    skip(untilMs){
      const r=clock.skip({owner:'game',id:String(++drafts),untilMs,reason:'manual'})
      frozen.update()
      return r
    },
    project(at){projected=at;env.refresh()},
    play(to){
      // The last hour decides what is still wet. Play it in finer steps.
      for(let now;(now=clock.now().instant)<to;){
        clock.step(to-now>hour?60:10);env.refresh();frozen.update()
      }
    }}
}
function same(actual,expected,label){
  const near=(a,b,limit,name)=>assert.ok(Math.abs(a-b)<=limit,label+': '+name+' '+a+', played '+b)
  near(actual.wetness,expected.wetness,.02,'wetness')
  near(actual.rain,expected.rain,.02,'rain film')
  near(actual.ice,expected.ice,.01,'glaze')
  near(actual.snowDepthM,expected.snowDepthM,.001,'snow')
  actual.films.forEach((c,i)=>{
    near(c.L,expected.films[i].L,.01,'film water '+i)
    near(c.I,expected.films[i].I,.01,'film ice '+i)
  })
  near(actual.pool.L,expected.pool.L,.1,'puddle water')
  near(actual.pool.I,expected.pool.I,.1,'puddle ice')
}

const nights=[
  [23,'2027-04-07','rain still falling',r=>r.wetness>.8],
  [23,'2027-04-27','drizzle that dried',r=>r.rain===0&&r.films[0].L>.1],
  [23,'2027-04-13','drizzle that ends as the skip does',r=>r.rain<.05&&r.films[0].L>.2],
  [17,'2027-01-22','freezing rain still falling',r=>r.ice===1&&r.wetness>.6],
  [17,'2027-01-11','freezing rain that ended',r=>r.ice===1&&r.rain===0],
  [5,'2027-01-05','snow that stayed',r=>r.snowDepthM>.02],
  [23,'2027-04-28','snow still falling',r=>r.snowDepthM>.03],
  [23,'2027-04-30','snow that melted under drizzle',r=>r.snowDepthM===0&&r.films[0].L>.1],
  [17,'2027-01-25','drizzle that froze',r=>r.films[0].I>.2],
  [5,'2027-01-06','rain that froze in a puddle',r=>r.pool.I>1],
]
for(const [seed,date,label,expected] of nights)test('a skipped night matches the played one: '+label,t=>{
  const [from,to]=night(date),played=world(t,seed,from),skipped=world(t,seed,from)
  played.play(to)
  assert.equal(skipped.skip(to).status,'complete')
  const truth=played.read()
  assert.ok(expected(truth),JSON.stringify(truth))
  same(skipped.read(),truth,label)
  assert.equal(skipped.layer.service.sample(skipped.p).inferred,false)
})

test('a manual sky, a pin and a live report still win over the plan through a skip',t=>{
  const [from,to]=night('2027-04-07')
  const clear=world(t,23,from,{sky:'Clear'})
  clear.skip(to)
  assert.equal(clear.read().wetness,0)
  assert.equal(clear.read().films[0].L,0)
  assert.equal(clear.layer.service.sample(clear.p).inferred,true)
  const pinned=world(t,23,from)
  pinned.env.replacePins('test',{precipitation:'none'})
  pinned.skip(to)
  assert.equal(pinned.env.current().precipitation,'none')
  assert.equal(pinned.read().wetness,0)
  assert.equal(pinned.read().films[0].L,0)
  // The night of 27 April dries after 05:00. A pinned drizzle does not.
  const [late,morning]=night('2027-04-27'),wet=world(t,23,late)
  wet.env.replacePins('test',{precipitation:'drizzle',rateMmH:2})
  wet.skip(morning)
  assert.ok(wet.read().wetness>.6)
  const report={source:'CYKF',time:from,celsius:3,cloud:100,code:61,wind:5,direction:200,rate:2,snowDepthM:.12}
  const measured=world(t,23,from,{report})
  measured.skip(to)
  assert.equal(measured.read().snowDepthM,.12)
  // Without a planner the report is all there is, and the gap is a guess.
  const reported=world(t,23,from,{report,planned:false})
  assert.equal(reported.env.replay(from,to),null)
  reported.skip(to)
  assert.ok(reported.read().wetness>.6)
  assert.equal(reported.layer.service.sample(reported.p).inferred,true)
})

test('a preview shows the morning without touching the evening, and a skip tells each listener once',t=>{
  const [from,to]=night('2027-04-28'),s=world(t,23,from),evening=s.read(),notices=[]
  s.layer.service.subscribe('surface',()=>notices.push('surface'))
  s.frozen.service.subscribe('ice',()=>notices.push('ice'))
  assert.equal(s.clock.preview({owner:'game',id:'p',untilMs:to,reason:'manual'}).status,'complete')
  assert.deepEqual(s.read(),evening)
  assert.deepEqual(notices,[])
  s.project(to);s.frozen.update()
  const preview=s.read()
  assert.ok(preview.snowDepthM>.03)
  s.project();s.frozen.update()
  assert.deepEqual(s.read(),evening)
  notices.length=0
  const remove=s.clock.participate('broken',{snapshot:()=>0,nextBoundary:()=>null,advance(){},reduce(){},
    validate:()=>false,commit(){},restore(){}})
  assert.equal(s.skip(to).status,'failed')
  assert.deepEqual(s.read(),evening)
  assert.deepEqual(notices,[])
  remove()
  assert.equal(s.skip(to).status,'complete')
  assert.deepEqual(notices,['surface','ice'])
  assert.equal(s.read().snowDepthM,preview.snowDepthM)
  // Accepting a previewed time publishes nothing new. The next tick must
  // still lay down the night, not hold the evening through it.
  const again=world(t,23,from)
  again.project(to)
  again.skip(to)
  again.clock.step(.05);again.env.refresh();again.frozen.update()
  assert.ok(Math.abs(again.read().snowDepthM-preview.snowDepthM)<.0001)
})

test('a sky, pin or report chosen after an accepted preview leaves the night as it fell',t=>{
  const [from,to]=night('2027-04-28')
  const clear=w=>{w.w.choice={sky:'Clear'}},auto=w=>{w.w.choice={}}
  const dry=w=>w.env.replacePins('test',{precipitation:'none'}),free=w=>w.env.clearPins('test')
  const report=w=>{w.w.report={source:'CYKF',time:to,celsius:3,cloud:100,code:61,wind:5,direction:200,rate:2}}
  const cases=[['clear, then auto',clear,auto],['auto, then clear',auto,clear],['pinned dry, then free',dry,free],
    ['free, then pinned dry',free,dry],['auto, then a report',auto,report]]
  for(const [label,before,after] of cases){
    // A plain skip publishes at once, so its night is settled before the change.
    const direct=world(t,23,from)
    before(direct);direct.env.refresh();direct.skip(to)
    const night=direct.read().snowDepthM
    assert.equal(night>.03,before===auto||before===free,label)
    // The change can arrive by itself, or together with the next tick.
    for(const seconds of [0,.05]){
      const s=world(t,23,from)
      before(s);s.env.refresh();s.project(to);s.skip(to)
      assert.equal(s.read().snowDepthM,night,label)
      if(seconds)s.clock.step(seconds)
      after(s);s.env.refresh();s.frozen.update()
      assert.ok(Math.abs(s.read().snowDepthM-night)<.0001,label+' after '+seconds+' s: '+s.read().snowDepthM+', fell '+night)
    }
  }
})

test('a second preview leaves the night before it as it fell',t=>{
  const [from,to]=night('2027-04-28'),next=to+hour/6
  const clear=w=>{w.w.choice={sky:'Clear'}},dry=w=>w.env.replacePins('test',{precipitation:'none'})
  const plain=world(t,23,from)
  plain.skip(to)
  const fell=plain.read().snowDepthM
  assert.ok(fell>.03)
  for(const change of [clear,dry])for(const taken of [true,false]){
    // Nothing is published between accepting the night and the next preview.
    const s=world(t,23,from),played=world(t,23,from)
    s.project(to);s.skip(to);s.project(next)
    change(s);s.env.refresh()
    if(taken)s.skip(next)
    else s.project()
    s.clock.step(.05);s.env.refresh();s.frozen.update()
    played.skip(to);change(played);played.env.refresh()
    if(taken)played.skip(next)
    played.clock.step(.05);played.env.refresh();played.frozen.update()
    const label=(change===clear?'clear':'dry')+(taken?', accepted':', back to now')
    assert.ok(played.read().snowDepthM>.02,label)
    const snow=s.read().snowDepthM,real=played.read().snowDepthM
    // A sky picked during a preview acts from the previewed time, so the ten
    // minutes before it may still thaw less. The night itself must stay.
    assert.ok(taken?snow>real-.002&&snow<fell+.002:Math.abs(snow-real)<.002,label+': '+snow+', fell '+real)
  }
})

test('a shift that grows by a frame at a time keeps only its finished hours',async()=>{
  setFlagsFromString('--expose-gc')
  const collect=runInNewContext('gc'),snowing=instant=>({precipitation:'snow',celsius:-3,wetness:0,snowDepthM:0,instant})
  const replay=createReplay(snowing),start=Date.UTC(2026,11,17,13),frames=1200
  const ends=[],hours=new Set()
  for(let i=0;i<frames;i++){
    const steps=replay('',start,start+1.5*hour+Math.round(i*50/3),[])
    hours.add(steps[0]);ends.push(new WeakRef(steps.at(-1)))
  }
  assert.equal(hours.size,1)
  await new Promise(setImmediate)
  collect()
  const held=ends.filter(r=>r.deref()).length
  assert.ok(held<=1,held+' of '+frames+' frames still held')
})

test('a reload during or after a skip, in either start order, gives the same ground',t=>{
  for(const [seed,date] of [[5,'2027-01-05'],[17,'2027-01-25'],[17,'2027-01-11'],[5,'2027-01-06']]){
    const [from,to]=night(date),s=world(t,seed,from)
    const evening=s.frozen.save()
    s.skip(to)
    const morning=s.read()
    for(const late of [false,true]){
      // The clock saves with the skip. The ice may still hold the evening.
      for(const saved of [s.frozen.save(),evening])
        same(world(t,seed,to,{late,saved:structuredClone(saved)}).read(),morning,date+' reloaded')
    }
  }
})

test('a month of winter stays within the drawing window and a bounded number of readings',t=>{
  const from=boundary('2027-01-03',1320),to=from+30*24*hour,s=world(t,5,from)
  const steps=s.env.replay(from,to)
  // Three readings an hour keep a month near a tenth of a second.
  assert.ok(steps.length<3*720,String(steps.length))
  steps.reduce((at,step)=>{assert.equal(step.from,at);assert.ok(step.to>at);return step.to},from)
  assert.equal(steps.at(-1).to,to)
  s.skip(to)
  const rows=new Float32Array(256),head=new Float32Array(4),solid=s.layer.solid()
  assert.equal(packWinter(solid,rows,head,0),1)
  // The shader's own integration of the packed rows on open level ground.
  let depth=head[0]
  for(let i=0;i<head[2];i++){
    const [target,dt,thaw,measured]=rows.subarray(4*i)
    if(measured)depth=target
    else if(depth<target)depth=Math.min(target,depth+dt/12000)
    else if(thaw<0)depth=Math.max(target,depth-dt/36000)
  }
  assert.ok(Math.abs(depth-solid.sample(1,1).snowDepthM)<1e-6)
})
