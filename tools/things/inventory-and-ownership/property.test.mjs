import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState,prices} from '../../../src/city-state.ts'
import {arrange,settle} from '../../../src/device-market.ts'
import {createInventory,profiles,itemId,accepts} from '../../../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../../../src/things/inventory-and-ownership/city.ts'
import {cases} from './property.mjs'

function fixture(){
  let bytes,denied=false
  const storage={getItem:()=>bytes,setItem(_,v){if(denied)throw Error('denied');bytes=v}}
  function start(data){
    const s=createInventory(data),city=new CityState(storage)
    bindCity(city,s,()=>29961660,n=>'person'+n)
    return {s,city,d:city.data}
  }
  return {start,deny:value=>denied=value}
}
test('each order survives a missing inventory checkpoint, stow, reload and consumption',()=>{
  for(const type of Object.keys(prices)){
    const {start}=fixture(),first=start(),before=first.s.save()
    assert(first.city.purchase(type))
    const {city,s,d}=start(before),id=d.property.food
    assert.equal(s.get(id).owner,'player')
    assert.equal(d.cash,45-prices[type])
    assert(city.property.equip(true))
    d.item.left--;city.save()
    assert(city.property.equip(false))
    const after=start(s.save())
    assert.equal(after.s.get(id).def.portions,d.item.left)
    delete after.d.item;after.city.save()
    assert.equal(after.s.get(id),undefined)
    assert(after.city.purchase(type))
    assert.notEqual(after.d.property.food,id)
    assert(accepts(after.s.save()))
  }
})
test('a denied city save keeps session purchases out of the inventory checkpoint until retry',()=>{
  const {start,deny}=fixture(),{city,s,d}=start()
  city.save()
  const before=s.save()
  deny(true);assert(city.purchase('coffee'))
  assert.deepEqual(s.save(),before)
  assert.equal(start(s.save()).d.cash,45)
  assert.equal(s.get(d.property.food).owner,'player')
  deny(false);assert(city.save())
  const reloaded=start(s.save())
  assert.equal(reloaded.d.cash,42)
  assert.equal(reloaded.s.get(d.property.food).owner,'player')
})
test('phone and laptop stay distinct, sign out, desk and custody block access',()=>{
  const {start}=fixture(),{city,d,s}=start()
  d.cash=100
  const seller={id:55,x:1,z:1,place:'P'}
  for(const key of ['basic','fold']){
    assert(arrange(city,key,seller))
    assert(settle(city,key,d.devices.offers[key].version,55,'player'))
  }
  assert.equal(d.cash,32)
  assert.notEqual(d.property.phone,d.property.units.fold)
  assert.equal(s.get(itemId('city-property','original')).holder,'player')
  const online=()=>city.property.online('phone')
  assert(online());d.devices.left={x:1,y:2,z:3};city.save()
  assert(!online());assert(city.property.online('fold'))
  d.devices.revoked=true;city.save();delete d.devices.left;city.save()
  assert(!online());d.devices.revoked=false;city.save();assert(online())
  assert(city.purchase('snack'))
  city.custody.start({index:10,pose:{x:1,z:1},officer:{x:1,z:1},trail:[],bag:false})
  assert(!online());d.custody.escaped=true;city.save()
  assert(!online());assert(s.get(d.property.food).sealedBy)
  city.custody.release();assert(online());assert(!s.get(d.property.food).sealedBy)
})
test('vehicle membership, taking and traffic references after reload',()=>{
  const {start}=fixture(),{city,d,s}=start()
  for(const lock of ['a','b','c','d','driver/14'])assert(city.access(lock,lock==='a',[]))
  assert.equal(d.cash,33)
  const restored=start(s.save())
  for(const lock of ['a','b','c','d'])assert(restored.city.property.canDrive(lock))
  assert(!restored.d.taken.includes('driver/14'))
  assert.equal(restored.s.keysFor('driver/14').length,0)
  assert.equal(restored.s.keysFor('b')[0].owner,'car-share')
})
test('theft, custody, expiry, copy, revocation, rekey and disposition',()=>{
  const s=createInventory()
  cases(s,profiles);cases(createInventory(s.save()),profiles,'reload')
})
test('host restart cannot turn an unsaved city balance into a durable title',()=>{
  const {start,deny}=fixture(),{city,s,d}=start()
  const before=s.save()
  deny(true);assert(city.purchase('tea'))
  const restarted=createInventory(s.save())
  bindCity(city,restarted,()=>29961661,n=>'person'+n)
  assert.equal(restarted.get(d.property.food).owner,'player')
  assert.deepEqual(restarted.save(),before)
  deny(false);assert(city.save())
  assert.equal(start(restarted.save()).d.cash,40)
})
test('handoff retains the unit and pays the courier once',()=>{
  const {start}=fixture(),{city,s,d}=start()
  assert(city.order({id:1,x:0,z:0,place:'P'}));assert(city.purchase('tea'))
  const id=d.property.food
  assert(city.handoff(1));assert(!city.handoff(1))
  assert.equal(d.cash,53)
  assert.equal(start(s.save()).s.get(id).owner,'person1')
})
test('loaded sale requires every title, rejects nested writes and clears previous grants',()=>{
  const s=createInventory(),bag=itemId('shop','bag'),card=itemId('shop','card')
  s.register('shop',1,{units:[
    {key:'bag',owner:'A',def:profiles.satchel,place:{actor:'A',slot:'shoulder'}},
    {key:'card',owner:'A',def:profiles.card,place:{parent:bag,slot:'main'},grants:[{actor:'B',uses:['read'],lender:'A'}]}
  ]})
  const q={producer:'shop',serial:1,minute:12,actor:'A',expected:{},changes:[{id:bag,kind:'sell',place:{actor:'player',slot:'shoulder'}}],
    sale:{seller:'A',buyer:'player',cents:300,currency:'CAD'}}
  const before=s.save()
  assert.equal(s.preview(q).reason,'contents')
  q.changes.push({id:card,kind:'sell',place:{parent:bag,slot:'main'}})
  q.expected=s.preview(q).expected
  assert.equal(s.commit(q).reason,'receipt')
  assert.equal(s.settleSale(q,{source:'ledger',confirm:()=>'refused'}).reason,'payment')
  assert.deepEqual(s.save(),before)
  let calls=0
  const ledger={source:'ledger',confirm(terms){
    calls++
    assert(Object.isFrozen(terms.changes))
    assert.equal(s.commit(q).reason,'busy')
    assert.equal(s.get(card).owner,'A')
    return 'durable'
  }}
  assert.equal(s.settleSale(q,ledger).status,'committed')
  assert.equal(s.settleSale(q,ledger).status,'duplicate')
  assert.equal(calls,1)
  assert.deepEqual(s.get(card).grants,[])
  assert.equal(s.get(card).owner,'player')
  const bad=structuredClone(s.save())
  delete bad.entries.at(-1).request.receipt
  assert(!accepts(bad))
})
test('discarded projectile retires once and leaves room for the next purchase',()=>{
  const {city,s,d}=fixture().start()
  assert(city.purchase('pizza'))
  const id=d.property.food
  assert(city.property.equip(true));assert(city.property.launch())
  assert.equal(s.get(id).root.anchor,'food-projectile')
  assert(city.refill())
  city.property.impact();city.property.impact()
  assert.equal(s.get(id),undefined)
  assert.equal(s.history(id).filter(e=>e.cause.includes('spent')).length,1)
  assert.equal(s.get(d.property.food).def.refill,true)
})

import {contacts,owners} from './coverage.mjs'
import {adapters} from '../../../src/things/inventory-and-ownership/providers.ts'
import {load} from '../../../src/supply.ts'
import {walletId} from '../../../src/things/inventory-and-ownership/index.ts'

test('satchel contact, interruptions, physical barriers and return',contacts)
test('independent providers retain exact units, title and latest vehicle credentials',()=>assert(owners()>0))
test('untouched wallets count against a pocket and survive a rejected placement',()=>{
  const s=createInventory()
  const actor='p0001',id=walletId(actor)
  s.adopt({people:[actor],marks:[],items:[]})
  const original=s.get(id)
  assert.equal(s.held(actor)[0],original)
  const place={actor,slot:'pocket1'}
  const row={key:'parcel',owner:actor,place,def:{kind:'parcel',mass:381,size:[1,1,1]}}
  assert.throws(()=>s.register('parcel',1,{units:[row]}),/capacity/)
  assert.equal(s.get(id),original)
  assert.equal(s.load(actor).gross,120)
  row.def.mass--
  s.register('parcel',1,{units:[row]})
  assert.equal(createInventory(s.save()).load(actor).gross,500)
})
test('a refused order does not consume an extra kitchen portion',()=>{
  const city=new CityState({getItem:()=>null,setItem(){}}),s=createInventory()
  bindCity(city,s,()=>1,String)
  const api=adapters(s,()=>1)
  city.outcome=()=>api.city(city.data)
  load(city,0)
  const count=()=>s.at('kitchen/counter').filter(v=>v.def.kind==='chicken').length
  assert.equal(count(),4)
  assert(city.purchase('sticks'))
  assert(!city.purchase('sticks'))
  assert.equal(count(),3)
  load(city,20)
  assert.equal(s.at('kitchen/waste').length,2)
  load(city,90)
  assert.equal(s.at('kitchen/hauler').length,2)
})
