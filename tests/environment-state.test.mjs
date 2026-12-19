import test from 'node:test'
import assert from 'node:assert/strict'
import {current} from '../tools/conditions.mjs'
import {Waterloo,outlook,waterlooSun} from '../src/weather.ts'
import {resolve,validate} from '../src/things/environment-state/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createClock} from '../src/things/game-clock/index.ts'
const t=1791306000000,clock=createClock(t),sun=waterlooSun(t)
const packet={time:t/1000,interval:900,precipitation:.5,temperature_2m:6,relative_humidity_2m:82,
  visibility:1250,cloud_cover:90,weather_code:63,wind_speed_10m:18,wind_direction_10m:270}
const feed=current(packet,t)
const read=(pins={},r=null)=>resolve(outlook(sun,r,r?undefined:'Clear'),clock.at(t),r,!r,false,validate(pins)).reading
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
test('interval conversion, saturation, individual defaults and types',()=>{
  for(const [precipitation,rate] of [[0,0],[.5,2],[250,1000],[251,1000]]){
    const f=current({...packet,precipitation},t)
    assert.equal(f.rate,rate);assert.equal(!!f.saturated,precipitation>250)
  }
  for(const interval of [0,-1,NaN])assert.throws(()=>current({...packet,interval},t))
  assert.throws(()=>current({...packet,wind_speed_10m:-1},t))
  const s=read({},feed)
  assert.deepEqual([s.rateMmH,s.humidityPct,s.visibilityM,s.celsius,s.cloud],[2,82,1250,6,.9])
  near(s.rain,.687661);near(s.wetness,.927661);near(s.wind[0],5);near(s.wind[1],0)
  for(const [type,codes] of Object.entries({drizzle:[51,53,55],freezingRain:[56,57,66,67],snow:[71,73,75,77,85,86],hail:[96,99],rain:[0,63,95]}))
    for(const code of codes){
      const x=read({},{...feed,code,humidityPct:101,snowDepthM:.02})
      assert.equal(x.precipitation,type);assert.equal(x.storm,code>=95);assert.equal(x.snowDepthM,.02)
      assert.equal(x.visibilityM,1250);assert.notEqual(x.humidityPct,101)
    }
  for(const cloud of [0,50,100])assert.equal(read({},{...feed,cloud,rate:0,code:0}).cloud,cloud/100)
  for(const [direction,x,z] of [[0,0,5],[90,-5,0],[180,0,-5],[270,5,0],[360,0,5]]){
    const w=read({},{...feed,direction}).wind
    near(w[0],x);near(w[1],z)
  }
  for(const wind of [0,90,400])near(Math.hypot(...read({},{...feed,wind}).wind),wind?25:0)
})
test('bounds, intensity, independent deposits and daylight',()=>{
  for(const [k,min,max] of [['celsius',-70,70],['humidityPct',0,100],['cloud',0,1],['light',0,1],['wetness',0,1],['ice',0,1],['visibilityM',0,200000],['rateMmH',0,1000],['snowDepthM',0,20],['moonPhase',0,.999999]]){
    for(const n of [min,max])assert.equal(read({[k]:n})[k],n)
    for(const n of [min-1,max+1,NaN,Infinity])assert.throws(()=>read({[k]:n}),RangeError)
  }
  for(const [rateMmH,S] of [[0,.27],[.03724223,.27],[1,.546],[5.4171882,1],[1000,1]]){
    for(const precipitation of ['rain','snow','mixed','icePellets','hail','freezingRain']){
      const s=read({precipitation,rateMmH}),snow=['snow','icePellets'].includes(precipitation)
      near(snow?s.snow:s.rain,S)
      near(s.wetness,snow||precipitation==='hail'?0:Math.min(1,.24+S))
      near(s.snowDepthM,snow?.05*Math.min(1,.14+S):0)
      assert.equal(s.ice,+(precipitation==='freezingRain'))
    }
  }
  for(const [alt,light] of [[-90,0],[-6,0],[0,.375],[2,.5],[10,1],[90,1]]){
    const a=alt*Math.PI/180,s=read({sun:[Math.cos(a),Math.sin(a),0]})
    near(s.altitude,alt);near(s.light,light)
  }
  assert.equal(read({rateMmH:1}).precipitation,'rain')
  assert.equal(read({precipitation:'none'},feed).rateMmH,0)
  assert.equal(read({precipitation:'snow',cloud:0}).cloud,0)
  assert.equal(read({precipitation:'snow'}).cloud,.83)
  assert.equal(read({windEast:25,windSouth:0}).wind[0],25)
})
test('wall expiry, replacement atomicity, stable revisions and disposal',()=>{
  class Detached extends Waterloo{async refresh(){}}
  const w=new Detached()
  w.projection=()=>t
  const q=createEnvironment(clock,()=>w.value,w)
  let count=0
  q.subscribe('test',()=>count++)
  for(const [source,age] of [['Open-Meteo',55],['CYKF',92]]){
    w.report={...feed,source};w.status='live'
    for(const [elapsed,status] of [[age*60000,'live'],[age*60000+1,'cached'],[10800000,'cached'],[10800001,'offline']]){
      w.wall=()=>t+elapsed
      w.tick(true)
      assert.equal(w.status,status);assert.equal(q.current().instant,t)
      assert.equal(q.current().sky,status==='offline'?'Partly cloudy':'Rain')
    }
  }
  q.replacePins('debug',{wetness:.4})
  const before=q.current(),events=count
  for(const bad of [{humidityPct:101},{snowDepthM:-1},{wind:[25,1]},{sun:[0,0,0]},{rateMmH:Infinity},
    {precipitation:'none',rateMmH:1},{windEast:25},{moonPhase:1},{wind:[0,1],windSouth:0},{unknown:0}]){
    assert.throws(()=>q.replacePins('debug',{wetness:1,...bad}),RangeError)
    assert.equal(q.current(),before);assert.equal(count,events)
  }
  q.clearPins('debug')
  assert.equal(q.current().wetness,0)
  q.stop();q.stop()
  assert.throws(q.current,{name:'AbortError'})
  assert.equal(w.environment,undefined)
})
test('fold, observer ordering, queued edits, lower pin recovery and frozen feed',()=>{
  const w=new Waterloo(true)
  let now=Date.parse('2026-11-01T05:30:00Z')
  w.projection=()=>now
  w.report=feed;w.status='live'
  const q=createEnvironment(clock,()=>w.value,w)
  const old=q.current()
  assert.equal(old.offset,-240)
  const seen=[]
  const off=q.subscribe('first',e=>{
    seen.push(e.revision)
    if(e.revision===2){remove();q.replacePins('debug',{wetness:.3})}
  })
  const remove=q.subscribe('removed',()=>assert.fail())
  q.subscribe('throw',()=>{throw Error()})
  q.subscribe('last',e=>seen.push(-e.revision))
  now+=3600000
  q.refresh()
  assert.deepEqual(seen,[2,-2,3,-3])
  assert.equal(q.current().offset,-300)
  assert.equal(q.current().instant,now)
  assert.equal(w.value.wetness,.3)
  off();off()
  q.capture({wetness:0,precipitation:'none'})
  q.refresh()
  const frozen=q.current()
  assert.equal(frozen.wetness,0)
  w.report={...feed,celsius:20}
  q.refresh()
  assert.equal(q.current(),frozen)
  q.release()
  assert.equal(q.current().wetness,.3)
  assert.equal(q.current().celsius,20)
  q.stop()
})
