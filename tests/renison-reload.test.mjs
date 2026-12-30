import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory,itemId,key,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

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

for(const courier of [false,true])test(`Renison ${courier?'courier delivery':'gift'} leaves the numbered empty, not a new token, before and after reload`,async()=>{
  const {CityState}=await import('../src/city-state.ts')
  const {bindCity}=await import('../src/things/inventory-and-ownership/city.ts')
  let saved=null
  const store={getItem:()=>saved,setItem:(_,value)=>{saved=value}}
  function load(snapshot){
    const city=new CityState(store),s=createInventory(snapshot),api=adapters(s,()=>720)
    bindCity(city,s,()=>720,n=>'citizen/'+n)
    const account=city.returns={item:'renison-token',dirty:0}
    api.restoreMeal(account,city.data)
    account.changed=()=>assert.ok(api.changeMeal(account))
    api.watchMealPack(account,()=>city.data)
    return {city,s,account}
  }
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
