import assert from 'node:assert/strict'
import test from 'node:test'
import {condition,formatTime,waterlooSun,settings,outlook,skies} from '../src/weather.ts'
import {weatherFeed,current,observation} from '../tools/conditions.mjs'
import {Air} from '../src/horizon.ts'

const at=iso=>waterlooSun(Date.parse(iso+'Z'))
test('Waterloo follows Toronto daylight saving changes even on a remote device',()=>{
  for(const [date,time,offset] of [['2026-03-08T06:59','1:59 AM',-300],['2026-03-08T07:00','3:00 AM',-240],
    ['2026-11-01T05:59','1:59 AM',-240],['2026-11-01T06:00','1:00 AM',-300],['2026-01-01T00:25','7:25 PM',-300]]){
    const a=at(date)
    assert.equal(formatTime(a.minute),time)
    assert.equal(a.offset,offset)
  }
  const d=at('2026-01-01T00:25')
  assert.deepEqual([d.year,d.month,d.day,d.dayOfWeek],[2025,12,31,3])
  assert.equal(formatTime(720),'12:00 PM')
  assert.equal(formatTime(0),'12:00 AM')
  assert.equal(formatTime(1439.75),'11:59 PM')
})
test('Solar direction, seasonal duration and shadow azimuth use the world east/south axes',()=>{
  const summer=Date.parse('2026-06-21T15:00Z'),winter=Date.parse('2026-12-21T15:00Z')
  for(const [day,rise,set,alt] of [[summer,343,1265,70],[winter,472,1009,23]]){
    const c=waterlooSun(day)
    assert.ok(Math.abs(c.sunrise-rise)<7&&Math.abs(c.sunset-set)<7)
    const noon=waterlooSun(day,(c.sunrise+c.sunset)/2)
    assert.ok(Math.abs(noon.altitude-alt)<2&&noon.south>.2&&Math.abs(noon.east)<.003)
    assert.ok(waterlooSun(day,c.sunrise).east>.52&&waterlooSun(day,c.sunset).east<-.52)
    for(let n=0;n<1440;n+=7){
      const s=waterlooSun(day,n)
      assert.ok(Math.abs(Math.hypot(s.east,s.up,s.south)-1)<1e-8)
      assert.equal(s.minute,n)
    }
  }
})
const creation=Date.UTC(2026,11,13,22)
const weather={temperature_2m:4.8,time:creation/1000,weather_code:63,wind_speed_10m:18,wind_direction_10m:270,
  cloud_cover:93,precipitation:.5,interval:900}
const metar={icaoId:'CYKF',temp:-4,obsTime:creation/1000,wxString:'-SN',cover:'BKN',wdir:85,wspd:10}
test('Static conditions replace only weather, and returning to live restores the local report',()=>{
  const source=current(weather,creation)
  const fixed=waterlooSun(creation,270)
  const rain=outlook(fixed,source)
  assert.equal(rain.sky,'Rain')
  assert.ok(rain.rain>.59&&rain.windX>4.99&&rain.snow===0)
  assert.equal(source.rate,2)
  for(const sky of skies){
    const c=outlook(fixed,source,sky)
    assert.equal(c.minute,270)
    assert.equal(c.sky,sky)
    assert.equal(c.rain>0,sky==='Rain')
    assert.equal(c.snow>0,sky==='Snow')
  }
  assert.equal(outlook(fixed,source).sky,'Rain')
  assert.deepEqual([0,1,2,3,45,48,56,71,86,95].map(condition),
    ['Clear','Partly cloudy','Partly cloudy','Overcast','Fog','Fog','Rain','Snow','Snow','Rain'])
  assert.equal(settings({minute:-15}).minute,undefined)
  assert.equal(settings({minute:0}).minute,0)
  assert.equal(settings({sky:'invalid'}).sky,undefined)
  assert.throws(()=>observation({...metar,icaoId:'CYYZ'},creation))
  assert.throws(()=>current({...weather,cloud_cover:null},creation))
})
test('Concurrent browsers share one Waterloo report. Airport fallback, outage and recovery age correctly',async()=>{
  let now=creation,count=0,offline=false
  const get=weatherFeed(async url=>{
    count++
    if(offline)throw Error('Offline')
    return {ok:true,json:async()=>url.includes('metar')?[{...metar,obsTime:now/1000}]:{current:weather}}
  },()=>now)
  const replies=await Promise.all(Array.from({length:6},()=>get()))
  assert.equal(count,1)
  assert.equal(replies[5].report.source,'Open-Meteo')
  now+=60*60000
  const fallback=(await get()).report
  assert.equal(fallback.source,'CYKF')
  assert.equal(condition(fallback.code),'Snow')
  assert.ok(Math.abs(fallback.wind-18.52)<.001)
  offline=true
  now+=93*60000
  assert.equal((await get()).stale,true)
  now+=93*60000
  assert.equal((await get()).report,null)
  offline=false
  now+=4*60000
  assert.equal((await get()).stale,false)
  assert.equal((await get()).report.time,now)
})
test('Lamps illuminate the walker locally and fade on opposite sides of the campus',()=>{
  const a=new Air()
  a.add(-91.07,5.7,54.78,11.6,.87,true)
  a.add(1260,3.3,472.8,12,.95)
  assert.equal(a.person(-91,54),0)
  a.twilight.value=1
  assert.ok(a.person(-91,54)>1.2&&a.person(1260,473)>1.2)
  assert.equal(a.person(-91,104),a.person(1260,506))
  assert.ok(a.person(-91,61)<a.person(-91,58))
  assert.equal(a.sources.length,3)
})

// JPL Horizons observer ephemeris, airless, 43.4704° N 80.5429° W,
// 335 m. Columns are body, UTC, azimuth, elevation and illuminated percent.
const horizons=[
  [10,"2026-06-21T00:00",293.16612,9.735179,100],
  [10,"2026-06-21T06:00",8.958909,-22.582403,100],
  [10,"2026-06-21T12:00",78.165183,22.197766,100],
  [10,"2026-06-21T18:00",203.179182,68.640242,100],
  [10,"2026-06-22T00:00",293.130464,9.770868,100],
  [10,"2026-09-26T00:00",277.176713,-9.190513,100],
  [10,"2026-09-26T06:00",16.999629,-46.545009,100],
  [10,"2026-09-26T12:00",99.041977,7.459094,100],
  [10,"2026-09-26T18:00",196.256795,43.870491,100],
  [10,"2026-09-27T00:00",276.952999,-9.522343,100],
  [10,"2026-12-13T00:00",259.664136,-23.412049,100],
  [10,"2026-12-13T06:00",27.468663,-67.761958,100],
  [10,"2026-12-13T12:00",114.175352,-8.298502,100],
  [10,"2026-12-13T18:00",190.838465,22.60012,100],
  [10,"2026-12-14T00:00",259.534356,-23.368647,100],
  [301,"2026-06-21T00:00",208.91077,45.381177,40.63822],
  [301,"2026-06-21T06:00",283.007963,-12.048516,42.92902],
  [301,"2026-06-21T12:00",20.376239,-45.290947,46.19298],
  [301,"2026-06-21T18:00",99.19825,6.533181,49.20033],
  [301,"2026-06-22T00:00",192.507095,42.138631,51.16908],
  [301,"2026-09-26T00:00",104.613516,13.542597,99.45425],
  [301,"2026-09-26T06:00",205.49012,44.244009,99.69073],
  [301,"2026-09-26T12:00",282.509044,-9.782536,99.86986],
  [301,"2026-09-26T18:00",16.246286,-41.563859,99.95973],
  [301,"2026-09-27T00:00",92.143293,10.041923,99.82817],
  [301,"2026-12-13T00:00",230.339906,7.65799,13.06483],
  [301,"2026-12-13T06:00",294.239481,-50.942233,14.80651],
  [301,"2026-12-13T12:00",74.982671,-42.88479,17.07327],
  [301,"2026-12-13T18:00",136.680895,16.016846,18.80356],
  [301,"2026-12-14T00:00",224.089937,16.873729,20.06354]
]
test('sun and moon match the independent Waterloo sky positions and lunar illumination',()=>{
  for(const [body,when,a,h,illumination] of horizons){
    const {lunar,east,up,south}=at(when),rad=Math.PI/180
    const direction=body===10?[east,up,south]:[lunar.x,lunar.y,lunar.z]
    const expected=[Math.sin(a*rad)*Math.cos(h*rad),Math.sin(h*rad),-Math.cos(a*rad)*Math.cos(h*rad)]
    const angle=Math.acos(Math.min(1,direction.reduce((s,n,i)=>s+n*expected[i],0)))/rad
    assert.ok(angle<(body===10?.025:.098),[body,when,angle])
    if(body===301){
      const lit=50*(1-lunar.x*east-lunar.y*up-lunar.z*south)
      assert.ok(Math.abs(lit-illumination)<.26,[when,lit,illumination])
    }
  }
  for(const day of ['2026-03-08','2026-11-01']){
    const live=at(day+'T18:00')
    const simulated=waterlooSun(Date.parse(day+'T05:24Z'),live.minute)
    assert.equal(live.altitude,simulated.altitude)
    assert.deepEqual(live.lunar,simulated.lunar)
    assert.equal(live.sunrise,simulated.sunrise)
  }
})

test('the Central Services plume responds to observed temperature and simulated weather',async()=>{
  const {condensation}=await import('../src/vapour.ts')
  const sun=at('2026-12-13T18:00:00')
  const sample=celsius=>({celsius,wind:18,code:2,cloud:54,rate:0,direction:90})
  const cold=outlook(sun,sample(-11)),mild=outlook(sun,sample(12)),hot=outlook(sun,sample(24))
  assert.equal(cold.windX,-5)
  assert.ok(condensation(cold)>condensation(mild)&&condensation(mild)>0)
  assert.equal(condensation(hot),0)
  assert.ok(condensation(outlook(sun,sample(24),'Snow'))>.9)
  assert.equal(condensation(outlook(sun,sample(-11),'Clear')),0)
})
