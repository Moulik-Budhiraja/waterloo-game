import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createInventory,itemId,key,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

import {Life} from '../src/life.ts'
import {CityState} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {install} from '../src/things/inventory-and-ownership/live.ts'

const pack=itemId('city-property','pack'),token=itemId('renison','token',1)
const vessel=n=>itemId('renison',key('vessel',n),1)
function world(saved,data={}){
  const s=createInventory(saved),api=adapters(s,()=>720)
  if(!saved)s.register('city-property',1,{units:[{key:'pack',owner:'player',def:profiles.pack,place:{actor:'player',slot:'back'}}]})
  const account={item:'renison-token',dirty:0}
  api.restoreMeal(account,data)
  return {s,account,stop:api.watchMealPack(account,()=>data),change(item){account.item=item;assert.ok(api.changeMeal(account))},
    reload:data=>world(JSON.parse(JSON.stringify(s.save())),data)}
}

test('Renison empty and returned vessels survive reload through a second exchange',()=>{
  let w=world()
  assert.equal(w.s.get(token).holder,'player')
  for(let n=0;n<2;n++){
    w.change('meal')
    w=w.reload({item:{type:'meal',left:2,exchange:true}})
    assert.deepEqual(w.account,{item:'meal',dirty:n})
    w.change('renison-empty')
    w=w.reload()
    assert.deepEqual(w.account,{item:'renison-empty',dirty:n})
    assert.equal(w.s.get(token).holder,null)
    assert.deepEqual(w.s.get(vessel(n)).place,{parent:pack,slot:'main'})
    w.account.dirty++;w.change('renison-token')
    w=w.reload()
    assert.deepEqual(w.account,{item:'renison-token',dirty:n+1})
    assert.equal(w.s.get(token).holder,'player')
    for(let i=0;i<=n;i++)assert.equal(w.s.get(vessel(i)).place.anchor,'dish-return')
  }
})

async function cityFixture(){
  const {CityState}=await import('../src/city-state.ts')
  const {bindCity}=await import('../src/things/inventory-and-ownership/city.ts')
  let saved=null
  const store={getItem:()=>saved,setItem:(_,value)=>{saved=value}}
  return function load(snapshot,life){
    const city=new CityState(store),s=createInventory(snapshot),api=adapters(s,()=>720)
    bindCity(city,s,()=>720,n=>'citizen/'+n)
    const account=city.returns=life?.returns??{item:'renison-token',dirty:0}
    if(life)life.looseMeal=()=>api.looseMeal(city.data)
    api.restoreMeal(account,city.data)
    account.changed=()=>assert.ok(api.changeMeal(account))
    api.watchMealPack(account,()=>city.data)
    return {city,s,account,api}
  }
}

for(const courier of [false,true])test(`Renison ${courier?'courier delivery':'gift'} leaves the numbered empty, not a new token, before and after reload`,async()=>{
  const load=await cityFixture()
  const {city,s,account}=load(),recipient={id:1,x:1,z:2,place:'Quad'}
  if(courier)assert.ok(city.order(recipient))
  assert.ok(city.purchase('meal'))
  const item=city.data.item,food=city.data.property.food
  item.exchange=true
  assert.ok(city.property.equip(true))
  account.item='meal';account.changed()
  if(courier)wear(s,false)
  assert.ok(courier?city.handoff(recipient.id):city.share(recipient.id,item,undefined))
  assert.equal(city.data.item,undefined)
  assert.equal(s.get(food).holder,'citizen/1')
  assert.equal(s.get(vessel(0)).def.condition,'renison-empty')
  if(courier){
    assert.equal(account.item,'none')
    assert.equal(s.get(vessel(0)).holder,null)
    wear(s,true)
  }
  const check=(a,inv)=>{
    assert.equal(a.item,'renison-empty');assert.equal(a.dirty,0)
    assert.equal(inv.get(token).holder,null)
    assert.deepEqual(inv.get(vessel(0)).place,{parent:pack,slot:'main'})
  }
  check(account,s)
  const back=load(JSON.parse(JSON.stringify(s.save())))
  check(back.account,back.s)
  back.account.dirty++;back.account.item='renison-token';back.account.changed()
  assert.equal(back.s.get(vessel(0)).place.anchor,'dish-return')
  assert.equal(back.s.get(token).holder,'player')
})

function dropMeal({city,account}){
  assert.ok(city.purchase('meal'))
  const id=city.data.property.food
  city.data.item.exchange=true
  assert.ok(city.property.equip(true))
  account.item='meal';account.changed()
  assert.ok(city.property.dropOrder(id,{anchor:key('loose',id),city:'Waterloo',room:'exterior',level:0,xyz:[0,0,0],q:[0,0,0,1]}))
  return id
}

for(const dropped of [false,true])test(`loose Renison meal stays outstanding across reload with pack ${dropped?'dropped':'worn'}`,async()=>{
  const {Life}=await import('../src/life.ts')
  const load=await cityFixture(),w=load(),id=dropMeal(w)
  if(dropped)wear(w.s,false)
  const life=new Life(),{city,s,account}=load(JSON.parse(JSON.stringify(w.s.save())),life)
  if(dropped){
    assert.equal(account.item,'none')
    wear(s,true)
  }
  assert.equal(account.item,'meal')
  assert.equal(s.get(vessel(0)).def.condition,'meal')
  assert.equal(s.get(token).holder,null)
  function bite(){
    life.motion='eat';life.started=0
    life.step(0,{elapsed:2},{forward:0,right:0,jump:false},{yaw:0},{},()=>{})
  }
  // Even another meal can be eaten while the exchange serving is on the ground.
  life.product='meal';life.portions=1
  bite()
  assert.equal(life.product,undefined)
  assert.equal(account.item,'meal')
  assert.equal(s.get(vessel(0)).def.condition,'meal')
  assert.ok(city.property.recoverOrder(id,s.get(id).revision))
  assert.equal(city.data.item.exchange,true)
  assert.equal(city.data.item.left,4)
  life.product=city.data.item.type;life.portions=city.data.item.left
  for(let left=3;left>=0;left--){
    bite()
    assert.equal(life.portions,left)
    assert.equal(account.item,left?'meal':'renison-empty')
  }
  assert.equal(s.get(vessel(0)).def.condition,'renison-empty')
  assert.equal(s.get(token).holder,null)
  account.dirty++;account.item='renison-token';account.changed()
  assert.equal(s.get(vessel(0)).place.anchor,'dish-return')
  assert.equal(s.get(token).holder,'player')
})

test('unrelated or stale loose food cannot keep a spent Renison vessel full',async()=>{
  const load=await cityFixture(),w=load(),id=dropMeal(w)
  const item=w.city.data.property.looseFood[id]
  for(const [unit,entry] of [[id,{...item,exchange:false}],[id,{...item,type:'drink'}],
    [id,{...item,left:0}],[id,{...item,left:2}],['missing',item]]){
    const api=adapters(createInventory(structuredClone(w.s.save())),()=>720),account={item:'meal',dirty:0}
    api.restoreMeal(account,{property:{looseFood:{[unit]:entry}}})
    assert.equal(account.item,'renison-empty')
  }
  assert.ok(w.city.property.recoverOrder(id,w.s.get(id).revision))
  assert.equal(w.api.looseMeal({property:{looseFood:{[id]:item}}}),false)
})

test('Renison reload reconciles a token previously restored alongside an unreturned vessel',()=>{
  const w=world()
  w.change('meal');w.change('renison-empty')
  w.change('renison-token') // Former startup projected the default without a handoff.
  assert.equal(w.s.get(token).holder,'player')
  assert.equal(w.s.get(vessel(0)).holder,'player')
  const back=w.reload()
  assert.deepEqual(back.account,{item:'renison-empty',dirty:0})
  assert.equal(back.s.get(token).holder,null)
  assert.equal(back.s.get(vessel(0)).holder,'player')
  back.account.dirty++;back.change('renison-token')
  const returned=back.reload()
  assert.deepEqual(returned.account,{item:'renison-token',dirty:1})
  assert.equal(returned.s.get(vessel(0)).place.anchor,'dish-return')
  assert.deepEqual(returned.s.byProvider('renison').filter(v=>v.holder==='player').map(v=>v.id),[token])
})

function wear(s,worn){
  const change=worn?{kind:'move',holder:null,place:{actor:'player',slot:'back'}}:
    {kind:'drop',holder:'player',place:{anchor:'floor',offsite:true}}
  const q={producer:'city-property',actor:'player',minute:720,serial:s.serial('city-property'),expected:{},
    changes:[{id:pack,...change}]}
  const plan=s.preview(q)
  assert.equal(plan.status,'valid',plan.reason)
  assert.equal(s.commit({...q,expected:plan.expected}).status,'committed')
}

for(const item of ['renison-token','renison-empty'])test(`pack possession controls ${item} before and after reload`,()=>{
  const w=world()
  if(item==='renison-empty'){
    w.change('meal')
    wear(w.s,false);assert.equal(w.account.item,'meal')
    wear(w.s,true);assert.equal(w.account.item,'meal')
    w.change(item)
  }
  const id=item==='renison-empty'?vessel(0):token
  wear(w.s,false)
  assert.equal(w.s.get(id).holder,null)
  assert.equal(w.account.item,'none')
  const back=w.reload()
  assert.equal(back.account.item,'none')
  const before=back.s.audit().sequence
  wear(back.s,true)
  assert.equal(back.s.get(id).holder,'player')
  assert.deepEqual(back.account,{item,dirty:0})
  assert.equal(back.s.audit().sequence,before+1)
  back.stop()
  wear(back.s,false)
  assert.equal(back.account.item,item)
})

test('finishing a meal with the pack dropped leaves the empty inaccessible until pickup',()=>{
  const w=world()
  w.change('meal');wear(w.s,false)
  assert.equal(w.account.item,'meal')
  w.change('renison-empty')
  const empty=w.s.get(vessel(0))
  assert.equal(empty.def.condition,'renison-empty')
  assert.equal(empty.place.parent,pack)
  assert.equal(empty.holder,null)
  assert.equal(w.account.item,'none')
  wear(w.s,true)
  assert.equal(w.s.get(vessel(0)).holder,'player')
  assert.deepEqual(w.account,{item:'renison-empty',dirty:0})
})

test('reclaiming a dropped meal after reload uses the remaining city serving at pickup',()=>{
  const w=world()
  w.change('meal');wear(w.s,false)
  for(const spent of [false,true]){
    const data={item:{type:'meal',left:2,exchange:true}}
    const back=w.reload(data)
    assert.equal(back.account.item,'none')
    if(spent)delete data.item
    const before=back.s.audit().sequence
    wear(back.s,true)
    assert.equal(back.s.audit().sequence,before+1)
    assert.equal(back.s.get(vessel(0)).holder,'player')
    assert.equal(back.s.get(vessel(0)).def.condition,'meal')
    assert.deepEqual(back.account,{item:spent?'renison-empty':'meal',dirty:0})
  }
})

test('Renison reload does not revive spent food or take a vessel from a dropped pack',()=>{
  const w=world()
  w.change('meal')
  const empty=w.reload()
  assert.equal(empty.account.item,'renison-empty')
  wear(empty.s,false)
  const back=empty.reload()
  assert.equal(back.account.item,'none')
  assert.equal(back.s.get(vessel(0)).holder,null)
  assert.equal(back.s.get(vessel(0)).place.parent,pack)
  assert.equal(back.s.get(token).holder,null)
})

test('a legacy duplicate in a dropped pack is gone when the pack is reclaimed',()=>{
  const w=world()
  w.change('meal');w.change('renison-empty');w.change('renison-token')
  wear(w.s,false)
  const back=w.reload()
  assert.equal(back.account.item,'none')
  assert.equal(back.s.get(vessel(0)).place.parent,pack)
  wear(back.s,true)
  assert.deepEqual(back.account,{item:'renison-empty',dirty:0})
  assert.deepEqual(back.s.byProvider('renison').filter(v=>v.holder==='player').map(v=>v.id),[vessel(0)])
  back.account.dirty++;back.change('renison-token')
  assert.equal(back.s.get(token).holder,'player')
  assert.equal(back.s.get(vessel(0)).place.anchor,'dish-return')
})

function lunch(mass){
  const life=new Life(),s=createInventory()
  let saved
  const state=new CityState({getItem:()=>saved,setItem:(_,text)=>saved=text})
  const binding=bindCity(state,s,()=>720,String)
  binding.handling.fit=()=>true
  install({city:{life,state},people:{selected:[],encounters:{}},onCleanup(){}},s,{minute:()=>720,resolve:()=>undefined})
  s.register('supplies',1,{units:[{key:'load',owner:'player',place:{parent:pack,slot:'main'},
    def:{kind:'books',mass,size:[200,100,75]}}]})
  life.takeawayOpen=()=>true
  life.charge=(type,q)=>state.purchase(type,false,true,q)
  state.food={order(item,price,apply,collect){
    item.exchange=true
    return binding.order(item,price,apply,false,collect)
  }}
  const buy=()=>life.receiveProduct({renisonLunch:true,product:'meal'},{elapsed:1},{})
  return {s,life,state,data:state.data,buy,reload:()=>world(s.save(),JSON.parse(saved??'{}'))}
}

test('Renison refuses the meal before charging when the vessel would overload the pack',()=>{
  const {s,life,data,buy,reload}=lunch(9500)
  const before=s.save()
  assert.equal(buy(),false)
  assert.equal(data.cash,45)
  assert.equal(data.item,undefined)
  assert.equal(data.property.food,undefined)
  assert.equal(life.product,undefined)
  assert.equal(life.returns.item,'renison-token')
  assert.deepEqual(s.save(),before)
  const back=reload()
  assert.equal(back.account.item,'renison-token')
  assert.equal(back.s.get(token).holder,'player')
  assert.equal(back.s.get(vessel(0)),undefined)
})

test('the token frees enough space for an exact-fit vessel and the meal survives reload',()=>{
  const {s,life,data,buy,reload}=lunch(9350)
  assert.equal(buy(),true)
  assert.equal(data.cash,34)
  assert.equal(life.returns.item,'meal')
  assert.equal(s.get(pack).loads.main.remaining,0)
  const back=reload()
  assert.equal(back.account.item,'meal')
  assert.equal(back.s.get(token).holder,null)
  assert.equal(back.s.get(vessel(0)).holder,'player')
  back.change('renison-empty')
  assert.equal(back.account.item,'renison-empty')
})

test('a previously paid meal that still cannot fit leaves the actual token usable on reload',()=>{
  const {s}=lunch(9500)
  const back=world(s.save(),{item:{type:'meal',left:2,exchange:true}})
  assert.equal(back.account.item,'renison-token')
  assert.equal(back.s.get(token).holder,'player')
  assert.equal(back.s.get(vessel(0)),undefined)
})

test('the held serving and vessel must fit the total carried weight together',()=>{
  const {s,data,buy}=lunch(9000)
  s.register('gear',1,{units:[{key:'tool',owner:'player',place:{actor:'player',slot:'belt'},
    def:{kind:'tool',mass:4200,socket:'belt',size:[200,100,75]}}]})
  assert.ok(s.load('player').gross+650<=20000)
  assert.ok(s.load('player').gross+650+650-5>20000)
  assert.equal(buy(),false)
  assert.equal(data.cash,45)
  assert.equal(s.get(token).holder,'player')
  assert.equal(s.get(vessel(0)),undefined)
})

test('phone Take exchanges the Renison token before the packed order is unpacked or reloaded',()=>{
  const {s,life,state,data,reload}=lunch(1000)
  // The phone uses a packed, stolen order and never calls Life.receiveProduct.
  assert.ok(state.purchase('meal',true,false,{renisonLunch:true,product:'meal'}))
  assert.equal(data.cash,45)
  assert.equal(data.item.exchange,true)
  assert.equal(s.get(data.property.food).place.parent,pack)
  assert.equal(life.returns.item,'meal')
  assert.equal(s.get(token).holder,null)
  assert.equal(s.get(vessel(0)).holder,'player')
  assert.ok(state.property.equip(true))
  const back=reload()
  assert.equal(back.account.item,'meal')
  assert.equal(back.s.get(token).holder,null)
  assert.deepEqual(back.s.byProvider('renison').filter(v=>v.holder==='player').map(v=>v.id),[vessel(0)])
})

test('a refused Renison charge leaves the token ready to exchange on retry',()=>{
  const {s,life,state,buy,data}=lunch(1000)
  state.money={post:()=>false,flush:()=>true}
  assert.equal(buy(),false)
  assert.equal(data.item,undefined)
  assert.equal(data.property.food,undefined)
  assert.equal(life.returns.item,'renison-token')
  assert.equal(s.get(token).holder,'player')
  assert.equal(s.get(vessel(0)),undefined)
  delete state.money
  assert.equal(buy(),true)
  assert.equal(data.cash,34)
  assert.equal(s.get(token).holder,null)
  assert.equal(s.get(vessel(0)).holder,'player')
})

for(const end of ['sharing','throwing','delivering'])test(`${end} a Renison meal leaves the same returnable vessel before and after reload`,()=>{
  const {s,life,state,data,buy,reload}=lunch(1000)
  const customer={id:42,x:0,z:0,place:'Arts Quad'}
  if(end==='delivering')assert.ok(state.order(customer))
  assert.ok(buy())
  if(end==='sharing')assert.ok(state.share(customer.id,data.item,undefined))
  if(end==='throwing')assert.ok(state.property.launch())
  if(end==='delivering'){
    state.money={post:()=>false,flush:()=>true}
    assert.equal(state.handoff(customer.id),false)
    assert.equal(life.returns.item,'meal')
    assert.equal(s.get(vessel(0)).def.condition,'meal')
    delete state.money
    assert.ok(state.handoff(customer.id))
  }
  assert.equal(data.item,undefined)
  const back=reload()
  assert.equal(back.account.item,'renison-empty')
  assert.equal(life.returns.item,back.account.item)
  assert.equal(s.get(token).holder,null)
  assert.equal(s.get(vessel(0)).def.condition,'renison-empty')
})
