import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,enrol} from '../src/learning.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {createInventory,itemId,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

const pack=itemId('city-property','pack'),copy=itemId('campus','Davis',1),shelf={book:5}
// Due dates are written out in full, so the loan needs a real day: Friday April 24, 2026.
const today=Date.UTC(2026,3,24)/86400000,now=today*1440+630
function world(borrow=true,saved){
  const inv=createInventory(saved?.inventory),api=adapters(inv,()=>630)
  if(!saved)inv.register('city-property',1,{units:[{key:'pack',owner:'player',def:profiles.pack,place:{actor:'player',slot:'back'}}]})
  const term=saved?.term??{...enrol(now),attended:now-10},data={learning:term,keys:[]}
  const history=[],notices=[]
  const save=()=>{assert.ok(api.city(data));return true}
  save()
  let choices=[],body
  const life={hasCourseCopy:api.hasCourseCopy,borrowCourseCopy:api.borrowCourseCopy},city={life,
    state:{data,record(note){history.push(note);return save()},save},p:{elapsed:1},
    workers:[{id:'p0161'}],crowd:{encounters:{}},drive:{},clock:()=>630,workDay:()=>today,otherDuty:()=>false,
    show(_title,lines,rows){body=lines;choices=rows},close(){choices=[]},notify(note){notices.push(note)}}
  const rooms={active:{l:{b:{id:43250595}},level:0,toRoom:()=>[36.191,18.614]}},learning=new Learning(city,rooms)
  if(borrow){
    life.course(shelf).perform()
    assert.equal(inv.get(copy).place.parent,pack)
  }
  function wear(on){
    const change=on?{kind:'move',holder:null,place:{actor:'player',slot:'back'}}:
      {kind:'drop',holder:'player',place:{anchor:'floor',offsite:true}}
    const q={actor:'player',producer:'test',serial:inv.serial('test'),minute:630,expected:{},changes:[{id:pack,...change}]}
    const plan=inv.preview(q)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(inv.commit({...q,expected:plan.expected}).status,'committed')
    assert.equal(inv.get(copy).holder,on?'player':null)
  }
  const status=()=>{learning.page();return english(body.at(-1))}
  return {life,term,learning,rooms,city,inv,wear,history,notices,status,choice:key=>choices.find(c=>c.field.key===key)?.[1]}
}

function fill(inv){
  inv.register('contents',1,{units:Array.from({length:12},(_,i)=>({key:String(i),owner:'player',
    def:profiles.card,place:{parent:pack,slot:'main'}}))})
}

test('Davis timetable distinguishes a dropped copy from a carried copy without losing loan details',()=>{
  const {term,wear,status}=world()
  term.request='p0269'
  const carried=status()
  assert.match(carried,/^Carrying course copy · Due .+ · Isabel waiting$/)
  wear(false)
  assert.equal(status(),carried.replace('Carrying course copy','On loan · Not carrying course copy'))
  term.due=term.now-1
  const overdue=status()
  assert.match(overdue,/^On loan · Not carrying course copy · Overdue .+ · Isabel waiting$/)
  wear(true)
  assert.equal(status(),overdue.replace('On loan · Not carrying course copy','Carrying course copy'))
})

test('Davis timetable counts a copy borrowed without a pack as carried',()=>{
  const {life,inv,wear,status}=world(false)
  wear(false)
  life.course(shelf).perform()
  assert.deepEqual(inv.get(copy).place,{actor:'player',slot:'loan'})
  assert.match(status(),/^Carrying course copy · Due /)
})

test('reclaiming a full pack after reload leaves a directly borrowed Davis copy in its loan socket',()=>{
  const w=world(false)
  fill(w.inv);w.wear(false)
  w.life.course(shelf).perform()
  const loan={actor:'player',slot:'loan'}
  assert.deepEqual(w.inv.get(copy).place,loan)
  const back=world(false,JSON.parse(JSON.stringify({inventory:w.inv.save(),term:w.term})))
  back.wear(true)
  for(let i=0;i<2;i++){
    assert.equal(back.city.state.save(),true)
    assert.deepEqual(back.inv.get(copy).place,loan)
    assert.equal(back.term.owner,'player')
  }
  back.life.course(shelf).perform()
  assert.equal(back.term.owner,undefined)
  assert.equal(back.term.due,undefined)
  assert.equal(back.inv.get(copy).place.anchor,'Davis')
})

for(const collect of [false,true])test(`full pack refuses Davis ${collect?'hold collection':'borrowing'} until space is available`,()=>{
  const {life,term,city,inv,history,notices}=world(false)
  if(collect){term.asked=true;term.pickup=term.now+1440}
  const before={...term}
  fill(inv)
  life.course(shelf).perform()
  assert.deepEqual(term,before)
  assert.equal(life.reading,undefined)
  assert.equal(history.length,0)
  assert.equal(notices[0].key,'learning.notice.course-copy-space')
  assert.equal(inv.get(copy).place.anchor,'Davis')
  assert.equal(city.state.save(),true)
  const q={actor:'player',producer:'contents',minute:630,serial:inv.serial('contents'),expected:{},
    changes:[{kind:'drop',id:itemId('contents','0'),place:{anchor:'floor',offsite:true}}]}
  const plan=inv.preview(q)
  assert.equal(plan.status,'valid',plan.reason)
  assert.equal(inv.commit({...q,expected:plan.expected}).status,'committed')
  life.course(shelf).perform()
  assert.equal(term.owner,'player')
  assert.equal(term.due,now+1440)
  assert.equal(term.pickup,undefined)
  assert.equal(life.reading.id,5)
  assert.equal(inv.get(copy).place.parent,pack)
  assert.equal(history.length,1)
  assert.equal(city.state.save(),true)
})

test('losing the pack puts away the borrowed course copy but not an unrelated book',()=>{
  const {life,term,learning,wear,choice}=world()
  assert.equal(life.reading.id,5)
  term.request='p0269'
  const before={...term}
  wear(false);learning.tick()
  assert.equal(life.reading,undefined)
  assert.deepEqual(term,before)
  wear(true);learning.page();choice('learning.button.take-out-book')()
  assert.equal(life.reading.id,5)
  const unrelated=life.reading={id:2,opened:1}
  wear(false);learning.tick()
  assert.equal(life.reading,unrelated)
  assert.deepEqual(term,before)
})

for(const hold of [false,true])test(`Davis return requires possession at offer and use, Isabel hold: ${hold}`,()=>{
  const {life,term,inv,wear}=world()
  life.reading=undefined
  if(hold)term.request='p0269'
  const before={...term},stale=life.course(shelf)
  wear(false)
  assert.equal(life.course(shelf),false)
  stale.perform()
  assert.deepEqual(term,before)
  assert.equal(inv.get(copy).place.parent,pack)
  wear(true)
  const unrelated=life.reading={id:2}
  stale.perform()
  assert.equal(life.reading,unrelated)
  assert.deepEqual(term,before)
  life.reading=undefined
  life.course(shelf).perform()
  assert.equal(term.owner,hold?'p0269':undefined)
  assert.equal(inv.get(copy).holder,hold?'p0269':null)
  if(!hold)assert.equal(inv.get(copy).place.anchor,'Davis')
})

test('only Davis takes the course copy back, and other racks still lend their own guides',()=>{
  const {life,term,inv,rooms}=world(),davis=rooms.active,before={...term}
  // A park rack, the West health lobby and an MC bookcase, which lends the same title.
  for(const [active,book] of [[undefined,6],[{l:{b:{id:1}},level:0},1],[{l:{b:{id:43250630}},level:3},5]]){
    rooms.active=active
    assert.equal(life.course({book}),false,'the copy in the hands is not theirs to take')
    life.reading=undefined
    assert.equal(life.course({book}),book===5?false:undefined)
    life.reading={id:book===5?2:book}
    assert.equal(life.course({book}),undefined,'their own guide can go back')
    life.reading={id:5}
    assert.deepEqual(term,before)
    assert.equal(inv.get(copy).place.parent,pack)
  }
  rooms.active=davis
  life.course(shelf).perform()
  assert.equal(term.owner,undefined)
  assert.equal(inv.get(copy).place.anchor,'Davis')
})

test('Davis take-out and Jin study recheck the pack, including during study',()=>{
  const {life,term,learning,city,wear,choice}=world()
  const take='learning.button.take-out-book',call='learning.button.call-jin',offer='learning.choice.offer-to-study'
  life.reading=undefined
  life.seat={point:{x:0,z:0}}
  learning.page()
  const stale=choice(take)
  wear(false);stale()
  assert.equal(life.reading,undefined)
  assert.equal(choice(take),undefined)
  choice(call)();choice(offer)()
  assert.equal(term.peer.accepted,false)
  wear(true);learning.page();choice(take)()
  assert.equal(life.reading.id,5)
  learning.page();choice(call)();choice(offer)()
  assert.equal(term.peer.accepted,true)
  assert.equal(life.reading.opened,city.p.elapsed)
  wear(false);city.p.elapsed+=6;learning.tick()
  assert.equal(life.reading,undefined)
  assert.equal(term.peer.interruptions,1)
  assert.equal(term.studied,undefined)
  wear(true);learning.page();choice(call)();choice(offer)()
  city.p.elapsed+=6;learning.tick()
  assert.equal(term.studied,true)
})
