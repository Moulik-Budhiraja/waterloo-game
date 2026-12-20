import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createClock} from '../src/things/game-clock/index.ts'
import {createTimetable} from '../src/things/uw-course-timetable/index.ts'
import {parseTime,chooseTerm,terms,fromRows} from '../src/things/uw-course-timetable/source.ts'
import {calendar} from '../src/things/uw-course-timetable/calendar.ts'
import {allocate,expand} from '../src/things/uw-course-timetable/allocate.ts'
import {readTerm} from '../tools/things/uw-course-timetable/audit.mjs'
import {parsePage} from '../tools/things/uw-course-timetable/pages.mjs'
import {mc,other,office,lab,phr,day,fixture,section,patterns,samples,failures,errors} from '../tools/things/uw-course-timetable/fixtures.mjs'

function start(data=fixture()){
  const clock=createClock(Date.parse('2026-10-06T13:50:00Z'))
  const run=createTimetable(clock,()=>data.registry)
  run.install(data)
  const at=(m,date=day)=>clock.resolve(date,m)[0]
  return {clock,run,t:run.service,at,all:(date=day,id=mc)=>run.service.bookings(id,at(0,date),at(1439,date))}
}

test('1. half-open UTC intervals, active / free / unknown and isolated reads',()=>{
  const {t,at}=start()
  assert.deepEqual([509,510,589,590,599,600,679,680].map(m=>t.roomAt(mc,at(m)).group??'-'),['-','A','A','-','-','B','B','-'])
  assert.equal(t.roomAt(mc).status,'free')
  assert.equal(t.next(mc,at(590)).group,'B')
  assert.deepEqual(t.bookings(mc,at(590),at(600)),[])
  assert.deepEqual(t.bookings(mc,at(600),at(600)),[])
  assert.equal(t.roomAt(office).status,'free')
  assert.equal(t.roomAt('missing').status,'unknown')
  assert.equal(t.roomAt(mc,at(590,'2027-01-01')).status,'unknown')
  assert.equal(t.next(mc,at(600)),null)
  assert.throws(()=>t.bookings(mc,at(600),at(590)))
  assert.throws(()=>t.next('missing',NaN))
  assert.throws(()=>t.roomAt(mc,Number.MAX_SAFE_INTEGER))
  assert.throws(()=>t.sections('1269')[0].patterns.pop())
  assert.throws(()=>t.roomAt(mc,at(510)).members[0].total++)
  assert.equal(t.meetings('A',at(0),at(600)).length,1)
})
test('2. all starts, substitutions, reading week and nonteaching dates',()=>{
  const {t,at,all}=start(patterns())
  const week=t.bookings(mc,at(0,'2026-10-05'),at(0,'2026-10-10'))
  assert.equal(week.length,39)
  assert.equal(week.reduce((n,b)=>n+b.endMinute-b.startMinute,0),2310)
  for(const b of week){
    assert.equal(t.roomAt(mc,b.start).meeting,b.meeting)
    assert.equal(t.roomAt(mc,b.end-1).meeting,b.meeting)
    assert.equal(t.roomAt(mc,b.end).status,'free')
  }
  for(const d of [...Array.from({length:9},(_,i)=>'10-'+(i+10)),'12-09','12-10','12-24'])assert.deepEqual(all('2026-'+d),[])
  const spring=start(patterns('1265')).all('2026-08-04')
  assert.equal(spring.length,9);assert.equal(spring.at(-1).endMinute,1040)
  const winter=patterns('1271')
  winter.sections=[section('F',510,1,{term:'1271',component:'TUT',patterns:[{id:'1',days:[5],start:510,end:560,room:mc}]})]
  const monday=start(winter).all('2026-04-06')
  assert.equal(monday.length,1);assert.equal(monday[0].weekday,5)
  assert.equal(monday[0].provenance.time.estimated,true)
})
test('3. CS and Pharmacy from the public extract, reject bad updates atomically',()=>{
  const {t,at,run,all}=start(samples())
  for(const [id,date,n,a,b,count] of [[mc,day,'6365',690,770,51],[phr,day,'7195',960,1070,125],
    [lab,day,'7388',510,620,41],[phr,'2026-10-05','7195',780,950,125],[phr,'2026-10-08','7195',750,920,125]]){
    const list=all(date,id)
    assert.equal(list.length,1)
    const [v]=list
    assert.deepEqual([v.members[0].number,v.startMinute,v.endMinute,v.count],[n,a,b,count])
    assert.equal(v.provenance.placement.estimated,true)
  }
  assert.deepEqual(all('2026-10-29',phr),[])
  for(const [k,bad] of Object.entries(failures())){
    assert.throws(()=>run.install(bad),errors[k])
    assert.equal(t.status().revision,'T1')
    assert.equal(t.roomAt(lab,at(600)).count,41)
  }
  run.install(fixture());assert.equal(t.status().fault,undefined)
})
test('incorrect level, unexpected empty, truncation and orphan continuation fail import',()=>{
  const parse=body=>parsePage('Level: Undergraduate , Term: 1269 , Subject: CS , Course Number: <P>'+body,'under','1269','CS')
  const empty='Sorry, but your query had no matches.</HTML>'
  assert.deepEqual(parse(empty).rows,[])
  assert.throws(()=>parse('<form>Sign in</form></HTML>'))
  assert.throws(()=>parse(empty.slice(0,-1)))
  assert.throws(()=>parsePage('Level: Undergraduate , Term: 1269 , Subject: CS , Course Number: <P>'+empty,'grad','1269','CS'))
  assert.throws(()=>parse('<TABLE><TR>'+'<TD></TD>'.repeat(10)+'<TD>08:30-09:50T</TD><TD></TD></TR></TABLE></main>Information last updated: <B>2026/12/20</B></HTML>'),/Orphan/)
})
test('time interpretation, weekend codes and bounded same-season ordinal fallback',()=>{
  assert.deepEqual(parseTime('12:30-03:20TTh',2026),{start:750,end:920,days:[2,4]})
  assert.deepEqual(parseTime('16:00-17:50SU',2026),{start:960,end:1070,days:[0,6]})
  assert.throws(()=>parseTime('09:60-02:20T',2026))
  assert.equal(chooseTerm(2026,'winter'),'1271')
  assert.equal(chooseTerm(2027,'spring'),'1275')
  const data=fixture();data.year=2028
  data.sections[0].patterns[0].first='2026-09-15'
  data.sections[0].patterns[0].last='2026-09-15'
  const {t,at}=start(data)
  const results=t.meetings('A',at(0,'2028-09-01'),at(0,'2028-12-31'))
  assert.equal(results.length,1)
  assert.equal(results[0].date,'2028-09-12')
  assert.equal(results[0].provenance.time.estimated,true)
})

test('a dated removal, replacement and authorized reopening retain their source',()=>{
  const data=fixture(),base={date:day,section:'A',pattern:'a',authority:'school',source:'dated clarification',issued:'2026-10-01'}
  data.changes=[{...base,replace:null},{...base,authority:'correction',replace:{start:530,end:590}},
    {...base,section:'B',replace:null},{...base,date:'2026-10-12',replace:{start:550,end:600}}]
  const {all,run}=start(data)
  assert.equal(all().length,1)
  assert.equal(all()[0].startMinute,530)
  assert.equal(all()[0].provenance.time.source,base.source)
  assert.deepEqual(all('2026-10-12'),[])
  data.changes.at(-1).reopen=true
  run.install(data)
  assert.equal(all('2026-10-12').length,1)
  data.changes.push({...base,authority:'correction',replace:null})
  assert.throws(()=>run.install(data),/Contradictory/)
})
test('joint aliases, shared totals, zero and missing evidence stay distinct',()=>{
  const data=fixture()
  const [a,b]=data.sections
  b.patterns=structuredClone(a.patterns);b.component=a.component
  assert.throws(()=>start(data),/overlap/)
  a.heldWith=['TEST B TUT 001']
  const {all,run}=start(data)
  assert.deepEqual(all()[0].sections,['A','B'])
  assert.equal(all()[0].count,91)
  a.sharedTotal=b.sharedTotal='shared';b.total=a.total
  run.install(data);assert.equal(all()[0].count,40)
  data.sections=[a];a.total=0
  run.install(data);assert.equal(all()[0].count,0)
  a.total=null
  run.install(data);assert.equal(all()[0].count,100)
  assert.equal(all()[0].members[0].estimated,true)
  a.cap=null
  assert.throws(()=>run.install(data))
  a.total=-1;assert.throws(()=>run.install(data))
  a.total=1.5;assert.throws(()=>run.install(data))
})
test('authorization, backtracking before splitting, and input order independence',()=>{
  const input=fixture()
  input.venues=input.venues.slice(0,2)
  const pattern=(first,last)=>({days:[2],first,last,id:'x',start:510,end:590})
  const end='2026-10-13',next='2026-10-20'
  input.sections=[section('A',510,40,{patterns:[pattern(day,day)]}),
    section('B',510,40,{patterns:[pattern(next,next)]}),section('C',510,40,{patterns:[pattern(day,next)]})]
  // B prefers the other room so the search must backtrack to keep C intact.
  input.venues[1].parent='second';input.sections[1].preferredBuilding='second'
  const {all,run}=start(input)
  assert.equal(all(day,mc)[0].group,'A')
  assert.equal(all(next,mc)[0].group,'B')
  assert.equal(all(day,other)[0].group,'C')
  assert.equal(all(next,other)[0].group,'C')
  input.sections.reverse();input.venues.reverse()
  run.install(input)
  assert.equal(all(next,mc)[0].group,'B')
  input.sections[1].patterns[0].room=other;input.sections[2].patterns[0].room=mc
  run.install(input)
  assert.equal(all(next,mc)[0].group,'C')
  assert.equal(all(day,other)[0].group,'C')
  assert.deepEqual(all(end),[])
  input.venues[1].admission='unknown'
  assert.throws(()=>run.install(input))
})
test('interrupted clock skip, resume, stale refresh, disposal and registry invalidation',async()=>{
  const {run,t,clock,at}=start()
  clock.registerSchedule('other','call',{once:[{id:'stop',instant:at(600),kind:'interrupt',reason:'phone'}]})
  const request={owner:'test',id:'1',reason:'wait',untilMs:at(690)}
  assert.equal(clock.preview(request).status,'interrupted')
  assert.equal(t.roomAt(mc).status,'free')
  assert.equal(clock.skip(request).status,'interrupted')
  assert.equal(t.roomAt(mc).group,'B')
  assert.equal(clock.skip({...request,id:'2'}).status,'complete')
  assert.equal(t.roomAt(mc).status,'free')
  const gate=Promise.withResolvers(),ctrl=new AbortController()
  const pending=run.refresh(()=>gate.promise,ctrl.signal)
  run.install({...fixture(),revision:'new'})
  gate.resolve(fixture());assert.equal(await pending,false)
  assert.equal(t.status().revision,'new')
  ctrl.abort()
  await assert.rejects(run.refresh(async()=>fixture(),ctrl.signal))
  assert.equal(t.status().revision,'new')
  run.stop();run.stop()
  assert.equal(t.roomAt(mc).status,'unknown')
  let revision='T'
  const copy=createTimetable(clock,()=>revision)
  copy.install(fixture());revision='split'
  assert.equal(copy.service.roomAt(mc,at(600)).status,'unknown')
  clock.stop()
})
test('four frozen imports reproduce the census and exclude unsourced room assignments',()=>{
  const census=JSON.parse(readFileSync('tools/world/findings/spec-uw-course-timetable/fall-2026.json'))
  const clock=createClock(Date.UTC(2026,9,6))
  for(const term of Object.keys(terms)){
    const {sections,rows,pages}=readTerm(term)
    assert.equal(pages.length,334)
    if(term==='1269'){
      assert.equal(sections.length,census.all.timed)
      const timed=new Set(sections.map(s=>s.number))
      const headers=rows.filter(r=>timed.has(r[3]))
      const closed=headers.filter(r=>r[17]==='section').length
      assert.equal(closed,12)
      assert.equal(headers.flatMap(r=>r[13]).filter(([time])=>time).length+closed,census.all.timeCells)
      assert.equal(sections.flatMap(s=>s.patterns).length,census.all.ranges)
      assert.equal(sections.filter(s=>s.total===0).length,census.all.zero)
    }
    if(term==='1275')assert.equal(sections.length,0)
    assert.deepEqual(fromRows(term,[],pages),[])
    const groups=expand(sections,calendar(clock,term,terms[term].year))
    if(groups.length)assert.throws(()=>allocate(groups,[]),/Unresolved/)
  }
  clock.stop()
})

test('explicit mixed components share only the overlapping dates, with separate contributions',()=>{
  const data=fixture()
  const [a,b]=data.sections
  b.patterns=structuredClone(a.patterns)
  b.patterns[0].last='2026-10-20'
  a.heldWith=['TEST B LEC 001']
  const {all}=start(data)
  assert.deepEqual(all()[0].members.map(m=>[m.component,m.contribution]),[['TUT',40],['LEC',51]])
  assert.equal(all()[0].count,91)
  assert.equal(all('2026-10-20')[0].count,51)
})

test('exact sourced labels preserve zero and suffix, and never choose between ties',()=>{
  const data=fixture()
  const room=data.venues[0]
  room.code='MC';room.number='0050A'
  data.sections.length=1
  const p=data.sections[0].patterns[0]
  delete p.room
  p.roomLabel='MC 0050A'
  const {run,all}=start(data)
  assert.equal(all()[0].number,'0050A')
  assert.equal(all()[0].provenance.placement.estimated,false)
  p.roomLabel='MC 50A'
  assert.throws(()=>run.install(data),/Unresolved/)
  p.roomLabel='MC 0050A'
  data.venues.push({...room,floor:4,id:'ambiguous'})
  assert.throws(()=>run.install(data),/Unresolved/)
  assert.equal(all()[0].roomIds[0],mc)
})

test('unconfirmed 08:00 readings retain the printed cell and estimated evening interpretation',()=>{
  const data=fixture()
  data.sections=[section('late',1200,1,{patterns:[{id:'1',room:mc,...parseTime('08:00-08:50T',2026)}]})]
  const {all,t}=start(data)
  const [b]=all()
  assert.equal(t.sections('1269')[0].patterns[0].clarification,'08:00-08:50T')
  assert.deepEqual([b.startMinute,b.endMinute,b.provenance.time.estimated],[1200,1250,true])
})
