// Node 24 from source. Exercise the shipped planner and surface fallback without a browser.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {createClock} from '../../../../src/things/game-clock/index.ts'
import {createWeather} from '../../../../src/things/weather-system/index.ts'
import {curve} from '../../../../src/things/temperature-and-comfort/curve.ts'
import {rows} from '../../../../src/things/weather-system/climate.ts'
import {Film,supply,retention,distance} from '../../../../src/things/surface-weather-layer/film.ts'
import {Winter,winter} from '../../../../src/things/surface-weather-layer/winter.ts'
import {field} from '../../../../src/things/snowfall-rendering/index.ts'
import {profile} from '../../../../src/things/rain-rendering/profile.ts'

const sum=key=>Number(rows.reduce((n,row)=>n+row[key],0).toFixed(6))
console.log('wet, liquid, snow, both dates',...['wetDays','liquidDays','snowDays','bothDays'].map(sum))
const T=retention(distance(57.8,58.1))
console.log('ground T',T)
const snapshot={input:null,pins:{},simulated:true,revision:1}
for(const month of [10,1]){
  const t=Date.UTC(2026,month-1,6,month===1?17:16)
  const clock=createClock(t)
  const row={1:.2,2:.2,3:month===1?.9:.5,8:.6}
  const w=createWeather(clock,{subscribe:()=>()=>{}},17,{fixture:(_,i)=>row[i]??.5})
  const end=t+14400000
  const plan=w.plan(clock.at(t).date)
  assert.equal(plan.phases.length,1)
  assert.equal(plan.phases[0].start,t)
  assert.equal(plan.phases[0].end,end)
  assert.equal(w.at(t).precipitation,'none')
  const first=w.at(t+1)
  assert.ok(first.rateMmH>0)
  assert.equal(first.precipitation,month===10?'drizzle':'snow')
  console.log('first ms',first.precipitation,first.rateMmH)
  if(month===10){
    const air=curve(t-900000,.5)
    console.log('11:45 EDT dry humidity',air.humidityPct)
    const masked={...snapshot,pins:{precipitation:'none',rateMmH:0}}
    assert.equal(w.effectiveTotals(t,end,masked).waterMm,0)
  }else{
    let high=-Infinity
    for(let i=0;i<=300;i++)high=Math.max(high,curve(t+i*60000,.5).celsius)
    console.log('12:00 to 17:00 EST maximum ordinary C',high)
    assert.ok(high<0)
  }
  assert.equal(w.at(end).precipitation,'none')
  console.log(plan.date,w.effectiveTotals(t,end,snapshot))
  const at=m=>w.effectiveAt(m,snapshot)
  for(const offset of [-60,-30,-15,0,15,60,225,240,241,270,300]){
    const m=t+offset*60000,s=at(m),n=w.at(m)
    const {D}=profile(s.precipitation,s.rateMmH,s.rain)
    const {A}=field(s.precipitation,s.rateMmH,n.gain)
    console.log(offset,n.stage,n.state,...[n.front,n.e,s.cloud,s.wind[0],s.rateMmH,D,A,supply(s),winter(s).depth].map(v=>+v.toFixed(9)))
  }
  // Test only the present behaviours. Compare a sparse publication with one sample per second.
  for(const step of [14400000,1000]){
    const f=new Film(t,supply(at(t))),solid=new Winter(t,winter(at(t)))
    for(let m=t+step;m<=end;m+=step){
      const e=at(m)
      f.set(m,supply(e))
      solid.set(m,winter(e))
    }
    console.log('step ms',step,'end wetness at T=600 s',f.sample(1,600),'end depth m',solid.sample(1,1).snowDepthM)
  }
  const request={owner:'transition-study',id:'1',reason:'wait',untilMs:end}
  const peak=t+3600000
  clock.registerSchedule('wake','alarm',{once:[{id:'bell',kind:'interrupt',instant:peak}]})
  assert.equal(clock.preview(request).reached,peak)
  assert.equal(clock.now().instant,t)
  const receipt=clock.skip(request)
  assert.equal(receipt.status,'interrupted')
  assert.equal(receipt.reached,peak)
  assert.deepEqual(clock.skip(request),receipt)
  const rest=clock.skip({...request,id:'2'})
  assert.equal(rest.reached,end)
  const mm=(a,b)=>w.effectiveTotals(a,b,snapshot).waterMm
  assert.ok(Math.abs(mm(t,peak)+mm(peak,end)-mm(t,end))<1e-9)
  console.log('interrupted mm, resumed mm',mm(t,peak),mm(peak,end))
  w.stop()
  clock.stop()
}
// A different water amount on the next date must not introduce a second onset.
{
  const midnight=Date.UTC(2026,9,7,4)
  const clock=createClock(midnight-4*3600000)
  const day=clock.now().dayKey
  const w=createWeather(clock,{subscribe:()=>()=>{}},17,{fixture:(k,i)=>{
    if(k===day&&i===11)return .1
    if(k===day+1&&i===4)return .9
    return ({1:.2,2:.2,8:.6})[i]??.5
  }})
  const seam=[-1,0,1].map(delta=>w.at(midnight+delta))
  assert.equal(new Set(seam.map(s=>s.phaseId)).size,1)
  assert.ok(seam.every(s=>s.phaseId&&s.stage==='peak'&&s.e===1))
  const amount=(a,b)=>w.effectiveTotals(midnight+a*3600000,midnight+b*3600000,snapshot).waterMm
  assert.ok(Math.abs(amount(-4,0)+amount(0,4)-amount(-4,4))<1e-9)
  console.log('joined',seam[1].phaseId,seam.map(s=>s.rateMmH),amount(-4,0),amount(0,4),amount(-4,4))
  w.stop()
  clock.stop()
}
if(process.argv.includes('--inventory')){
  const items=load()
  console.log('wishlist',items.length,'direct users',items.filter(i=>i.deps.includes('weather-transitions')).map(i=>i.id))
  const map=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
  const tiles=[...new Set(map.tiles)].sort()
  console.log('map',map.date,tiles.length,'unique tiles',tiles[0],tiles.at(-1))
  // Conservative compatibility inventory. Include standalone mocks, QA and previous findings.
  const uses=/surface-weather-layer|surfaceWeatherQA|\bFilm\b|\bWinter\b|surfaceStage|weatherQA|weather-system|skyQA\.gate|clockQA|temperature-and-comfort|\.snapshotOverrides\(|\.effectiveTotals\(|\.effectiveAt\(|\b(?:catalogPlugin|withViewBuild|withStagedViews|prepareSky|viewWind)\b|waterloo\.atmosphere\.v1|\.travel\(/
  for(const root of ['src','tools','tests']){
    for(const file of readdirSync(root,{recursive:true}).sort()){
      if(!/\.(?:[cm]?js|ts|py)$/.test(file)||file.includes('spec-weather-transitions/'))continue
      const hits=readFileSync(root+'/'+file,'utf8').split('\n').flatMap((line,i)=>uses.test(line)?[i+1]:[])
      if(hits.length)console.log(root+'/'+file,hits.join(','))
    }
  }
}
