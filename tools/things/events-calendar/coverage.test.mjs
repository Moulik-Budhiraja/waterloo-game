import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {edition} from '../../../src/things/events-calendar/catalogue.ts'
import {accepts,createCalendar} from '../../../src/things/events-calendar/index.ts'
import {waterlooSun} from '../../../src/weather.ts'

test('published season, civic recurrence, forecasts and game clock limits',()=>{
  for(const y of [2000,2026,2027,2028,9999]){
    const rows=edition(y)
    assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
    assert(rows.every(r=>r.date.startsWith(String(y))&&r.open<r.close&&r.release>=r.close))
    const markets=rows.filter(r=>r.series==='event-christkindl-market')
    assert.equal(markets.reduce((n,r)=>n+r.visits,0),100000)
    assert.equal(new Set(markets.map(r=>r.parent)).size,1)
    for(const r of rows.filter(r=>r.category==='screening'))assert.equal(r.cues[0].minute,Math.max(r.start,Math.floor(waterlooSun(r.open).sunset)+1))
  }
  const home=[...edition(2026),...edition(2027)].filter(r=>r.site==='aud'&&r.status==='confirmed')
  assert.equal(home.length,34)
  assert(home.every(r=>r.seats===7234&&r.capacity===7777&&r.cost===null))
  assert.equal(home[0].date,'2026-09-18')
  assert.equal(edition(2027).find(r=>r.series==='event-winterloo').date,'2027-01-23')
})
test('rain during Open Streets cancels once and cannot reopen on clearing',()=>{
  const row=edition(2026).find(r=>r.site==='willis'),clock=createClock(row.open)
  let rain=false
  const service=createCalendar(clock,undefined,undefined,12345,{rain:()=>rain})
  assert(service.operations(row.id).admitting)
  rain=true
  service.weather();service.weather()
  rain=false
  service.weather()
  assert.equal(service.operations(row.id).cancellation,'rain')
  assert(!service.operations(row.id).admitting)
  assert.equal(service.save().ledger.reports.length,1)
  assert(accepts(service.save()))
  service.stop();clock.stop()
})
test('midnight countdown persists once, rejects forged and duplicate cue receipts',()=>{
  const r=edition(2026).find(r=>r.site==='city-hall'&&r.series==='event-new-years-eve')
  const clock=createClock(r.close-120000),service=createCalendar(clock)
  assert.equal(clock.skip({id:'1',owner:'test',reason:'overnight',untilMs:r.release}).status,'complete')
  const save=service.save()
  assert(accepts(save))
  assert.deepEqual(save.history.filter(e=>e.id===r.id).map(e=>e.cue??e.after),['final-countdown','clearing','released'])
  assert.equal(save.history.filter(e=>e.id.startsWith('event-wonders-of-winter.')&&e.after==='released').length,1)
  const duplicate=structuredClone(save)
  duplicate.history.splice(1,0,{...duplicate.history[0]})
  duplicate.history.forEach((e,i)=>e.sequence=i+1)
  assert(!accepts(duplicate))
  save.history[0].cue='other'
  assert(!accepts(save))
  service.stop();clock.stop()
})
test('consumer filters preserve overlapping festivals, separate games and restrict jobs',()=>{
  const clock=createClock(Date.parse('2026-07-17T20:00Z')),service=createCalendar(clock)
  const t=clock.now().instant
  const rows=service.list(t,t+1,{consumer:'stage-and-event-rigs'})
  assert.deepEqual(rows.map(r=>r.name),['Ribfest','Uptown Waterloo Jazz Festival'])
  assert.deepEqual(service.list(t,t+1,{consumer:'job-election-worker'}),[])
  assert.deepEqual(service.list(t,t+1,{consumer:'unrecognised'}),[])
  assert.equal(service.list(t,t+1,{consumer:'event-uptown-jazz-festival'}).length,1)
  service.stop();clock.stop()
})
test('dated parking bans leave through traffic open and expire independently of patrols',()=>{
  const clock=createClock(1782498540000),service=createCalendar(clock)
  for(const d of [12,13,14,15,16,17,18,19])for(const m of [0,1,1439]){
    const r=service.restrictions('university-district',clock.boundary('2026-03-'+d,m))
    assert.equal(r.patrol,d>=13&&d<=18)
    assert.equal(r.parking,!m||![14,17].includes(d))
    assert(r.through)
  }
  service.stop();clock.stop()
})
test('Weber and Frederick have independent access windows',()=>{
  const at=m=>Date.parse('2026-10-12T04:00Z')+m*60000
  const clock=createClock(at(400)),service=createCalendar(clock)
  for(const m of [419,420,559,560,659,660,810]){
    assert.equal(clock.skip({owner:'test',id:String(m),untilMs:at(m),reason:'permit'}).status,'complete')
    assert.equal(service.restrictions('frederick-duke-edna').through,m<420||m>=660)
    assert.equal(service.restrictions('weber-scott-noecker').through,m<560||m>=810)
  }
  service.stop();clock.stop()
})
test('each varsity fixture has one canonical game including Homecoming, private signals have no capacity',()=>{
  const rows=edition(2026),games=rows.filter(r=>r.fixtureId)
  assert.equal(games.length,new Set(games.map(g=>g.fixtureId)).size)
  assert.deepEqual(games.filter(r=>r.series==='event-homecoming').map(r=>r.fixtureId),['warriors-9407','laurier-10589'])
  assert(games.length>200)
  assert.equal(rows.filter(r=>r.site==='roos-island').length,14)
  assert.equal(rows.filter(r=>r.series==='event-kitchener-blues-festival'&&r.cost===0).length,3)
  assert(rows.every(r=>r.site!=='market'||r.date<'2026-07-12'||!r.parcel))
  const clock=createClock(1782498540000),service=createCalendar(clock)
  assert(service.signals(2026).every(r=>!r.places))
  assert(service.signals(2026).some(r=>r.owner==='event-exam-season'&&r.date.startsWith('2026-12')))
  service.stop();clock.stop()
})
