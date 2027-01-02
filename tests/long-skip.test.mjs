import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createResidents} from '../src/things/resident-model/index.ts'
import {personalities} from '../src/things/personality-traits/index.ts'
import {offers} from '../src/things/events-calendar/attendance.ts'
import {edition} from '../src/things/events-calendar/catalogue.ts'
import {createCalendar} from '../src/things/events-calendar/index.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {calendarBook,boundary,iso,key} from '../src/things/game-clock/calendar.ts'
import {schedule} from '../src/things/game-clock/schedule.ts'

// Coming back after days away crosses hundreds of boundaries in one frame.
// Count the work that each one repeats, because a clock cannot be trusted here.
const town=JSON.parse(readFileSync(new URL('../public/assets/population.json',import.meta.url)))
const ids=town.people.map(p=>p.id).sort()
const day=86400000
function count(t,target,name){
  const real=target[name]
  let n=0
  target[name]=function(...args){n++;return Reflect.apply(real,this,args)}
  t.after(()=>{target[name]=real})
  return ()=>{const seen=n;n=0;return seen}
}

test('every event asks the whole town, and nobody’s traits are worked out again until they change',()=>{
  const r=createResidents(0,town)
  let derived=0
  // Only working out a set reads the edits in a resident's record.
  const feature=personalities({...r,get(id){
    const p=r.get(id)
    return p&&new Proxy(p,{get(person,field){if(field==='values')derived++;return person[field]}})
  }})
  const {service}=feature,all=()=>ids.map(id=>service.eventInterest(id))
  const first=all()
  assert.equal(derived,ids.length)
  derived=0
  assert.deepEqual(all(),first)
  for(let frame=0;frame<ids.length;frame++)feature.update()
  assert.equal(derived,0)

  // Someone whose taste for events comes partly from this trait.
  const id=ids.find(id=>service.has(id,'outgoing')),told=[]
  service.subscribe(id=>told.push(id))
  assert.equal(service.change(id,{remove:['outgoing']},r.get(id).revision),'changed')
  assert.deepEqual(told,[id])
  derived=0
  const changed=all()
  assert.equal(derived,0)
  assert.deepEqual(ids.filter((_,i)=>changed[i]!==first[i]),[id])
  feature.stop()
})

test('an invitation reads the registry without copying it',t=>{
  const r=createResidents(0,town),clones=count(t,globalThis,'structuredClone')
  const row={id:'fair',series:'fair',site:'park',admission:'free',open:36e6,close:43.2e6,setup:3e7,release:45e6,start:600,end:720,lead:0,cleanup:0}
  const {guests}=offers(r,row,1,{},new Set(),{})
  assert.equal(guests.length,ids.length)
  assert.equal(clones(),0)
})

test('the roster is what a full snapshot says, in the same order, and nobody can change it',()=>{
  const r=createResidents(0,town),[home,other]=town.households.map(h=>h.id)
  const person=town.households[0].members[0]
  r.unit('spare',1,4,'Waterloo')
  r.role('patron','7','Sam')
  const commit=(id,change)=>assert.equal(r.commit('test',r.serial('test')+1,{[id]:r.get(id).revision},[{id,...change}]).status,'committed')
  commit(person,{kind:'move',household:'spare'})
  commit('p0009',{kind:'trait',key:'personality-traits/brave',value:1})
  commit('p0010',{kind:'death'})
  let hurt=[{key:'limp',start:0,end:null}]
  r.attach('damage-model',r.serial('test'),'durable',{conditions:id=>id==='p0011'?hurt:undefined})
  for(let pass=0;pass<2;pass++){
    const {people,homes}=r.roster(),snapshot=r.snapshot()
    assert.deepEqual(people,snapshot.people)
    assert.deepEqual([...homes].sort(),snapshot.households.filter(h=>h.home!=null).map(h=>[h.id,h.unit]).sort())
    assert.ok(homes.has(home)&&homes.has(other)&&!homes.has('["home-role","patron","7"]'))
    for(const p of people)assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.personality)&&Object.isFrozen(p.values)&&Object.isFrozen(p.appearance))
    hurt=[]
  }
})

test('schedules that share a month of dates resolve each date once',t=>{
  const book=calendarBook(),from=boundary('2031-05-01',0),until=from+45*day
  const open=id=>schedule(book,id,'hours',{weekly:[{id:'door',start:541,end:1021}]})
  const first=open('first'),second=open('second')
  const reads=count(t,Intl.DateTimeFormat.prototype,'formatToParts')
  const events=first.between(from,until)
  assert.ok(reads()>45)
  assert.deepEqual(second.between(from,until).map(e=>e.instant),events.map(e=>e.instant))
  // The two ends of the query still need their local date.
  assert.ok(reads()<=2)
})

test('the clock gives its transaction number without copying its save',t=>{
  const clock=createClock(boundary('2026-10-06',780)),clones=count(t,globalThis,'structuredClone')
  const same=()=>{clones();const n=clock.transaction;assert.equal(clones(),0);assert.equal(n,clock.save().transaction);return n}
  const start=same()
  clock.step(1)
  assert.equal(same(),start+1)
  assert.equal(clock.skip({owner:'test',id:'1',reason:'sleep',durationMs:day}).status,'complete')
  assert.equal(same(),start+2)
  clock.participate('broken',{snapshot:()=>({}),nextBoundary:()=>null,advance(){},reduce(){},validate:()=>false,commit(){},restore(){}})
  assert.equal(clock.skip({owner:'test',id:'2',reason:'sleep',durationMs:day}).status,'failed')
  assert.equal(same(),start+2)
  clock.stop()
})

test('a date range lists the same sessions as the whole catalogue, before and after changes',()=>{
  const start=boundary('2026-10-06',780),calendar=createCalendar(createClock(start))
  const rows=()=>[2025,2026,2027,2028].flatMap(edition).map(r=>calendar.get(r.id))
  const check=()=>{
    const all=rows()
    for(let n=0,at=key('2026-09-20');n<160;n++,at+=n%5){
      const from=boundary(iso(at),(n*437)%1440),until=from+[1,3600000,day,9*day,60*day][n%5]
      const expected=all.filter(r=>!r.cancelled&&r.open<until&&r.close>from)
        .sort((a,b)=>a.open-b.open||(a.id<b.id?-1:1)).map(r=>r.id)
      assert.deepEqual(calendar.list(from,until).map(r=>r.id),expected)
    }
  }
  check()
  const [first,second]=calendar.list(start+20*day,start+60*day),source='https://www.waterloo.ca/events'
  const change=r=>({id:r.id,expected:r.revision,source,reason:'repairs'})
  // Move one a year ahead, past everything that was between them.
  assert.ok(calendar.register('test',1,[{...change(first),action:'cancel'},
    {...change(second),action:'move',date:'2027-11-09',start:600,end:720}]))
  check()
  assert.ok(!calendar.list(start,start+90*day).some(r=>r.id===first.id||r.id===second.id))
  calendar.stop()
})
