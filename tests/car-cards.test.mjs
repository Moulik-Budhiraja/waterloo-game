import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {itemId,key,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {start,saveSignOn} from '../src/duty.ts'
import {world} from './wallet-world.mjs'
const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
const pack=itemId('city-property','pack')
const slots=inv=>inv.load(pack).main.slots
const cards=inv=>inv.contents(pack).filter(v=>v.def.kind==='card'&&JSON.parse(v.id)[0]==='city-property')
const lots=(name,n)=>Array.from({length:n},(_,i)=>name+'/'+(i+1))
const fill=(inv,n)=>inv.register('supplies',1,{units:Array.from({length:n},(_,i)=>({
  key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}}))})

// Before this fix each car put its own card in the pack. These are the same
// receipts, in the order the game wrote them.
function oldCard(w,lock,paid){
  const {city,inv}=w,d=city.data,id=itemId('city-property',key(lock,inv.serial('city-property')),1)
  const off={anchor:lock,offsite:true},place={parent:pack,slot:'main'}
  const ok=city.property.settle('city-property',[
    {kind:'issue',id,def:{...profiles.card,credentials:[{lock,version:1,uses:['drive']}]},owner:'car-share',place:off},
    paid?{kind:'sell',id,place}:{kind:'take',id,location:lock,case:id,place}
  ],paid?'car-share':'player',paid?{seller:'car-share',buyer:'player',currency:'CAD',cents:1200}:undefined,()=>{
    d.property.units[key(lock)]=id
    if(paid){d.keys.push(lock);return city.record('Car share',-12,'car-share')}
    d.taken.push(lock);city.incident('Car theft',48,[]);return true
  })
  return ok&&id
}

test('a player can share far more than twelve cars and still order food and sign on',()=>{
  const w=world(),{city,inv}=w,earlier=w.belongings()
  city.record('Funding',1000)
  const shared=lots('lot',30),taken=lots('street',15),before=slots(inv)
  assert.equal(before,11,'the Renison token uses one of twelve places')
  for(const lock of shared)assert.ok(city.access(lock,true,[]),lock)
  assert.equal(slots(inv),before-1)
  for(const lock of taken)assert.ok(city.access(lock,false,[]),lock)
  assert.equal(slots(inv),before-2)
  assert.equal(city.data.cash,1045-30*12)
  assert.ok(city.purchase('drink'))
  assert.ok(saveSignOn(start(),city))
  const check=({city,inv})=>{
    assert.equal(city.data.cash,1045-30*12-2)
    assert.deepEqual([city.data.keys,city.data.taken],[[...shared,'cab key'],taken])
    assert.equal(slots(inv),before-4)
    for(const lock of [...shared,...taken])assert.ok(city.property.canDrive(lock),lock)
    for(const lock of shared)assert.ok(city.access(lock,true,[]))
    assert.equal(city.data.cash,1045-30*12-2,'an earlier car is free to enter again')
  }
  check(w)
  check(w.reload());check(w.reload(earlier))
})

test('a thirty-third shared car starts a second card',()=>{
  const w=world(),{city}=w
  city.record('Funding',1000)
  const shared=lots('lot',40)
  for(const lock of shared)assert.ok(city.access(lock,true,[]),lock)
  for(const {city,inv} of [w,w.reload()]){
    assert.deepEqual(cards(inv).map(v=>v.def.credentials.length).toSorted(),[32,8])
    assert.ok(shared.every(city.property.canDrive))
    assert.equal(city.data.cash,1045-40*12)
  }
})

test('paid and stolen cars stay on separate cards with one theft claim for each stolen car',()=>{
  const w=world(),{city}=w,earlier=w.belongings()
  for(const [lock,paid] of [['a',true],['b',false],['c',true],['d',false],['e',false]])assert.ok(city.access(lock,paid,[]))
  for(const {inv} of [w,w.reload(),w.reload(earlier)]){
    const [paid,...others]=cards(inv).filter(v=>v.owner==='player'),[stolen,...more]=cards(inv).filter(v=>v.owner==='car-share')
    assert.equal(others.length+more.length,0)
    assert.deepEqual(paid.def.credentials.map(c=>c.lock),['a','c'])
    assert.equal(paid.thefts.length,0)
    assert.deepEqual(stolen.def.credentials.map(c=>c.lock),['b','d','e'])
    assert.deepEqual(stolen.thefts.map(id=>JSON.parse(JSON.parse(id)[1])[0]),['b','d','e'])
    const use=lock=>inv.access('player',inv.keysFor(lock)[0].id,lock,'drive',{minute:10})
    assert.deepEqual([use('a').physical,use('a').permission],[true,true])
    assert.deepEqual([use('b').physical,use('b').permission],[true,false])
  }
  assert.equal(city.data.incidents.length,3)
  const sales=city.data.property.receipts.filter(r=>r.sale?.seller==='car-share')
  assert.deepEqual(sales.map(r=>r.sale.cents),[1200,1200])
})

test('a refused payment leaves the card, pack, cash and receipts as they were',()=>{
  const {city,inv}=world()
  assert.ok(city.access('a',true,[]))
  const state=()=>structuredClone([city.data.cash,city.data.keys,city.data.property,cards(inv)])
  const before=state(),post=city.money.post
  city.money.post=()=>false
  assert.equal(city.access('b',true,[]),false)
  assert.deepEqual(state(),before)
  city.money.post=post
  assert.ok(city.access('b',true,[]))
  assert.equal(city.data.cash,45-24)
})

test('a save already full of car cards recovers on load and replays the same receipts',()=>{
  const old=world(),empty=old.belongings()
  old.city.record('Funding',1000)
  const shared=lots('lot',7),taken=lots('street',4)
  const ids=[...shared.map(l=>oldCard(old,l,true)),...taken.map(l=>oldCard(old,l,false))]
  assert.ok(ids.every(Boolean))
  assert.equal(slots(old.inv),0)
  assert.equal(oldCard(old,'lot/99',true),false)
  const cash=1045-7*12,receipts=structuredClone(old.city.data.property.receipts)
  for(const earlier of [old.belongings(),empty]){
    const next=old.reload(earlier),{city,inv}=next
    assert.equal(city.data.cash,cash)
    assert.deepEqual([city.data.keys,city.data.taken],[shared,taken])
    assert.equal(slots(inv),9,'eleven cards become two')
    for(const lock of [...shared,...taken])assert.ok(city.property.canDrive(lock),lock)
    assert.deepEqual(city.data.property.receipts.slice(0,receipts.length),receipts)
    const stolen=cards(inv).find(v=>v.owner==='car-share')
    assert.deepEqual(stolen.thefts.toSorted(),ids.slice(7).toSorted())
    assert.equal(city.data.incidents.length,4)
    // A second load has nothing left to merge, even if the inventory write was lost.
    assert.deepEqual(next.reload(earlier).city.data.property,city.data.property)
    const again=next.reload()
    assert.deepEqual(again.city.data.property,city.data.property)
    assert.deepEqual(cards(again.inv).map(v=>v.id),cards(inv).map(v=>v.id))
    assert.ok(again.city.access('lot/99',true,[]))
    assert.ok(again.city.access('street/99',false,[]))
    assert.ok(again.city.purchase('drink'))
    assert.ok(saveSignOn(start(),again.city))
    assert.equal(again.city.data.cash,cash-12-2)
    assert.equal(again.reload().city.data.cash,cash-12-2)
  }
})

test('a car paid for before the property book existed gets its card back',()=>{
  const w=world(),{city}=w
  assert.ok(city.access('a',true,[]))
  // The first import stopped at a full pack, so this paid car never had a card.
  city.data.keys.push('b');city.save()
  assert.equal(city.property.canDrive('b'),false)
  const next=w.reload()
  assert.ok(next.city.property.canDrive('a'));assert.ok(next.city.property.canDrive('b'))
  assert.equal(next.city.data.cash,33)
  assert.equal(cards(next.inv).length,1)
})

test('a dropped pack keeps its cards until it is picked up again',()=>{
  const old=world()
  for(const lock of ['a','b'])assert.ok(oldCard(old,lock,true))
  const q={actor:'player',producer:'loose-prop',serial:old.inv.serial('loose-prop'),minute:10,changes:[{id:pack,kind:'drop',holder:'player',
    place:{anchor:key('loose',pack),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}}]}
  assert.equal(old.inv.commit({...q,expected:old.inv.preview({...q,expected:{}}).expected}).status,'committed')
  const {city,inv}=old.reload()
  assert.equal(cards(inv).length,1)
  assert.equal(city.property.canDrive('a'),false)
  const up={...q,serial:inv.serial('loose-prop'),changes:[{id:pack,kind:'move',holder:null,place:{actor:'player',slot:'back'}}]}
  assert.equal(inv.commit({...up,expected:inv.preview({...up,expected:{}}).expected}).status,'committed')
  assert.ok(city.property.canDrive('a')&&city.property.canDrive('b'))
})

function entry({bound=true}={}){
  const w=world(),car={body:0,parking:{key:'lot/4'}},said=[]
  let menu
  const game=Object.assign(Object.create(Connections.prototype),{
    state:w.city,p:{grounded:true,elapsed:1},crowd:{encounters:{},phys:{}},panel:{hidden:true},allows:()=>true,
    drive:{nearby:()=>car,enter:(c,p,cam,authorize)=>authorize()},motors:{update(){}},life:{},witnesses:()=>[],
    passage:{bound:()=>bound,preview:()=>({}),start(door,authorize,seated){if(authorize())seated()}},
    show(title,lines,choices){menu=choices},close(){},notify(field){said.push(field.key)},stock:()=>({})
  })
  return {...w,game,said,choose(pay){
    menu=undefined;game.vehicle(car)
    menu?.find(c=>c.field.key===(pay?'connections.choice.get-keys-12':'connections.choice.steal-car'))[1]()
    return said.splice(0)
  }}
}
for(const bound of [true,false])test(`a pack full of other things is named as the reason ${bound?'at the door':'without a door'}`,()=>{
  const {city,inv,choose}=entry({bound})
  fill(inv,11)
  assert.equal(slots(inv),0)
  const before=structuredClone([city.data.cash,city.data.keys,city.data.taken,city.data.incidents,city.data.property])
  for(const pay of [true,false])assert.deepEqual(choose(pay),['connections.notice.backpack-full-for-keys'])
  assert.deepEqual([city.data.cash,city.data.keys,city.data.taken,city.data.incidents,city.data.property],before)
})
test('car entry blames money only when money is short',()=>{
  const {city,choose}=entry()
  city.record('Rent',-40)
  assert.deepEqual(choose(true),['connections.notice.car-access-costs-12'])
  city.record('Funding',40)
  const post=city.money.post
  city.money.post=()=>false
  assert.deepEqual(choose(true),['connections.notice.move-closer-and-try-again'])
  city.money.post=post
  choose(true)
  assert.deepEqual([city.data.cash,city.data.keys],[33,['lot/4']])
})
test('a phone order says when the backpack is full',()=>{
  const {city,inv,game,said}=entry()
  fill(inv,11)
  assert.equal(game.buy('drink'),false)
  assert.deepEqual(said,['connections.notice.backpack-full-for-order'])
  assert.equal(city.data.cash,45)
  assert.equal(city.data.item,undefined)
})
