import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import {createResidents} from '../src/things/resident-model/index.ts'
import {calendarBook} from '../src/things/game-clock/calendar.ts'
import {resolve} from '../src/things/game-clock/calendar.ts'
import {exams,normal,novelty,origin,pleasant,revision,student,warmth} from '../src/things/moods-and-emotions/background.ts'
import {events,feelings,leader,moods,readEntry,readWarmDays} from '../src/things/moods-and-emotions/index.ts'
import {posture} from '../src/things/moods-and-emotions/posture.ts'
import {producers} from '../src/things/moods-and-emotions/producers.ts'
import {coverage} from '../tools/things/moods-and-emotions/coverage.mjs'

const book=calendarBook(),calendar={at:t=>book.at(t),calendar:book.calendar,resolve}
const H=3600000,T=Date.parse('2026-09-17T17:03:00-04:00')
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<=e,a+' is not '+b)
function world(options={},saved,record){
  const r=createResidents(Math.floor(T/60000),town,saved),w={now:T,weather:undefined,outdoors:true}
  const make=(from=r,own=record)=>moods(from,{now:()=>w.now,calendar,weather:()=>w.weather,outdoors:()=>w.outdoors,...options},own)
  return {r,w,make,m:make()}
}
const factor=(r,id)=>1.2-.4*r.get(id).personality.resolve

test('feelings fade by the square and never before they start',()=>{
  const {r,m}=world(),id='p0010',f=factor(r,id),s=m.service
  assert.equal(s.feel(id,'struck',{instant:T,cause:'player'}),'recorded')
  const peak=Math.min(1,.8*f)
  near(s.readMood(id,T).angry,peak);near(s.readMood(id,T+6*H).angry,peak*.75**2);near(s.readMood(id,T+12*H).angry,peak/4)
  for(const [n,t] of [['angry',24*H],['scared',H],['angry',-1],['scared',-1]])assert.equal(s.readMood(id,T+t)[n],0)
  assert.equal(s.feel(id,'struck',{instant:T,cause:'player'}),'merged')
  near(s.readMood(id,T).angry,1-(1-peak)**2)
  assert.equal(Object.keys(m.entries(id)).length,1)
})
test('nine events leave the eight strongest',()=>{
  const {m}=world(),id='p0010'
  for(const e of events.slice(0,9))assert.equal(m.service.feel(id,e,{instant:T}),'recorded')
  const held=Object.keys(m.entries(id))
  assert.equal(held.length,8)
  assert.ok(held.includes(events[8]))
})
test('bad requests change nothing',()=>{
  const {r,m}=world(),s=m.service
  assert.equal(s.feel('nobody','struck'),'unknown');assert.equal(s.feel('p0010','sneezed'),'unknown')
  assert.equal(s.feel('p0010','struck',{scale:2}),'refused');assert.equal(s.feel('p0010','struck',{cause:'nobody'}),'refused')
  assert.equal(s.feel('p0010','struck',{instant:NaN}),'refused')
  r.commit('test',1,{p0011:0},[{kind:'death',id:'p0011'}])
  assert.equal(s.feel('p0011','struck'),'refused')
  for(const id of ['nobody','p0010','p0011'])assert.ok(feelings.every(n=>s.readMood(id)[n]===0))
  assert.ok(Object.isFrozen(s.readMood('p0010')))
})
test('an accepted apology halves the anger and fear of that cause only',()=>{
  const {m}=world(),id='p0010',s=m.service
  s.feel(id,'struck',{cause:'player'});s.feel(id,'mugged',{cause:'p0012'})
  const before=structuredClone(m.entries(id))
  assert.equal(s.soothe(id,'player'),true)
  const after=m.entries(id)
  for(const n of ['angry','scared'])near(after.struck.peaks[n],before.struck.peaks[n]/2)
  assert.deepEqual(after.mugged,before.mugged)
  assert.equal(s.soothe(id,'p0013'),false)
})
test('one commit holds a frame and a reload returns it',async()=>{
  const {r,w,m,make}=world(),id='p0003'
  m.service.feel(id,'breakup');m.service.feel(id,'helped',{cause:'player'})
  await Promise.resolve()
  const kinds=r.save().events
  assert.equal(kinds.length,1)
  assert.deepEqual(kinds[0].kinds.toSorted(),['fact','fact','mood','mood','mood'])
  for(let n=0;n<10000;n++)m.service.readMood(id)
  m.update()
  assert.equal(r.save().events.length,1)
  const saved=JSON.parse(JSON.stringify(r.save())),next=createResidents(Math.floor(T/60000),town,saved)
  const again=make(next)
  assert.deepEqual(again.entries(id),m.entries(id))
  // Nora is over 1 before the clamp.
  near(again.service.readMood(id,T+60*H).sad,.25)
  // A damaged entry is ignored and the others stay.
  const key=JSON.stringify(['fact','moods-and-emotions','breakup'])
  saved.rows[id].values[key].value.peaks.sad=7
  assert.deepEqual(Object.keys(make(createResidents(0,town,saved)).entries(id)),['helped'])
  // A finished entry becomes null at the next write.
  w.now=T+3*H
  m.service.feel(id,'kept-waiting');m.flush()
  assert.equal(r.fact(id,'moods-and-emotions','helped'),null)
  assert.deepEqual(Object.keys(m.entries(id)).toSorted(),['breakup','kept-waiting'])
})
test('a refused write keeps the feeling and says so once',()=>{
  const {r,m}=world(),id='p0010',commit=r.commit
  const warn=console.warn;console.warn=()=>{}
  try{
    let calls=0
    r.commit=()=>{calls++;return {status:'stale'}}
    m.service.feel(id,'helped');m.flush()
    assert.equal(calls,2)
    m.service.feel(id,'big-night');m.flush()
  }finally{console.warn=warn;r.commit=commit}
  near(m.service.readMood(id).happy,.45)
  assert.equal(m.trace().filter(n=>n.kind==='diagnostic').length,1)
  assert.deepEqual(r.facts(id,'moods-and-emotions'),[])
})
test('listeners hear jumps, leader changes and nothing else',()=>{
  const {w,m}=world(),id='p0010',heard=[],s=m.service
  const off=s.watchMood(id,e=>heard.push([e.step,e.revision])),gone=s.watchMood(id,()=>assert.fail('Removed listener'))
  gone()
  // Vehicle fear leads, then the anger outlasts it.
  s.feel(id,'hit-by-vehicle')
  for(let n=0;n<120;n++){w.now+=60000;m.update()}
  assert.deepEqual(heard,[[true,1],[false,1]])
  assert.equal(s.expression(id).leading,'angry')
  const release=s.modify(id,'test',{angry:0})
  assert.equal(s.readMood(id).angry,0)
  release();off()
  s.feel(id,'helped')
  assert.deepEqual(heard.slice(2),[[true,2],[true,3]])
})
test('a leader needs a clear margin and ties follow the shared order',()=>{
  const v=o=>({...Object.fromEntries(feelings.map(n=>[n,0])),...o})
  assert.equal(leader(v({angry:.5,sad:.5})),'sad')
  assert.equal(leader(v({angry:.52,sad:.5}),'sad'),'sad')
  assert.equal(leader(v({angry:.54,sad:.5}),'sad'),'angry')
  assert.equal(leader(v({})),undefined)
  assert.equal(posture('sad',.15).e,0);near(posture('sad',.475).e,.5);near(posture('sad',.8).angles.head,-.28)
  near(posture('scared',.9).speed,1.15)
})
test('the calendar, weather and shifts give the written numbers',()=>{
  assert.deepEqual(coverage(),['2493 people 168 students',
    'last exam by day from 10 December 0 0 0 17 11 20 11 11 15 13 16 18 11 25 still writing at 14:00 on 15 December 140',
    'on shift at 14:00 893 bored at 0.15 or more 256','Nora last exam 9'])
  ;[[15,0],[14,0],[9,.131195],[7,.225],[1,.44344],[0,.45]].forEach(([d,n])=>near(revision(d),n))
  ;[[8,0],[12,.5],[16,1],[19,1],[29,.5],[32,0]].forEach(([c,n])=>near(warmth(c),n))
  assert.equal(pleasant(20,'Clear','rain'),0);near(pleasant(20,'Fog','none'),.6)
  near(normal('2027-04-06'),3.955,.0005);near(novelty('2027-05-15',[]),.081,.0005)
  assert.equal(novelty('2027-07-01',[]),0);assert.equal(novelty('2027-02-28',[]),0)
  near(novelty('2027-04-07',['2026-04-06','2027-04-06','2027-04-07']),.7)
})
test('exam stress follows the period, the fallback day and a known timetable',()=>{
  const at=s=>exams(calendar,'p0003',Date.parse(s))
  assert.deepEqual([at('2026-12-01T12:00-05:00').state,at('2026-11-25T12:00-05:00').state],['revision','none'])
  near(at('2027-04-06T14:00-04:00').stress,.131195)
  // The first exam day itself belongs to the period.
  assert.equal(at('2026-12-10T00:00-05:00').stress,.7)
  assert.equal(at('2026-12-19T17:59-05:00').stress,.7)
  const done=at('2026-12-19T18:00-05:00')
  assert.deepEqual([done.stress,done.ended],[0,Date.parse('2026-12-19T18:00-05:00')])
  const own=[{start:Date.parse('2026-12-10T09:00-05:00'),end:Date.parse('2026-12-10T11:30-05:00')},
    {start:Date.parse('2026-12-14T09:00-05:00'),end:Date.parse('2026-12-14T11:30-05:00')}]
  const known=s=>exams(calendar,'p0003',Date.parse(s),(_,a,b)=>own.filter(e=>e.end>a&&e.start<=b))
  assert.deepEqual(['2026-12-09T17:59','2026-12-09T18:00','2026-12-10T11:30','2026-12-13T18:00','2026-12-14T11:29','2026-12-14T11:30']
    .map(s=>known(s+'-05:00').state),['revision','eve','exams','eve','eve','after'])
})
test('only placeholder residents of student age near campus stand in as students',()=>{
  const id=JSON.stringify(['walk',JSON.stringify([JSON.stringify([0,4657,4216,5000,5000]),0])])
  const p={id,age:20,duty:'office',work:'offsite',shift:null,assignments:[]}
  assert.deepEqual(origin(id),{x:46.57,z:42.16})
  assert.equal(student(p),true)
  assert.equal(student({...p,age:30}),false);assert.equal(student({...p,assignments:[{duty:'office'}]}),false)
  assert.equal(student({...p,id:'p0100'}),false);assert.equal(student({...p,duty:'school',age:16}),false)
  assert.equal(origin('["walk","broken"]'),undefined)
})
test('warm days are counted once, lose their novelty and survive a damaged save',()=>{
  const {w,m}=world(),id='p0010',s=m.service
  const april=n=>{w.now=Date.parse('2027-04-0'+n+'T14:00-04:00');m.update()}
  w.weather={apparent:19,sky:'Clear',precipitation:'none'}
  april(6);near(s.readMood(id).happy,.65);m.update()
  april(7);near(s.readMood(id).happy,.53)
  assert.deepEqual(m.save(),{version:1,warmDays:['2027-04-06','2027-04-07']})
  w.outdoors=undefined;m.refresh();near(s.readMood(id).happy,.265)
  w.weather={...w.weather,precipitation:'rain'};m.update();assert.equal(s.readMood(id).happy,0)
  w.now=Date.parse('2028-03-01T14:00-05:00');m.update();assert.deepEqual(m.save().warmDays,[])
  for(const bad of [undefined,7,{version:2,warmDays:[]},{version:1,warmDays:['soon']}])assert.deepEqual(readWarmDays(bad),[])
  for(const bad of [null,3,{},{at:1.5,cause:null,peaks:{sad:1},hours:{sad:1}},{at:1,cause:null,peaks:{sad:7},hours:{sad:1}},
    {at:1,cause:null,peaks:{glum:1},hours:{glum:1}},{at:1,cause:null,peaks:{sad:1},hours:{}}])assert.equal(readEntry(bad),undefined)
})
test('sources, stopping and disabling',()=>{
  const {w,m}=world(),id='p0003',s=m.service
  w.now=Date.parse('2026-12-15T14:00-05:00')
  assert.ok(s.readMood(id).stressed>.8)
  m.source('calendar',false);assert.equal(s.readMood(id).stressed,0);m.source('calendar',true)
  m.enable(false);assert.equal(s.readMood(id).stressed,0);assert.equal(s.feel(id,'helped'),'refused');m.enable(true)
  m.force(id,{sad:.8});assert.deepEqual([s.readMood(id).sad,s.readMood(id).stressed],[.8,0])
  m.reset();assert.ok(s.readMood(id).stressed>.8)
  assert.equal(s.define({id:'struck',feelings:{sad:[1,1]}}),false)
  assert.equal(s.define({id:'lost-cat',feelings:{sad:[.5,3]}}),true)
  assert.equal(s.feel(id,'lost-cat'),'recorded')
  m.stop();assert.equal(s.feel(id,'helped'),'refused');assert.equal(s.readMood(id).stressed,0)
})
test('producers read encounters, records and receipts',()=>{
  const {r,m}=world(),active=new Map(),felt=[],eased=[]
  const ids=new Map([[1,'p0010'],[2,'p0011'],[3,'p0012']]);for(const [n,id] of ids)r.alias(n,id)
  const player={elapsed:10,x:0,y:0,z:0,heading:0},data={incidents:[]}
  const ctx={city:{state:{data}},people:{encounters:{active},selected:[{id:3,x:1,y:0,z:0,a:0}]},player}
  let witnesses=true,visible={}
  const live=producers(ctx,r,{probe:()=>({visible})},(id,event,o)=>felt.push([id,event,o?.cause]),(id,cause)=>eased.push([id,cause]),()=>witnesses)
  const base={x:0,y:0,z:0,hits:0,impact:0}
  const commit=(producer,rows)=>assert.equal(r.commit(producer,r.serial(producer)+1,
    Object.fromEntries(rows.map(o=>[o.id,r.get(o.id).revision])),rows).status,'committed')
  const saw=(id,facts)=>({kind:'observation',id,subject:id,actor:null,source:id,event:'perception',place:'unknown',outcome:JSON.stringify(facts),objects:[],channel:'sight'})
  const step=()=>{live.update();player.elapsed+=1/60;return felt.splice(0)}
  // A blow, its witnesses and the swing before it.
  const strike={visible:{action:'strike',points:[{role:'face'}]}},thump={heard:{kind:'impact',subtype:'thump'}}
  commit('perception',[saw('p0012',{visible:{action:'swing',points:[]}})])
  assert.deepEqual(step(),[])
  const alex={...base,mode:'fight',hits:1,impact:player.elapsed};active.set(1,alex)
  commit('perception',[saw('p0010',strike),saw('p0011',thump),saw('p0012',strike)])
  assert.deepEqual(step(),[['p0010','struck','player'],['p0011','saw-violence',undefined],['p0012','saw-violence','player']])
  alex.hits=2;alex.mode='run'
  assert.deepEqual(step(),[['p0010','struck','player'],['p0010','fled','player']])
  assert.deepEqual(step(),[])
  // A vehicle, a fall in view and a restored fall that is not a new hit.
  const down={...base,mode:'down',impact:player.elapsed};active.set(2,down);data.incidents.push({victim:2})
  assert.deepEqual(step(),[['p0011','hit-by-vehicle','player']])
  down.mode='return'
  assert.deepEqual(step(),[['p0011','fell-in-public',undefined]])
  active.set(3,{...base,mode:'down',impact:player.elapsed-1})
  assert.deepEqual(step(),[])
  visible=undefined;active.get(3).mode='return'
  assert.deepEqual(step(),[])
  // Without perception nobody witnesses anything.
  witnesses=false
  commit('perception',[saw('p0011',strike)]);assert.deepEqual(step(),[])
  const line=(id,outcome)=>({kind:'observation',id,event:'conversation',outcome,place:'city/offsite',source:id,actor:'player',channel:'direct',subject:id,objects:[]})
  commit('city',[line('p0010','apology'),line('p0011','handoff'),line('p0012','share')])
  commit('household',[{...line('p0003','delivered'),event:'books',objects:['books']}])
  assert.deepEqual([felt,eased],[[['p0011','helped','player'],['p0003','helped','player']],[['p0010','player']]])
  live.stop();m.stop()
})
