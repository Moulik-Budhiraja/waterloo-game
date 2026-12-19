// Run from the synchronized source. Count only the cited slices, not future production rows.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const deps=load().filter(t=>t.deps.includes('events-calendar'))
const town=JSON.parse(readFileSync('public/assets/population.json'))
console.log('people',town.people.length,'households',town.households.length,'consumers',deps.length,
  'event-*',deps.filter(t=>t.id.startsWith('event-')).length)
const days=Array.from({length:365},(_,i)=>new Date(Date.UTC(2026,0,1+i)))
const sat=days.filter(d=>d.getUTCDay()===6)
const julyAugust=days.filter(d=>d.getUTCDay()===4&&[6,7].includes(d.getUTCMonth()))
console.log('Saturdays',sat.length,'last',sat.at(-1).toISOString().slice(0,10),'July/Aug Thursdays',julyAugust.length)
console.log('market sessions',sat.length-1+1,'market hours',(sat.length-1)*7+8)
const hours=[5,11,13,6,5,5,5,5,11,13,6]
console.log('Christkindl days',hours.length,'hours',hours.reduce((a,b)=>a+b),'trading hours',hours.reduce((a,b)=>a+b)-3*5)
console.log('Rangers regular home',7+22+5,'movies',3+3+3,'fall ceremonies',3+2)
for(const d of deps)console.log(d.id,d.want)

// Exercise the upstream clock's interval semantics with the two published July 1 windows.
const {createClock}=await import('../../../../src/things/game-clock/index.ts')
const assert=(await import('node:assert/strict')).default
const clock=createClock(1782498540000)
try{
  assert.equal(clock.now().minuteOfDay,869)
  const date='2026-07-01'
  const remove=clock.registerSchedule('audit','july',{additions:[{date,entries:[
    {id:'hilltop',start:960,end:1320,payload:'Waterloo'},
    {id:'cityhall',start:720,end:1380,payload:'Kitchener'}
  ]}]})
  const counts=[960,1319,1320,1380].map(m=>clock.active('audit/july',clock.boundary(date,m)).length)
  assert.deepEqual(counts,[2,2,1,0])
  const through=clock.boundary(date,1380)
  const request={owner:'audit',id:'1',untilMs:through,reason:'check simultaneous sessions'}
  const preview=clock.preview(request)
  assert.equal(clock.now().instant,1782498540000)
  assert.equal(preview.crossed.length,4)
  const applied=clock.skip({...request,revision:preview.revision})
  assert.equal(applied.status,'complete')
  assert.deepEqual(clock.skip(request),applied)
  console.log('July 1 active',counts.join(','),'transitions',applied.crossed.length)
  remove()
}finally{clock.stop()}
