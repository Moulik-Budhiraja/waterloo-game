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
    const counts=compare(clock,term,rows,sections,groups)
    assert.equal(counts.timed,sections.length)
    const estimates=papers(sections,{layouts:[]})
    assert.deepEqual([estimates.length,estimates.reduce((n,p)=>n+p.count,0)],
      {1265:[550,38966],1269:[1277,107640],1271:[1265,87187],1275:[0,0]}[term])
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

import {probe} from '../src/things/uw-course-timetable/qa.ts'
import {cases,options} from '../tools/things/uw-course-timetable/cases.mjs'
import {simulation} from '../src/things/uw-course-timetable/probe.ts'
import {accepts} from '../src/things/uw-course-timetable/index.ts'
import {createResidents} from '../src/things/resident-model/index.ts'
import {provider} from '../src/things/uw-course-timetable/commitments.ts'

const at=m=>Date.parse('2026-10-06T04:00Z')+m*60000
for(const n of [4,5,6])test(n+'. '+['boundary groups and consumers','room changes and residents','transaction failure and recovery'][n-4],async()=>{
  const host=createClock(at(590)),live=createTimetable(host,()=>undefined)
  const qa=probe(live.service,host,{status:'unavailable'},new AbortController().signal)
  try{
    await cases({...options(n),qa})
    assert.equal(host.now().instant,at(590))
    assert.equal(live.service.flow(mc).status,'unknown')
    assert.equal(live.service.itinerary('p0161',at(590),at(700)).status,'unknown')
    assert.equal(live.service.apply('T1','m',[]).status,'conflict')
  }finally{qa.stop();live.stop();host.stop()}
})

test('confirmations preserve the forecast, respect capacity and never mutate a rejected batch',()=>{
  const {t,run,clock}=start()
  const original=t.next(mc,at(590)),meeting=original.meeting
  const row={section:'B',total:101,providerRevision:'registrar-42'}
  const move={kind:'move',room:other,meeting,reason:'Rescheduled'}
  assert.equal(t.proposeTotals('T1',[row]).status,'conflict')
  assert.equal(t.apply('T1','r',[move,{kind:'total',...row}]).status,'conflict')
  assert.deepEqual(t.next(mc,at(590)),original)
  assert.equal(t.next(other,at(590)),null)
  assert.equal(t.apply('T1','r',[{kind:'total',...row,total:-1}]).status,'invalid')
  row.total=0
  assert.equal(t.proposeTotals('T1',[row]).status,'accepted')
  assert.equal(run.save().batches.length,0)
  assert.equal(t.apply('T1','r',[{kind:'total',...row}]).status,'accepted')
  assert.equal(t.flow(mc).incoming,0)
  assert.equal(t.roomAt(mc,at(600)).forecast,51)
  assert.equal(t.roomAt(mc,at(600)).count,0)
  assert.equal(t.roomAt(mc,at(600)).members[0].confirmed,0)
  assert.equal(t.roomAt(mc,at(600)).members[0].confirmation,'registrar-42')
  assert.equal(t.roomAt(mc,at(600)).status,'booked')
  assert.equal(t.flow(mc,at(680)).departing,0)
  assert.ok(accepts(run.save()))
  run.stop();clock.stop()
})

test('provider-owned assignments deduplicate aliases, keep effective dates and flag excess travellers',()=>{
  const clock=createClock(at(590)),town=JSON.parse(readFileSync('public/assets/population.json'))
  const residents=createResidents(Math.floor(at(590)/60000),town)
  const run=createTimetable(clock,()=>'T',undefined,{residents})
  run.install(options(4).joint)
  const {service:t}=run
  let serial=0
  const fact=(id,section,from=at(400))=>({kind:'fact',id,provider,key:'section/'+section,version:1,
    value:{section,role:'student',from,until:at(700)}})
  const send=changes=>{
    const expected=Object.fromEntries(changes.map(({id})=>[id,residents.get(id).revision]))
    assert.equal(residents.commit(provider,++serial,expected,changes).status,'committed')
  }
  const read=()=>{
    const f=t.flow('campus',at(590))
    return [f.assigned.incoming,f.remaining.incoming,f.mismatch]
  }
  assert.deepEqual(read(),[0,51,false])
  send(town.people.slice(0,50).map(p=>fact(p.id,'B')))
  const id=town.people[0].id
  send([fact(id,'C'),fact(town.people[50].id,'C',at(601))])
  assert.equal(t.itinerary(id,at(590),at(680)).length,1)
  assert.deepEqual(read(),[50,1,false])
  send([fact(town.people[50].id,'C')]);assert.deepEqual(read(),[51,0,false])
  send([fact(town.people[51].id,'C')]);assert.deepEqual(read(),[52,0,true])
  assert.equal(t.flow('Kitchener').incoming,0)
  assert.equal(t.flow('missing').status,'unknown')
  assert.throws(()=>t.flow('campus',1.5))
  assert.throws(()=>t.itinerary(id,at(680),at(590)))
  assert.throws(()=>t.flow(mc).demand.pop())
  const saved=run.save()
  assert.ok(accepts(saved))
  assert.equal(saved.assignments.length,52)
  run.stop();residents.stop();clock.stop()
})

test('a simultaneous exchange preserves both itineraries, exclusive locks and history',()=>{
  const input=fixture(),c=section('C',600,25)
  c.patterns[0].room=other
  input.sections.push(c)
  const {t,clock,run}=start(input)
  const x=t.next(mc),y=t.next(other)
  const moves=[x,y].map((b,i)=>({kind:'move',meeting:b.meeting,room:i?mc:other,reason:'Swap'}))
  assert.equal(t.apply('T1','swap',[moves[0]]).status,'conflict')
  assert.equal(t.apply('T1','swap',moves).status,'accepted')
  assert.equal(t.roomAt(mc,at(601)).meeting,y.meeting)
  assert.equal(t.roomAt(other,at(601)).meeting,x.meeting)
  assert.equal(t.flow('MC',at(590)).incoming,76)
  assert.equal(t.flow('MC',at(590)).departing,40)
  assert.equal(t.flow('campus',at(600)).inside,76)
  run.stop();clock.stop()
})

test('clock interruption before first boundary, failed commit and listener removal preserve due work',()=>{
  const {clock,t,run}=start()
  const seen=[]
  t.subscribe({},g=>seen.push(g.instant))
  clock.registerSchedule('early','test',{once:[{id:'stop',kind:'interrupt',instant:at(591)}]})
  const request={owner:'test',id:'early',reason:'wait',untilMs:at(690)}
  assert.equal(clock.skip(request).status,'interrupted')
  assert.deepEqual(seen,[])
  const off=clock.participate('z-fault',{snapshot:()=>0,nextBoundary:()=>null,advance(){},reduce(){},validate(){},
    commit(){throw Error('rollback')},restore(){}})
  request.id='retry'
  assert.equal(clock.skip(request).status,'failed')
  assert.deepEqual(seen,[])
  assert.equal(clock.now().instant,at(591))
  off()
  assert.equal(clock.skip(request).status,'complete')
  assert.deepEqual(seen,[at(600),at(680),at(690)])
  assert.equal(t.apply(t.status().revision,'late',[{kind:'cancel',meeting:t.roomAt(mc,at(600)).meeting,reason:'late'}]).status,'conflict')
  run.stop();clock.stop()
})

test('mid-session move, one participation across two segments, no second admission',()=>{
  const q=simulation(fixture(),at(589),options(5).town)
  try{
    const t=q.service
    const who='p0161',assignment={section:'B',role:'student',ordinal:0,from:at(550),until:null}
    q.assignments(who,[assignment,{...assignment,section:'A',from:at(500)}])
    const plan=()=>t.itinerary(who,at(500),at(700))
    assert.equal(plan()[1].travel,'stay')
    q.advanceMs(21*60000)
    const {meeting}=t.roomAt(mc)
    const move=q.apply('T1','a',[{kind:'move',room:other,meeting,reason:'Forced'}])
    assert.equal(move.status,'accepted')
    assert.equal(plan().length,2)
    assert.deepEqual(plan()[1].segments.map(b=>[b.startMinute,b.endMinute]),[[600,610],[610,680]])
    assert.equal(plan()[1].travel,'route')
    assert.equal(t.flow(mc,at(610)-1).inside,51)
    assert.equal(t.flow(mc).departing,0)
    assert.equal(t.flow(other).assigned.inside,1)
    assert.equal(t.roomAt(other).meeting,meeting)
    assert.equal(t.roomAt(mc).status,'free')
    q.advanceMs(80*60000)
    const effects=q.inspect().events.flatMap(e=>e.records).filter(e=>e.booking.meeting===meeting)
    assert.deepEqual(effects.map(e=>e.kind),['changed','approach','begin','changed','dismiss','clear'])
    assert.equal(effects.filter(e=>e.reroute).length,1)
    const restored=q.restore()
    assert.equal(restored.roomAt(mc,at(605)).meeting,meeting)
    assert.equal(restored.roomAt(other,at(615)).meeting,meeting)
  }finally{q.dispose()}
})

test('moved time, route authorization and historical approach, guarded source refresh',()=>{
  const {t,clock,run}=start()
  clock.step(300)
  const p=t.next(mc)
  const edit={kind:'replace',meeting:p.meeting,room:other,start:at(700),end:at(800),reason:'Correction'}
  assert.equal(t.apply('T1','a',[{...edit,room:lab}]).status,'conflict')
  assert.equal(t.apply('T1','a',[{...edit,room:office}]).status,'conflict')
  assert.equal(t.apply('T1','a',[edit]).status,'accepted')
  assert.equal(t.flow(mc,at(595)-1).incoming,51)
  assert.equal(t.flow(mc,at(595)).incoming,0)
  assert.equal(t.flow(other,at(690)).incoming,51)
  assert.equal(t.roomAt(other,at(700)).meeting,p.meeting)
  assert.equal(t.roomAt(other,at(800)).status,'free')
  const saved=run.save()
  assert.ok(accepts(saved))
  const changed=fixture()
  changed.revision='corrected'
  changed.sections[0].patterns[0].room=other
  run.install(changed)
  assert.equal(t.roomAt(mc,at(530)).group,'A')
  assert.equal(t.roomAt(other,at(700)).group,'B')
  assert.equal(t.status().revision,'corrected~1')
  const restartedClock=createClock(at(595))
  const copy=createTimetable(restartedClock,()=>'T',undefined,{saved:run.save()})
  copy.install(changed)
  assert.equal(copy.service.roomAt(mc,at(530)).group,'A')
  assert.equal(copy.service.roomAt(other,at(700)).group,'B')
  copy.stop();restartedClock.stop()
  changed.sections.pop()
  assert.throws(()=>run.install(changed),/Unmapped/)
  assert.equal(t.roomAt(other,at(700)).group,'B')
  for(const mutate of [s=>s.batches.push(...s.batches),s=>s.batches[0].previous[0].count=-1,
    s=>s.batches[0].edits[0].start=at(800),s=>s.batches[0].extra=true,
    s=>s.assignments.push({id:'id',revision:0,keys:['','']}),s=>s.receipts.push({owner:'',id:'call',reached:at(0)})]){
    const bad=structuredClone(saved);mutate(bad)
    assert.equal(accepts(bad),false)
  }
  run.stop();clock.stop()
})

test('term change invalidates teaching locks but carries the last ten minutes of a dated departure',()=>{
  const data=fixture(),date='2026-12-31'
  data.changes=[{section:'B',pattern:'a',date,authority:'correction',issued:day,source:'Extra class',
    replace:{start:1390,end:1439,room:mc}}]
  const winter=patterns('1271')
  winter.year=2027;winter.revision='winter'
  const clock=createClock(Date.parse('2027-01-01T04:58Z'))
  const run=createTimetable(clock,()=>'T',undefined,{nextTerm:()=>winter})
  try{
    run.install(data)
    const events=[],t=run.service
    t.subscribe({place:mc},e=>events.push(...e.records.map(r=>r.kind)))
    const ask={owner:'test',id:'1',reason:'next term',durationMs:120000}
    assert.equal(clock.preview(ask).status,'complete')
    assert.equal(t.status().term,'1269')
    assert.equal(clock.skip(ask).status,'complete')
    assert.equal(t.status().term,'1271')
    assert.equal(t.flow(mc).departing,51)
    assert.equal(t.roomAt(mc).status,'free')
    assert.equal(t.sections('1269').status,'unknown')
    clock.step(540)
    assert.equal(t.flow(mc).departing,0)
    assert.deepEqual(events,['dismiss','clear'])
    assert.equal(run.save().receipts.length,1)
  }finally{run.stop();clock.stop()}
})

test('withdrawal reaches the former assignee without notifying a different student or creating attendance',()=>{
  const q=simulation(fixture(),at(590),options(5).town)
  try{
    const t=q.service,seen=[],id='p0161'
    t.subscribe({resident:id},e=>seen.push(e.flow.remaining.incoming))
    t.subscribe({resident:'unrelated'},()=>seen.push(-1))
    const assignment={section:'B',role:'student',from:at(500),until:null}
    q.assignments(id,[assignment])
    q.assignments(id,[assignment])
    q.assignments(id,[])
    assert.deepEqual(seen,[50,51])
    assert.deepEqual(t.itinerary(id,at(500),at(700)),[])
    assert.deepEqual(q.inspect().saved.assignments,[])
    assert.equal(t.roomAt(mc,at(610)).group,'B')
    assert.equal(q.inspect(id).facts.length,1)
  }finally{q.dispose()}
})

test('aborting pending loads cancels their signal and guards the replacement',async()=>{
  const {run,clock}=start()
  let signal
  const delayed=Promise.withResolvers()
  const old=run.refresh(abort=>{signal=abort;return delayed.promise},new AbortController().signal)
  run.install({...fixture(),revision:'new'})
  assert.equal(signal.aborted,true)
  delayed.resolve(fixture())
  assert.equal(await old,false)
  assert.equal(run.service.status().revision,'new')
  run.stop()
  assert.equal(run.service.apply('new','after',[]).status,'disposed')
  clock.stop()
})

import {finalOptions,finalCases} from '../tools/things/uw-course-timetable/finals.mjs'
import {examFixture,december,main,small,gym,upstairs,dated} from '../tools/things/uw-course-timetable/fixtures.mjs'
import {examPlaces} from '../src/things/uw-course-timetable/layouts.ts'
import {papers} from '../src/things/uw-course-timetable/papers.ts'
import {compare} from '../tools/things/uw-course-timetable/reconcile.mjs'

for(const n of [7,8])test(n+'. '+(n===7?'split and shared finals, PAC locks, Pharmacy spillover':'exam windows, emergency and joint papers'),()=>{
  const host=createClock(at(590)),live=createTimetable(host,()=>undefined)
  const qa=probe(live.service,host,{status:'unavailable'},new AbortController().signal)
  try{
    finalCases({...finalOptions(n),qa})
    assert.equal(host.now().instant,at(590))
    assert.equal(live.service.exam('F0',0).status,'unknown')
  }finally{qa.stop();live.stop();host.stop()}
})

import {registryCases} from '../tools/things/uw-course-timetable/finals.mjs'
test('9. no automatic transfer on split, renumber, fallback exam period and Jan 1',()=>{
  const host=createClock(at(590)),live=createTimetable(host,()=>undefined)
  const qa=probe(live.service,host,{status:'unavailable'},new AbortController().signal)
  try{
    const next=examFixture([10],['MC'],'2027-04-15')
    next.year=2027
    registryCases({data:examFixture([10],['MC']),next,mc,qa})
  }finally{qa.stop();live.stop();host.stop()}
})

test('exam layouts exclude tablet arms, cap physical desks and keep unverified capacity distinct',()=>{
  const room=fixture().venues[0]
  assert.deepEqual(examPlaces(room,{rows:[0,1,2,3]}),{capacity:4,verified:false})
  assert.equal(examPlaces({...room,limit:1},{fixed:true}).capacity,0)
  assert.equal(examPlaces(room,{fixed:true}).capacity,50)
  assert.equal(examPlaces(room,{}).capacity,0)
  assert.throws(()=>examPlaces(room,{rows:[101]}))
  assert.throws(()=>examPlaces(room,{rows:[1.5]}))
  const data=examFixture([20],['MC'])
  data.venues[0].exam.physical=19
  assert.throws(()=>start(data),/Insufficient/)
  data.venues[0].exam.physical=null
  assert.equal(start(data).t.exam('F0',0).verified,false)
  data.venues[0].teaching=undefined
  assert.throws(()=>start(data),/authorization/)
  const bad=examFixture()
  bad.venues.find(v=>v.id===gym).exam.members=[main,main]
  assert.throws(()=>start(bad),/PAC binding/)
})

test('estimates use lecture groups, skip nonwriters and preserve explicit standalone exams and exemptions',()=>{
  const a=section('a',510,20),b={...section('b',600,31),catalogue:'a',section:'002'}
  const lab=section('lab',510,51,{component:'LAB'}),tut=section('tut',510,19,{component:'TUT'})
  const none=section('none',510,0),cancel=section('cancel',510,25)
  const spec={layouts:[],notices:[{...dated,id:'cancel',sections:['cancel'],status:'cancelled'},
    {...dated,id:'practical',sections:['tut']}]}
  const list=papers([a,b,lab,tut,none,cancel],spec)
  assert.deepEqual(list.map(p=>[p.id,p.count]),[['1269/TEST/a',51],['practical',19]])
  assert.deepEqual(papers([tut,lab,cancel,b,a,none],spec),list)
  assert.throws(()=>papers([a],{notices:[{...dated,id:'twice',sections:['a','a']}]}),/repeated/)
  assert.throws(()=>papers([a],{notices:[{...dated,id:'dup',sections:['a'],writers:['x','x']}]}),/Duplicate/)
})

test('fixed papers protect their duration, writer and cohort constraints, and room locks',()=>{
  const input=examFixture([15,15],['MC','other'])
  const [x,y]=input.finals.notices
  x.when.end=600
  x.venues=[mc];y.venues=[other]
  const a=start(input)
  assert.equal(a.t.exam('F0',1).booking.endMinute,600)
  assert.equal(a.t.exam('F1',1).venue,other)
  x.cohorts=['rx'];y.cohorts=['rx']
  assert.throws(()=>a.run.install(input),/clash/)
  assert.equal(a.t.exam('F0',1).booking.endMinute,600)
  delete x.cohorts;delete y.cohorts
  x.writers=['same'];y.writers=['same']
  assert.throws(()=>a.run.install(input),/clash/)
  delete y.when
  a.run.install(input)
  assert.equal(a.t.exam('F1',0).booking.startMinute,750)
  assert.equal(a.t.exam('F1',0).booking.provenance.time.estimated,true)
})

test('closing either member releases the shared gym once and leaves the overflow distinct',()=>{
  const {t,run,clock,at}=start(examFixture())
  const rev=t.status().revision
  assert.equal(t.apply(rev,'close',[{kind:'close',room:small,date:december,reason:'Storm'}]).status,'accepted')
  for(const id of [gym,main,small])assert.equal(t.roomAt(id,at(540,december)).status,'free')
  assert.equal(t.flow('campus',at(540,december)).inside,43)
  assert.equal(t.exam('F0',0),null)
  assert.equal(t.exam('F0',857).venue,mc)
  assert(accepts(run.save()))
  run.stop();clock.stop()
})

test('enrolment totals cannot overflow a shared layout, and shrinkage preserves ordinal ranges',()=>{
  const {t,run,clock}=start(examFixture())
  const rev=t.status().revision
  const total=n=>({section:'F0',total:n,providerRevision:'enrol/1'})
  assert.equal(t.proposeTotals(rev,[total(908)]).status,'conflict')
  assert.equal(t.proposeTotals(rev,[total(907)]).status,'accepted')
  assert.equal(t.exam('F0',900),null)
  assert.equal(t.apply(rev,'grow',[{kind:'total',...total(907)}]).status,'accepted')
  assert.equal(t.exam('F0',906).index,49)
  assert.equal(t.apply(t.status().revision,'shrink',[{kind:'total',...total(785)}]).status,'accepted')
  assert.equal(t.exam('F0',785),null)
  assert.equal(t.exam('F0',784).booking.forecast,857)
  const saved=run.save()
  assert(accepts(saved))
  run.stop()
  const restart=createTimetable(clock,()=>'T','missing',{saved})
  restart.install(examFixture())
  assert.equal(restart.service.exam('F0',784).booking.count,785)
  restart.stop();clock.stop()
})

test('confirmed writers displace estimates, fixed clashes survive restore for enrolment',()=>{
  const assign=(n,from)=>({section:'F'+n,role:'student',ordinal:0,from,until:null})
  const {town}=options(5)
  const run=simulation(examFixture([20,30],['MC']),at(590),town)
  try{
    run.assignments('p0161',[assign(0,at(590)),assign(1,at(590))])
    assert.equal(run.service.examConflicts()[0].kind,'overlap')
    assert.equal(run.restore().examConflicts().length,1)
    run.assignments('p0161',[assign(0,at(590))])
    assert.deepEqual(run.service.examConflicts(),[])
  }finally{run.dispose()}
  // The first 44 estimates occupy the 44 ordinary fall slots. Paper 45
  // would share the first until its writer enrols in the first paper too.
  const data=examFixture(Array(45).fill(1),['MC'])
  for(const p of data.finals.notices)delete p.when
  const test=simulation(data,at(590),town)
  try{
    const t=test.service,a=t.exam('F0',0).booking
    const other=a.sections.find(x=>x!=='F0')
    assert(other)
    test.assignments('p0161',[assign(0,at(590)),assign(other.slice(1),at(590))])
    assert.notEqual(t.exam(other,0).booking.start,t.exam('F0',0).booking.start)
    assert.deepEqual(t.examConflicts(),[])
    const date=t.exam(other,0).booking.start
    assert.equal(test.restore().exam(other,0).booking.start,date)
  }finally{test.dispose()}
})

test('a split paper changes dates only as an atomic batch, with no silent transfer on a missing link',()=>{
  const {t,run,clock,at}=start(examFixture())
  const rev=t.status().revision
  const edits=[0,857].map(i=>{
    const b=t.exam('F0',i).booking
    return {kind:'replace',meeting:b.meeting,room:b.roomIds[0],reason:'Emergency reassignment',
      start:at(540,'2026-12-23'),end:at(690,'2026-12-23')}
  })
  assert.equal(t.apply(rev,'partial',[edits[0]]).status,'conflict')
  assert.equal(t.exam('F0',0).booking.date,december)
  assert.equal(t.apply(rev,'both',edits).status,'accepted')
  assert.equal(t.flow('campus',edits[0].start).inside,900)
  assert.equal(t.flow('campus',at(540,december)).inside,0)
  const bad=examFixture()
  bad.venues=bad.venues.filter(v=>v.id!==small)
  assert.throws(()=>run.install(bad),/PAC binding/)
  assert.equal(t.exam('F0',899).booking.date,'2026-12-23')
  run.stop();clock.stop()
})
