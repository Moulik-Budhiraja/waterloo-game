import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {network,allows} from '../src/things/grt-network-and-timetables/index.ts'
import {project} from '../src/things/grt-network-and-timetables/shape.ts'
import {owner} from '../src/things/grt-network-and-timetables/owner.ts'
import {sample} from '../tools/things/grt-network-and-timetables/sample.mjs'
import {serviceInstant} from '../src/things/game-clock/calendar.ts'
import {pickups} from '../src/ion-day.ts'

const root='public/assets/things/grt-network-and-timetables/'
const packs=JSON.parse(readFileSync(root+'index.json')).map(m=>{
  const blob=readFileSync(root+m.digest+'.bin')
  assert.equal(createHash('sha256').update(blob).digest('hex'),m.digest)
  return JSON.parse(gunzipSync(blob))
})
const grt=network(packs)
test('pinned source, dated exceptions and region totals',()=>{
  const [p]=packs
  assert.equal(p.patterns.length,193)
  assert.equal(p.records.length,25232)
  assert.equal(p.records.reduce((n,t)=>n+p.templates[t[4]].length,0),738136)
  assert.equal(Object.values(p.shapes).flat().length,46443)
  assert.equal(Object.keys(p.routes).length,53)
  const days=Object.keys(p.dates).map(date=>grt.calendar(date))
  assert.equal(days.length,123)
  assert.equal(days.reduce((n,d)=>n+d.total,0),441457)
  assert.deepEqual(days.filter(d=>d.routes['3011']).map(d=>d.date).sort(),[17,18,24,25].map(d=>'2027-04-'+d))
  assert(!grt.calendar('2028-04-17').routes['3011'])
  assert.equal(grt.calendar('2027-12-25').sourceDate,'2026-12-25')
  assert.equal(grt.calendar('2026-12-25').total,476)
  assert.equal(grt.calendar('2026-12-26').total,1453)
})
test('city stands and directed shape order',()=>{
  const date='2026-12-24',instant=serviceInstant(date,0)
  const uw=grt.station('UW',instant)
  assert.equal(uw.bays.length,5)
  assert.equal(uw.gaps.length,148)
  assert.equal(grt.station('charles-street-terminal',instant).bays.length,0)
  assert.equal(grt.station('place_FVM',instant).gaps.length,549)
  const routes=grt.patterns('13',date)
  assert(routes.some(p=>p.stops.slice(0,3).join()==='1262,2531,1096'))
  for(const p of routes)assert(p.approaches.every((a,i)=>!i||a.metres>=p.approaches[i-1].metres))
  const departures=grt.departures('1262',instant,instant+86399999).filter(c=>c.route==='13')
  assert.equal(departures.length,37)
  assert.equal(departures.filter(c=>c.departure<instant+29820000).length,5)
  assert.equal(pickups.length,33)
  assert(!grt.departures('1260',instant,instant+86399999).some(c=>c.route==='13'))
  assert(Object.isFrozen(uw.bays[0].anchor))
})
test('loop and least squares for two calls on a reversed approach',()=>{
  assert.deepEqual(project([[0,0],[10,0],[0,0]],[[0,0],[10,0],[0,0]]).map(p=>p.metres),[0,10,20])
  const pair=project([[0,0],[10,0]],[[8,0],[2,0]])
  assert(pair.every(p=>p.metres===5&&p.ambiguous))
})
test('one overnight arrival, no boarding there, exact boundaries and ordered ties',()=>{
  const service=network([sample()]),date='2026-12-17',at=serviceInstant(date,95640)
  assert.equal(service.arrivals('1223',at,at).length,1)
  assert.equal(service.arrivals('1223',at,at)[0].date,date)
  assert.equal(service.departures('1223',at,at).length,0)
  assert.deepEqual(service.trip('4235941',date).filter(c=>c.departure===serviceInstant(date,30540)).map(c=>c.stop),['4081','4082'])
  assert.equal(service.trip('4235941',date,{wheelchair:true})[0].boardable,false)
  assert.deepEqual([0,1,2,3].map(n=>allows(n)),[true,false,false,false])
  assert(allows(2,{booked:true})&&allows(3,{confirmed:true}))
})
test('replacement owns whole dates, including empty dates',()=>{
  const old=sample(),date='2026-12-17'
  const empty={...sample(),meta:{...old.meta,first:date,last:date,revision:'next'},dates:{}}
  const service=network([empty,old])
  assert.equal(service.calendar(date).total,0)
  assert.equal(service.calendar('2026-12-16').revision,old.meta.revision)
})
test('shared pending generation, timeout, retry and late rejection',async()=>{
  const o=owner({serviceInstant})
  let reject
  const a=o.refresh('A',()=>new Promise((_,fail)=>reject=fail))
  assert.equal(o.refresh('A',()=>assert.fail()),a)
  await Promise.resolve()
  o.advance(44999)
  assert.equal(o.stats().reads,1)
  o.advance(1)
  await o.refresh('B',async()=>[sample()])
  reject(Error('late'))
  await a
  assert.deepEqual(o.trace().map(e=>e.state),['failed','ready'])
  o.stop();o.stop()
  assert(!o.current)
})
