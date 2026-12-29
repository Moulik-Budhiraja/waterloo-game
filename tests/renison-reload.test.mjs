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
  return {s,account,change(item){account.item=item;assert.ok(api.meal(account))},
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

test('Renison reload does not revive spent food or take a vessel from a dropped pack',()=>{
  const w=world()
  w.change('meal')
  const empty=w.reload()
  assert.equal(empty.account.item,'renison-empty')
  const q={producer:'city-property',actor:'player',minute:720,serial:empty.s.serial('city-property'),expected:{},
    changes:[{kind:'drop',id:pack,place:{anchor:'floor',offsite:true}}]}
  const plan=empty.s.preview(q)
  assert.equal(plan.status,'valid')
  assert.equal(empty.s.commit({...q,expected:plan.expected}).status,'committed')
  const back=empty.reload()
  assert.equal(back.account.item,'none')
  assert.equal(back.s.get(vessel(0)).holder,null)
  assert.equal(back.s.get(vessel(0)).place.parent,pack)
  assert.equal(back.s.get(token).holder,null)
})
