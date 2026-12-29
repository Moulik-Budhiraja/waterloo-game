import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,enrol} from '../src/learning.ts'
import {createInventory,itemId,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

const pack=itemId('city-property','pack'),copy=itemId('campus','Davis',1),shelf={book:5}
function world(){
  const inv=createInventory(),api=adapters(inv,()=>630)
  inv.register('city-property',1,{units:[{key:'pack',owner:'player',def:profiles.pack,place:{actor:'player',slot:'back'}}]})
  const term={...enrol(630),attended:620},data={learning:term,keys:[]}
  const save=()=>assert.ok(api.city(data))
  save()
  let choices=[]
  const life={hasCourseCopy:api.hasCourseCopy},city={life,state:{data,record:save,save},p:{elapsed:1},
    workers:[{id:'p0161'}],crowd:{encounters:{}},drive:{},clock:()=>630,workDay:()=>0,otherDuty:()=>false,
    show(_title,_body,rows){choices=rows},close(){choices=[]},notify(){}}
  const learning=new Learning(city,{active:{l:{b:{id:43250595}},level:0,toRoom:()=>[36.191,18.614]}})
  life.course(shelf).perform()
  assert.equal(inv.get(copy).place.parent,pack)
  function wear(on){
    const change=on?{kind:'move',holder:null,place:{actor:'player',slot:'back'}}:
      {kind:'drop',holder:'player',place:{anchor:'floor',offsite:true}}
    const q={actor:'player',producer:'test',serial:inv.serial('test'),minute:630,expected:{},changes:[{id:pack,...change}]}
    const plan=inv.preview(q)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(inv.commit({...q,expected:plan.expected}).status,'committed')
    assert.equal(inv.get(copy).holder,on?'player':null)
  }
  return {life,term,learning,city,inv,wear,choice:key=>choices.find(c=>c.field.key===key)?.[1]}
}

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
