// Run from source with Node 24. Optional argument is pdftotext -layout output
// for the OHL's 16 June 2026 release linked in the spec.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {varsity} from '../../../../src/things/events-calendar/varsity.ts'
import {home} from '../../../../src/things/events-calendar/rangers.ts'
import {programmes} from '../../../../src/things/events-calendar/programmes.ts'
import {convert,createCalendar,placeOf} from '../../../../src/things/sports-rules/fixtures.ts'
import {createRules} from '../../../../src/things/sports-rules/index.ts'

const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const a=convert(varsity,2026),matches=a.matches
const teams=Object.groupBy(matches,f=>f.home)
console.log('calendar',a.rows,a.schools,'matches',matches.length,'waiting',a.waiting.length,'rejected',a.rejected.map(r=>r.id),'merged',a.merged)
console.log('years',counts(varsity,r=>r[3].slice(0,4)),'sites',counts(matches,f=>placeOf(f.venue,f.rules).world),'counts',matches.filter(f=>f.counts).length)
console.log('sports',counts(matches,f=>f.sport),'home squads',Object.fromEntries(Object.entries(teams).map(([k,v])=>[k,new Set(v.map(f=>f.sport)).size])))
console.log('Rangers',home.length,counts(home,r=>new Date(r[0]).getUTCDay()))
const session=programmes(2026).find(s=>s.series==='kitchener-rangers-fans'&&s.date==='2026-09-27')
console.log('September 27',session.id,new Date(session.open).toISOString())
const skill=()=>50,calendar=createCalendar({skill}),league='oua/football/2026'
console.log('football',calendar.games(league).length,'estimates',calendar.others(league).length,'teams',calendar.teams(league).length)
const derby=matches.find(f=>f.row==='warriors-9409')
console.log('derby',derby,placeOf(derby.venue,derby.rules))
let reference
for(const path of ['step','skip','restore']){
  let now=derby.start-1000
  const make=saved=>createRules({now:()=>now,skill,saved,calendar:createCalendar({skill,rows:varsity.filter(r=>r[2]==='9409')})})
  let engine=make()
  engine.update(.05)
  for(const t of path==='skip'?[14400000]:[0,60000,14400000]){
    now=derby.start+t
    engine.update(.05)
    const s=engine.service.match(derby.id)?.snapshot()
    console.log(path,t,s?.phase,s?.score,'finals',engine.service.finals().map(f=>[f.id,f.score,f.at-derby.start]))
    if(t===60000&&path==='restore'){
      const saved=structuredClone(engine.save())
      engine.stop()
      engine=make(saved)
      engine.update(.05)
    }
  }
  const finals=engine.service.finals()
  assert.equal(finals.length,1)
  reference??=finals
  assert.deepEqual(finals,reference)
  engine.stop()
}
if(process.argv[2]){
  const text=readFileSync(process.argv[2],'utf8')
  const ids=new Set([...text.matchAll(/\b(\d+)\.\s+/g)].map(m=>Number(m[1])))
  console.log('OHL IDs',ids.size,Math.min(...ids),Math.max(...ids))
  console.log('Kitchener',text.match(/Kitchener/g).length,'home',counts([...text.matchAll(/at\s+Kitchener\s+(\d+:\d+)/g)],m=>m[1]),'road',text.match(/Kitchener\s+at/g).length)
}
