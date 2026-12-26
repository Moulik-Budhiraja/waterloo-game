// Check the capacity arithmetic against the detailed survey, without loading the world.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createClock} from '../../../../src/things/game-clock/index.ts'
const {rows,summary}=JSON.parse(readFileSync(process.argv[2],'utf8'))
const boards=rows.filter(x=>!['WMRC','WPAV'].includes(x.building))
assert.equal(boards.length,summary.campus)
const profiles={},slots=[],tallies={}
for(const b of boards){
  const cols=Math.min(18,Math.floor((Math.round(b.width*1000)-100)/236))
  const n=['eng-earth-gallery','psychology-teaching'].includes(b.type)||b.width===1.812&&b.type==='slc-single'?2:
    b.type==='slc-single'?5:3
  assert(cols>0&&236*cols-20<=Math.round(b.width*1000)-120&&cols*n<=54)
  const p=cols+'x'+n
  profiles[p]=(profiles[p]||0)+1
  slots.push(cols*n)
  tallies[b.building]=(tallies[b.building]||0)+cols*n
}
const sum=a=>a.reduce((x,y)=>x+y,0)
const wusa={MC:2,B1:1,PHY:1,E3:2,E2:4,DWE:5,RCH:6,SCH:1,AL:3,ML:2,HH:2,PAS:3}
const clock=createClock(Date.parse('2026-10-06T17:00:00Z'))
const instants=['2026-09-25','2026-10-02','2026-10-09','2026-10-16','2026-10-23','2026-10-30','2026-11-06','2026-11-13'].map(date=>{
  const [instant]=clock.resolve(date,1200)
  const {phase,dayOfWeek,offset}=clock.at(instant)
  return {date,dayOfWeek,phase,offset,utc:new Date(instant).toISOString()}
})
const owner='campus-bulletin-boards-posters',id=owner+'/editions'
const remove=clock.registerSchedule(owner,'editions',{
  mask:[false,false,false,false,false,true,false],weekly:[{id:'install',minute:1200}]})
const friday=date=>clock.resolve(date,1200)[0]
const edge=friday('2026-10-09')
assert.equal(clock.between(id,edge-1,edge).length,1)
assert.equal(clock.between(id,edge,edge+1).length,0)
const hours=(friday('2026-11-13')-friday('2026-10-30'))/3600000
assert.equal(hours,337)
const runs=[['2026-05-08','2026-08-07',2],['2026-09-04','2026-12-04',1],['2027-01-08','2027-04-02',1]]
  .map(([a,b,stride])=>{
    const visits=clock.between(id,friday(a)-1,friday(b)).filter((_,i)=>i%stride===0)
    return {from:a,to:b,count:visits.length,last:visits.at(-1).serviceDate}
  })
remove()
clock.stop()
console.log({boards:boards.length,profiles,tallies,slots:sum(slots),min:Math.min(...slots),max:Math.max(...slots),
  even:sum(slots.map(x=>Math.ceil(x/2))),odd:sum(slots.map(x=>Math.floor(x/2))),
  wusa:sum(Object.values(wusa)),hours,runs,instants})
