import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferAttribute,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {roofs} from '../src/things/environment-state/geometry.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {atmosphere} from '../src/things/sky-and-atmosphere/service.ts'
import {outlook,waterlooSun,Waterloo} from '../src/weather.ts'

test('solar projections isolate repeated reads, clock overrides and both Toronto folds',()=>{
  const first=Date.parse('2026-11-01T05:30:00Z'),second=first+3600000
  const s=waterlooSun(first),expected=structuredClone(s)
  s.lunar.x=10;s.sunrise=0
  assert.deepEqual(waterlooSun(first),expected)
  assert.deepEqual(waterlooSun(first,90),expected)
  const later=waterlooSun(second)
  assert.equal(later.minute,expected.minute)
  assert.equal(later.offset,-300)
  assert.equal(expected.offset,-240)
  assert.notDeepEqual(later.lunar,expected.lunar)
  assert.deepEqual(waterlooSun(second,90),later)
  assert.deepEqual(waterlooSun(first),expected)
  assert.notEqual(waterlooSun(first+1).east,expected.east)
  assert.notEqual(waterlooSun(first-86400000).sunrise,expected.sunrise)
  assert.deepEqual(waterlooSun(first),expected)
})

test('the atmospheric column respects local sky overrides without tracing the lamps and ground',()=>{
  const instant=Date.parse('2026-10-28T17:00:00Z'),weather=outlook(waterlooSun(instant),null,'Rain')
  const calls=[],p={x:3,y:1,z:-2}
  const env=createEnvironment(createClock(instant),()=>weather,undefined,{
    site(point){calls.push('site');return {exposure:'open',surface:point.x>0?'hill':'vale'}},
    shadow(){calls.push('shadow');return true}
  })
  const orbit={sun:[0,.6,.8],moonDirection:[0,0,1],moonPhase:.25}
  env.register('orbit','sun-moon-ephemeris',(_,point)=>point?orbit:undefined)
  env.register('wind','wind-field',()=>{calls.push('wind');return {wind:[0,1]}})
  env.register('ground','surface-weather-layer',()=>{calls.push('ground');return {ice:0}})
  env.register('lamp','light',()=>{calls.push('lamp');return {light:1}})
  const world=atmosphere({environment:env,ephemeris:{at:()=>orbit},status:()=>({generation:1,mode:'table'}),
    instant:()=>instant,observer:c=>c.position})
  function compare(where,expected){
    const full=env.at(where)
    calls.length=0
    const air=world.sample(p,where)
    assert.deepEqual(calls,expected)
    for(const key of ['sun','altitude','moonDirection','moonPhase','visibilityM','cloud','revision','instant'])
      assert.deepEqual(air[key],full[key],key)
  }
  compare(p,[])
  env.replacePins('test',{global:{cloud:.55,visibilityM:2000},local:[
    {surface:'hill',values:{cloud:0,visibilityM:0,moonPhase:0}},
    {surface:'vale',values:{sun:[1,0,0],cloud:1,moonDirection:[0,1,0]}}
  ]})
  compare(p,['site'])
  compare({...p,x:-2},['site'])
  compare({...p,surface:'vale'},[])
  compare({...p,enclosure:{exposure:'inside'}},[])
  env.capture({sun:[0,1,0]})
  env.refresh()
  compare(p,['site','shadow'])
  world.stop();env.stop()
})

test('weather projections track same-instant report edits and keep captured readings isolated',()=>{
  const t=Date.parse('2026-10-28T17:00:00Z'),w=new Waterloo(true)
  w.projection=()=>t
  w.report={source:'CYKF',time:t,celsius:7,cloud:80,code:61,wind:0,direction:0,rate:2}
  const env=createEnvironment(createClock(t),()=>w.value,w),events=[],calls=[]
  const wind=[1,2],p={x:0,y:0,z:0}
  env.register('air','wind-field',()=>{calls.push('wind');return {wind}})
  env.register('ice','surface-weather-layer',s=>{
    calls.push(['ice',Object.isFrozen(s),Object.isFrozen(s.wind),Object.isFrozen(s.origins),Object.isFrozen(s.estimates)])
    return {ice:0}
  })
  env.subscribe('observer',event=>events.push(event.changed))
  const first=env.at(p)
  assert.equal(first.origins.humidityPct,'preset')
  assert.deepEqual(first.estimates,['humidityPct','visibilityM','snowDepthM','wetness','light'])
  env.capture({cloud:.25});env.refresh()
  const held=env.at(p)
  wind[0]=3;w.report.celsius=11;w.report.humidityPct=72
  env.invalidate('air')
  assert.deepEqual(env.at(p),held)
  assert.equal(w.value.celsius,7)
  assert.equal(w.value.cloud,.25)
  assert.equal(calls.length,4)
  env.release()
  const live=env.at(p)
  assert.equal(w.value.celsius,11)
  assert.equal(live.humidityPct,72)
  assert.equal(live.origins.humidityPct,'report')
  assert.deepEqual(live.wind,[3,2])
  assert.deepEqual(held.wind,[1,2])
  assert.deepEqual(calls,Array(3).fill(['wind',['ice',true,true,true,true]]).flat())
  assert.deepEqual(events.at(-1),['cloud','celsius','humidityPct','origins','estimates'])
  env.stop()
})

const open={exposure:'open',clearSky:true}
const opaque={exposure:'covered',clearSky:false}
const glass={exposure:'covered',clearSky:true}
const panel=()=>new Mesh(new PlaneGeometry(3,3).rotateX(-Math.PI/2),new MeshBasicMaterial())

test('roof moves within a cell, crosses a seam and leaves an overlapping set of roots',()=>{
  const root=new Group(),branch=new Group(),a=panel(),b=panel()
  root.add(branch,b)
  branch.add(a)
  a.position.set(6,3,-6)
  b.position.set(12,3,-12)
  const groups=new Set([root,branch]),index=roofs(groups)
  const read=(x,z)=>index.sample({x,z,y:0})
  let revision=index.sync()
  assert.equal(revision,2)
  assert.deepEqual(read(6,-6),opaque)
  for(const [x,z] of [[9,-6],[32,-6],[34,-6],[34,-32],[-32,-32],[-32,32]]){
    const old=a.position.clone()
    a.position.set(x,3,z)
    assert.equal(index.sync(),++revision)
    assert.equal(index.sync(),revision)
    assert.deepEqual(read(old.x,old.z),open)
    assert.deepEqual(read(x,z),opaque)
    assert.deepEqual(read(12,-12),opaque)
  }
  a.material.transparent=true
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),glass)
  root.remove(b)
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(12,-12),open)
  root.remove(branch)
  assert.equal(index.sync(),revision)
  groups.delete(branch)
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),open)
  groups.add(branch)
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),glass)
  branch.rotation.z=Math.PI/2
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),open)
  index.stop()
})

test('world-space roof sampling follows buffer edits, custom getters, ranges and eviction',()=>{
  const m=panel(),g=m.geometry
  g.translate(5,4,5)
  const index=roofs(new Set([m]))
  const check=(expected,x=5)=>{
    index.sync()
    const p={x,y:1,z:5}
    assert.deepEqual(index.sample(p),expected)
    index.evict()
    assert.deepEqual(index.sample(p),expected)
  }
  check(opaque)
  const position=g.attributes.position
  for(let i=0;i<position.count;i++)position.setX(i,position.getX(i)+4)
  position.needsUpdate=true
  check(open)
  check(opaque,9)
  class Shifted extends BufferAttribute{
    getX(i){return super.getX(i)-4}
  }
  g.setAttribute('position',new Shifted(position.array.slice(),3))
  check(opaque)
  g.setDrawRange(0,0)
  check(open)
  g.setDrawRange(0,Infinity)
  check(opaque)
  m.geometry=g.toNonIndexed()
  m.geometry.setAttribute('position',new BufferAttribute(m.geometry.attributes.position.array,3))
  check(opaque,9)
  m.geometry.index=null
  m.visible=false
  check(opaque,9)
  index.stop()
})

test('same-instant light publications still read mutable providers and apply local pins in order',()=>{
  const instant=1791306000000,raw=outlook(waterlooSun(instant),null,'Clear')
  const env=createEnvironment(createClock(instant),()=>raw)
  const p={x:1,y:1,z:1,surface:'deck'}
  const calls=[],events=[],weather={wetness:.9,snowDepthM:.1,ice:.2},wind={wind:[1,2]}
  let lamp=.6
  env.register('air','wind-field',s=>{calls.push(['wind',s.revision]);return wind})
  env.register('layer','surface-weather-layer',s=>{calls.push(['layer',...s.wind]);return weather})
  env.register('lamps','light',s=>{calls.push(['light',s.wetness,s.ice]);return {light:lamp}})
  env.replacePins('case',{global:{sun:[0,-1,0]},local:[{surface:'deck',values:{ice:.4,wind:[3,4]}}]})
  env.subscribe('observer',notice=>events.push([notice,env.at(p)]))
  const previous=env.current()
  env.invalidate('lamps')
  weather.wetness=.3;weather.ice=.1;wind.wind[0]=5;lamp=.8
  env.invalidate('lamps')
  for(const [i,[notice,s]] of events.entries()){
    const revision=previous.revision+i+1
    assert.deepEqual(notice,{oldRevision:revision-1,revision,instant,changed:['surface']})
    assert.ok(Object.isFrozen(notice)&&Object.isFrozen(s)&&Object.isFrozen(s.origins))
    assert.equal(s.revision,revision)
    assert.equal(s.wetness,i?.3:.9)
    assert.equal(s.ice,.4)
    assert.equal(s.origins.ice,'pin')
    assert.equal(s.origins.wetness,'provider')
    assert.equal(s.light,i?.8:.6)
    assert.deepEqual(calls.slice(i*3,i*3+3),[['wind',revision],['layer',3,4],['light',i?.3:.9,.4]])
  }
  assert.equal(events.length,2)
  assert.equal(calls.length,6)
  env.clearPins('case')
  assert.deepEqual(env.at(p).wind,[5,2])
  assert.equal(env.at(p).ice,.1)
  lamp=2
  env.invalidate('lamps')
  assert.deepEqual(env.trace().failures,['lamps'])
  lamp=.5
  env.invalidate('lamps')
  assert.deepEqual(env.trace().failures,[])
  env.stop()
})

test('each local provider sees its own frozen reading and the preceding provider values',()=>{
  const instant=1791306000000,raw=outlook(waterlooSun(instant),null,'Clear')
  const env=createEnvironment(createClock(instant),()=>raw)
  const reads=[],wind=[3,4]
  env.register('wind','wind-field',s=>{reads.push(s);return {wind}})
  env.register('surface','surface-weather-layer',s=>{reads.push(s);return {wetness:.8}})
  env.register('lamp','light',s=>{reads.push(s);return {light:.2}})
  const p={x:0,y:2,z:3}
  const first=env.at(p)
  wind[0]=-1
  const second=env.at(p)
  assert.equal(reads.length,6)
  assert.deepEqual(reads[1].wind,[3,4])
  assert.deepEqual(reads[4].wind,[-1,4])
  assert.equal(reads[1].origins.wind,'provider')
  assert.equal(reads[2].origins.wetness,'provider')
  assert.equal(reads[2].wetness,.8)
  assert.equal(first.origins.light,'provider')
  assert.notEqual(first.origins,reads[2].origins)
  for(const sample of [env.current(),...reads,first,second]){
    for(const field of [sample,sample.origins,sample.estimates,sample.wind,sample.sun,sample.moonDirection])
      assert.ok(Object.isFrozen(field))
    assert.throws(()=>sample.estimates.push('ice'),TypeError)
    assert.throws(()=>{sample.origins.wind='pin'},TypeError)
  }
  env.stop()
})
