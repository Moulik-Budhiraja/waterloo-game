import test from 'node:test'
import assert from 'node:assert/strict'
import {capacity} from '../tools/things/inventory-and-ownership/cases.mjs'
import {accepts,createInventory,itemId,profiles,volume,bin,walletId} from '../src/things/inventory-and-ownership/index.ts'
import town from '../public/assets/population.json' with {type:'json'}

const floor={anchor:'P',offsite:true},id=itemId('fixture','bag')
const batch={units:[{key:'bag',def:profiles.satchel,place:floor,owner:'player'}]}
function setup(){
  const s=createInventory()
  s.register('fixture',1,batch)
  return s
}
function plan(s,changes=[{id,kind:'hold'}]){
  const q={changes,actor:'player',minute:1,producer:'fixture',serial:s.serial('fixture'),expected:{}}
  const p=s.preview(q)
  assert.equal(p.status,'valid',p.reason)
  return {...q,expected:p.expected}
}
test('all compartment, grip, occupancy and race cases',()=>capacity(createInventory,profiles))
test('safe integer products and sums',()=>{
  const max=Number.MAX_SAFE_INTEGER
  assert.equal(volume([1,1,max]),max)
  assert.throws(()=>volume([2,1,max]))
  for(const mass of [max-1,max]){
    const s=createInventory()
    const def={kind:'shell',size:[1,1,1],mass:1,bins:{main:bin([1,1,1],max,1)}}
    const add=()=>s.register('fixture',1,{units:[{key:'bag',def,place:floor,owner:'player'},
      {key:'inner',def:{kind:'load',size:[1,1,1],mass},place:{parent:id,slot:'main'},owner:'player'}]})
    if(mass===max)assert.throws(add)
    else {add();assert.equal(s.get(id).gross,max)}
  }
})
test('journal replay, corruption, conflict, stale ancestors and immutable reads',()=>{
  const s=setup(),q=plan(s)
  const first=s.get(id)
  assert.throws(()=>first.place.anchor='changed')
  assert.equal(s.get(id),first)
  assert.equal(s.commit(q).status,'committed')
  assert.equal(s.commit(q).status,'duplicate')
  assert.equal(s.commit({...q,minute:2}).reason,'conflict')
  assert.equal(s.commit({...q,serial:3}).reason,'gap')
  assert.equal(s.commit({...q,serial:2}).reason,'stale')
  const restored=createInventory(s.save())
  assert.deepEqual(restored.get(id),s.get(id));assert.equal(restored.selection('player'),id)
  for(const edit of [q=>q.serial++,q=>q.expected={},q=>q.changes[0].id='bad',q=>q.minute=-1]){
    const bad=structuredClone(s.save());edit(bad.entries[1].request);assert.equal(accepts(bad),false)
  }
})
test('town wallet identity and duplicate adoption across durable replay',()=>{
  const s=createInventory(),people=town.people.map(p=>p.id)
  const batch={people,marks:['["p0001",1]'],items:[{id:'["wallet","p0001"]',owner:'p0001',holder:'p0002',revision:1,permitted:['p0001']}]}
  assert(s.adopt(batch));assert(!s.adopt(batch))
  const t=createInventory(s.save());assert(!t.adopt(batch))
  assert.equal(t.audit().count,2493);assert.equal(t.audit().marks,1)
  assert.equal(t.get(walletId('p0001')).holder,'p0002')
})
test('publication order, removal, throwing listener, suspension and stale service',()=>{
  const c=new AbortController(),seen=[]
  const s=createInventory(undefined,()=>seen.push('checkpoint'),c.signal)
  s.register('fixture',1,batch);seen.length=0
  const q=plan(s)
  s.subscribe({},()=>{remove();seen.push(s.commit(q).reason);throw Error()})
  const remove=s.subscribe({},()=>seen.push('removed'))
  s.subscribe({object:id},()=>seen.push(s.selection('player')))
  s.pause(true);assert.equal(s.commit(q).reason,'busy');s.pause(false)
  s.commit(q);assert.deepEqual(seen,['checkpoint','busy',id])
  c.abort();assert.throws(()=>s.get(id),{name:'AbortError'})
})
test('retirement survives replay and prevents source reissue',()=>{
  const s=setup()
  assert.equal(s.commit(plan(s,[{kind:'retire',cause:'broken',id}])).status,'committed')
  const t=createInventory(s.save())
  assert.equal(t.get(id),undefined)
  assert.throws(()=>t.register('fixture',2,batch))
  assert.equal(t.history(id).length,1)
})
test('selected use runs once and falls back to fists on drop',()=>{
  const s=createInventory(),seen=[]
  const def={...profiles.satchel,use:'fixture'}
  s.register('fixture',1,{units:[{...batch.units[0],def}]})
  s.bindUse('fixture',k=>seen.push(k))
  const click=()=>s.dispatch('player',()=>seen.push('fists'))
  click()
  s.commit(plan(s));click()
  s.commit(plan(s,[{id,kind:'drop',place:floor}]));click()
  assert.deepEqual(seen,['fists',id,'fists'])
})
test('rejected shrinking store preserves both the enclosing path and the source revision',()=>{
  const s=setup()
  const unit={key:'card',def:profiles.card,owner:'player',place:{parent:id,slot:'main'}}
  s.register('fixture',2,{units:[unit]})
  const before=s.save()
  const def={...profiles.satchel,bins:{main:bin([1,1,1],1,1)}}
  assert.throws(()=>s.register('fixture',3,{units:[{...batch.units[0],def}]}))
  assert.deepEqual(s.save(),before)
  assert(s.register('fixture',3,batch))
  assert.deepEqual(s.get(itemId('fixture','card')).path,[id])
})

test('recovering a container clears only its case on enclosed property of the same owner',()=>{
  const s=createInventory(),child=k=>itemId('fixture',k),inBag={parent:id,slot:'main'}
  const wallet=child('wallet'),card=child('card'),other=child('other'),removed=child('removed')
  const own=(key,place,owner='resident',def=profiles.card)=>({key,place,owner,def})
  s.register('fixture',1,{units:[
    own('bag',floor,'resident',profiles.satchel),own('wallet',inBag,'resident',profiles.wallet),
    own('card',{parent:wallet,slot:'insert'}),own('other',inBag,'someone-else'),own('removed',inBag)
  ]})
  function act(change){assert.equal(s.commit(plan(s,[change])).status,'committed')}
  act({id:card,kind:'take',case:'prior',location:'counter',place:{actor:'player',slot:'right'}})
  act({id:card,kind:'stow',place:{parent:wallet,slot:'insert'}})
  act({id,kind:'take',case:'bag',location:'counter',place:{actor:'player',slot:'left'}})
  act({id:removed,kind:'move',place:{actor:'player',slot:'right'}})
  act({id,kind:'recover',case:'bag',place:{actor:'resident',slot:'left'}})
  for(const i of [s,createInventory(s.save())]){
    assert.equal(i.view('resident',wallet).stolen,false)
    assert.deepEqual(i.get(card).thefts,['prior'])
    assert.deepEqual(i.get(other).thefts,['bag'])
    assert.deepEqual(i.get(removed).thefts,['bag'])
    assert.equal(i.get(removed).holder,'player')
    assert.deepEqual(i.history(card).filter(e=>e.victims[card]).map(e=>e.victims[card]),['resident','resident'])
  }
})
