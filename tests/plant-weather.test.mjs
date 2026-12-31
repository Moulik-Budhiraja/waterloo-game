import assert from 'node:assert/strict'
import test from 'node:test'
import {outlook,waterlooSun} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {ground} from '../src/things/environment-state/local.ts'
import {install} from '../src/things/surface-weather-layer/service.ts'
import {install as windField} from '../src/things/wind-field/index.ts'

const films=({wetness,snowDepthM,ice,frost})=>({wetness,snowDepthM,ice,frost})
function scene(t,sky='Rain',withField=false){
  const clock=createClock(Date.UTC(2026,9,6,17)),abort=new AbortController()
  let exposure='open',lights=0,winds=0,shadows=0,sites=0
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,sky),undefined,{
    site:()=>{sites++;return {exposure}},shadow(){shadows++;return false}
  })
  const root={x:-1.01,y:.13,z:2.75,owner:'ground-surfaces',level:'ground',part:'lawn',run:'grass',
    code:1,triangle:'a/3',normal:{x:.1,y:1,z:-.3}}
  const key=ground(root.x,root.z)
  const index={groundAt:()=>root,groundChanged:()=>()=>{}}
  const layer=install(env,index,()=>[],abort.signal,()=>clock.now().instant,async()=>{})
  const wind=withField?windField(clock,env):undefined
  if(!wind)env.register('wind','wind-field',()=>{winds++;return {wind:[2,1]}})
  env.register('lamps','light',()=>{lights++;return {light:.57}})
  env.replacePins('season',{celsius:12})
  t.after(()=>{abort.abort();layer.stop();wind?.stop();env.stop();clock.stop()})
  const {sample,coating}=layer.service
  function compare(p=root){
    const a=films(coating(p)),b=films(sample(p))
    assert.deepEqual(a,b)
    return a
  }
  return {env,clock,layer,root,key,abort,compare,cover:v=>{exposure=v},visits:()=>sites,cost:()=>({lights,winds,shadows})}
}

test('a known dry root skips shelter only while every field certifies bare ground',t=>{
  const {env,layer,root,key,visits,compare}=scene(t,'Clear')
  const {coating,contribute,correct}=layer.service
  const zero={wetness:0,snowDepthM:0,ice:0,frost:0}
  let active=false,reads=0
  contribute('ice','ice',()=>{reads++;return active?.54:null},{fullField:true,bare(x,z,part){
    assert.deepEqual([x,z,part],[root.x,root.z,root.part])
    return !active
  }})
  assert.deepEqual(coating(root),zero)
  assert.equal(reads,1)
  const start=visits()
  for(let i=0;i<20;i++)assert.deepEqual(coating(root),zero)
  assert.equal(reads,1)
  assert.equal(visits(),start)
  assert.throws(()=>coating({...root,normal:[0,0,0]}))
  assert.throws(()=>coating({...root,y:NaN}))
  active=true
  assert.equal(compare().ice,.54)
  assert.equal(reads,3)
  active=false
  const remove=contribute('drip','wetness',()=>.21,{fullField:true})
  assert.equal(compare().wetness,.21)
  remove()
  assert.deepEqual(coating(root),zero)
  correct([{surface:key,values:{snowDepthM:.1}}])
  assert.equal(compare().snowDepthM,.1)
  correct([{surface:key,values:null}])
  env.replacePins('local',{local:[{surface:key,values:{wetness:.6}}]})
  assert.equal(compare().wetness,.6)
  env.clearPins('local')
  env.capture({ice:.2})
  env.refresh()
  assert.equal(compare().ice,.2)
  env.release()
})

test('a clear sky does not erase drying rain or melting ice on a known root',t=>{
  const {env,clock,compare}=scene(t,'Clear')
  compare()
  for(const precipitation of ['rain','freezingRain']){
    env.replacePins('season',{precipitation,rateMmH:2,celsius:-3})
    clock.step(1);env.refresh()
    const storm=compare()
    env.replacePins('season',{precipitation:'none',celsius:10})
    const after=compare()
    const field=precipitation==='rain'?'wetness':'ice'
    assert.ok(storm[field]>0,field)
    assert.equal(after[field],storm[field])
  }
})

test('plants keep live shelter and every ground specialist without a separate lighting and wind pass',t=>{
  const {env,layer,root,key,compare,cover,cost}=scene(t)
  const {coating,contribute}=layer.service
  const reads=[]
  contribute('glaze','ice',hit=>{
    reads.push(hit)
    assert.throws(()=>env.at(root))
    return hit.A*.4
  },{fullField:true})
  contribute('water','wetness',hit=>hit.wetness*.7)
  contribute('frost','frost',hit=>hit.normal[1]*.4,{fullField:true})
  contribute('snow','snowDepthM',hit=>hit.B*.06,{fullField:true})
  const before=cost()
  assert.ok(coating(root).wetness>0)
  assert.deepEqual(cost(),before)
  assert.equal(reads.length,1)
  assert.ok(Object.isFrozen(reads[0].rest))
  assert.deepEqual(layer.contacts.get(key),{wetness:reads[0].wetness*.7})
  for(const exposure of ['covered','inside','open','unknown']){
    cover(exposure)
    const prior=reads.length
    compare()
    assert.equal(reads.length,prior+2)
    assert.equal(reads[prior].exposure,exposure)
    assert.deepEqual(reads[prior],reads[prior+1])
  }
  assert.equal(cost().lights-before.lights,4)
  assert.equal(cost().winds-before.winds,4)
  assert.equal(cost().shadows-before.shadows,1)
  compare({...root,enclosure:{exposure:'covered'}})
  env.supply(key,{exposure:'inside'})
  assert.equal(compare().ice,0)
  assert.equal(reads.at(-1).exposure,'inside')
  assert.equal(layer.failures.size,0)
})

test('local sunrise and wind drive plant frost without a lamp or shadow query',t=>{
  const {env,layer,clock,root,key,compare,cost,cover}=scene(t,'Clear',true)
  const weather={celsius:-4,humidityPct:97,cloud:.1,precipitation:'none'}
  let rising=true
  env.register('sun','sun-moon-ephemeris',(_,p)=>({sun:rising&&p?[1,0,0]:[-1,0,0]}))
  env.replacePins('season',weather)
  const before=cost()
  const a=layer.service.coating(root)
  assert(a.frost>0)
  assert.deepEqual(cost(),before)
  assert.deepEqual(films(a),films(layer.service.sample(root)))
  rising=false
  assert.equal(compare().frost,0)
  rising=true
  for(const exposure of ['open','covered','inside','unknown']){
    cover(exposure)
    for(const wind of [undefined,[0,0],[5,0],[.1,-.3]]){
      env.replacePins('season',wind?{...weather,wind}:weather)
      clock.step(.2);env.refresh()
      const {frost}=compare()
      if(exposure==='covered'||exposure==='inside'||wind?.[0]===5)assert.equal(frost,0)
      else if(wind)assert(frost>0)
    }
  }
  cover('open')
  env.replacePins('season',{...weather,sun:[-1,0,0]})
  assert.equal(compare().frost,0)
  env.replacePins('local',{local:[{surface:key,values:{sun:[1,0,0],wind:[0,0]}}]})
  assert(compare().frost>0)
  env.clearPins('local')
  env.replacePins('season',{...weather,precipitation:'snow',rateMmH:1})
  assert.equal(compare().frost,0)
})

test('frost, edits, explicit zero, holds and weather changes retain the full ground reading',t=>{
  const {env,layer,clock,root,key,abort,compare,cost}=scene(t)
  const {correct,coating}=layer.service
  const dawn={celsius:-2,humidityPct:95,cloud:0,precipitation:'none',sun:[1,0,0]}
  env.replacePins('season',dawn)
  const before=cost().winds
  assert.ok(compare().frost>0)
  assert.equal(cost().winds-before,2)
  env.replacePins('season',{celsius:9})
  coating(root)
  correct([{surface:key,values:{wetness:.45,ice:.7,snowDepthM:.02}}])
  assert.deepEqual(compare(),{wetness:.45,ice:.7,snowDepthM:.02,frost:0})
  env.replacePins('local',{local:[{surface:key,values:{wetness:0,ice:0}}]})
  assert.equal(compare().wetness,0)
  assert.equal(compare().ice,0)
  env.clearPins('local')
  correct([{surface:key,values:null}])
  env.replacePins('local',{local:[{surface:key,values:dawn}]})
  assert.ok(compare().frost>0)
  env.clearPins('local')
  env.replacePins('season',{celsius:8,wetness:0,snowDepthM:.04,ice:.85})
  assert.deepEqual(compare(),{wetness:0,ice:.85,snowDepthM:.04,frost:0})
  env.capture({ice:.01,wetness:.25});env.refresh()
  assert.equal(compare().ice,.01)
  assert.equal(compare().wetness,.25)
  env.release()
  assert.equal(compare().ice,.85)
  for(const celsius of [-7,0,12])for(const precipitation of ['none','rain','snow','freezingRain']){
    env.replacePins('season',{celsius,precipitation,humidityPct:78})
    clock.step(.5);env.refresh()
    compare()
    compare({...root,normal:[.5,.5,-.5]})
    compare({...root,level:'deck-2',part:'wood'})
  }
  assert.throws(()=>coating({...root,normal:[0,0,0]}))
  abort.abort()
  assert.throws(()=>coating(root),{name:'AbortError'})
})

test('moving treads match the full ground weather without light or shadow queries',t=>{
  const {env,clock,root,layer,key,cost,cover}=scene(t,'Rain')
  const {traction,sample,contribute}=layer.service
  const p={x:root.x,y:root.y,z:root.z,part:root.part,level:root.level,code:root.code,normal:root.normal}
  const read=({wetness,snowDepthM,ice,celsius})=>({wetness,snowDepthM,ice,celsius})
  const compare=(p,fast=true)=>{
    const before=cost(),actual=read(traction(p))
    if(fast)assert.deepEqual(cost(),before)
    assert.deepEqual(actual,read(sample({...p,surface:ground(p.x,p.z)})))
    return actual
  }
  for(const [precipitation,celsius] of [['rain',9],['freezingRain',-3],['snow',-2],['none',5]]){
    env.replacePins('season',{precipitation,celsius,...(precipitation==='none'?{}:{rateMmH:2})})
    clock.step(1);env.refresh()
    for(const exposure of ['open','covered','inside','unknown']){
      cover(exposure)
      compare(p)
      compare({...p,x:p.x+1,z:p.z-.03,normal:{x:0,y:1,z:.1}})
    }
  }
  cover('open')
  const release=contribute('tyre-ice','ice',()=>.34)
  assert.equal(compare(p).ice,.34)
  release()
  env.replacePins('local',{local:[{surface:key,values:{celsius:-7,wetness:.54}}]})
  assert.equal(compare(p,false).celsius,-7)
  env.clearPins('local')
  env.capture({ice:.2});env.refresh()
  assert.equal(compare(p,false).ice,.2)
  env.release()
  assert.throws(()=>traction({...p,normal:[0,0,0]}))
})
