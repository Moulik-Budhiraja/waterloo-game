import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {bindCity} from '../inventory-and-ownership/city.ts'
import {Bindings,sampleBody} from '../character-animation/rig.ts'
import {Grips} from './index.ts'
import {orderProfile} from './orders.ts'

const player='player',pack=itemId('city-property','pack')
const ground=id=>({anchor:key('loose',id),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]})
function setup(data={keys:[],taken:[],cash:45},journal){
  const s=createInventory(journal),city={data,save(){return this.property.save(()=>true)}}
  const binding=bindCity(city,s,()=>780,n=>'customer/'+n)
  binding.handling.fit=()=>true
  const buy=(held=true,accept=true)=>{
    const item={type:'drink',left:3}
    return binding.order(item,2,()=>{
      if(!accept)return false
      data.cash-=2;data.item=item
      return city.save()
    },false,held)
  }
  return {s,binding,buy,data,city,book:data.property}
}
test('counter refuses before payment, then sells once into the buyer hand',()=>{
  const {s,binding,buy,data,book}=setup()
  binding.handling.fit=()=>false
  assert(!buy())
  binding.handling.fit=()=>true
  assert(!buy(true,false))
  assert.equal(book.receipts.length,0)
  assert.equal(data.cash,45)
  assert(buy())
  assert(!buy())
  const id=book.food
  assert.equal(data.cash,43)
  assert.equal(s.selection(player),id)
  assert.equal(s.get(id).holder,player)
  assert.equal(s.get(id).owner,player)
  assert.deepEqual(book.receipts[0].changes.map(c=>c.kind),['issue','sell'])
  assert.equal(book.receipts[0].sale.buyer,player)
  assert.equal(book.receipts[0].sale.cents,200)
  assert.equal(s.selection('food-counter'),'fists')
  let punches=0
  s.dispatch(player,()=>punches++)
  assert.equal(punches,0)
  assert(binding.equip(false))
  assert(binding.equip(false))
  assert.equal(book.receipts.length,2)
  assert.equal(s.get(id).grip,0)
  assert.equal(s.get(id).place.parent,pack)
  s.dispatch(player,()=>punches++)
  assert.equal(punches,1)
  assert(binding.equip(true))
  assert.equal(s.get(id).grip,1)
})
test('drop preserves portions and title, rejects stale recovery and restores the original order once',()=>{
  const {s,buy,binding,city,data,book}=setup()
  assert(buy())
  const id=book.food,item=data.item
  item.left--
  city.save()
  assert(binding.dropOrder(id,ground(id)))
  city.save()
  assert.equal(data.item,undefined)
  assert.equal(book.food,undefined)
  assert.equal(book.looseFood[id],item)
  assert.equal(s.get(id).owner,player)
  assert.equal(s.get(id).def.portions,2)
  const next=setup(structuredClone(data),s.save()),revision=next.s.get(id).revision
  assert(!next.binding.recoverOrder(id,revision-1))
  assert(next.binding.recoverOrder(id,revision))
  assert(!next.binding.recoverOrder(id,revision))
  assert.equal(next.data.cash,43)
  assert.equal(next.data.item.left,2)
  assert.equal(next.s.selection(player),id)
  assert.equal(next.book.food,id)
  assert.equal(next.book.looseFood[id],undefined)
})
test('a dropped pack is inaccessible to purchases, children stay inside, and an occupied order blocks recovery',()=>{
  const {s,buy,binding,data,book}=setup()
  assert(buy())
  const id=book.food
  assert(binding.dropOrder(id,ground(id)))
  const phone=itemId('city-property','original')
  const move=(serial,changes)=>{
    const request={actor:player,producer:'test',serial,minute:780,expected:{},changes}
    const plan=s.preview(request)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(s.commit({...request,expected:plan.expected}).status,'committed')
  }
  move(1,[{id:phone,kind:'stow',place:{parent:pack,slot:'main'}}])
  move(2,[{id:pack,kind:'drop',holder:player,place:ground(pack)}])
  assert.equal(s.get(phone).place.parent,pack)
  assert.equal(s.get(phone).holder,null)
  assert(!binding.storage())
  assert(!buy(false))
  assert.equal(data.cash,43)
  assert(buy())
  assert(!binding.equip(false))
  assert(!binding.recoverOrder(id,s.get(id).revision))
  assert.equal(s.get(book.food).grip,1)
  assert.equal(s.byProvider('city-property').filter(u=>u.def.kind==='pack').length,1)
})
test('all Life products preflight with the student body without mutating either arm',async t=>{
  const bytes=await readFile('public/assets/student.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const bindings=new Bindings(),body=bindings.attach('student',1,scene,37)
  sampleBody(body,0)
  const service=new Grips(createInventory())
  t.after(()=>{service.dispose();bindings.releaseBody(body)})
  const kinds=['coffee','tea','drink','meal','cone','burger','pizza','snack','bowl','rocks','sticks','half']
  service.register('life',1,kinds.map(orderProfile))
  const pose=()=>Object.values(body.bones).map(b=>b.quaternion.toArray())
  const before=pose()
  for(const kind of kinds){
    const req={actor:player,body,generation:1,token:'life',time:0,owner:'life',stance:'walk',level:'0',revision:0,
      unit:'next',partRevision:1,profileRevision:1,mode:'held',side:'R',variant:'life',sweep:()=>undefined}
    assert(service.canIssue(req,kind),kind)
    assert(!service.canIssue({...req,sweep:()=>({part:'wall',fraction:.5})},kind),kind)
    assert.deepEqual(pose(),before)
  }
})

test('Lester ground, hand and retry keep one book stack at the measured floor',async()=>{
  const {adapters}=await import('../inventory-and-ownership/providers.ts')
  const {start}=await import('../../household.ts')
  const s=createInventory(),api=adapters(s,()=>780),id=itemId('lester','books',1)
  const state=start({year:2026,month:10,day:6,dayOfWeek:2,minute:780})
  state.ground={x:4,z:5}
  assert(api.books(state,1.5))
  assert.deepEqual(s.get(id).place.xyz,[4,1.503,5])
  state.ground=null
  state.inventory.books=player
  assert(api.books(state))
  assert.equal(s.get(id).grip,2)
  state.inventory.books='p0003'
  state.ground={x:6,z:7}
  assert(api.books(state,1.75))
  const before=s.get(id)
  assert(api.books(state,1.75))
  assert.equal(s.get(id).revision,before.revision)
  assert.equal(s.byProvider('lester').length,1)
  assert.deepEqual(s.get(id).place.xyz,[6,1.753,7])
  assert.equal(s.get(id).owner,'h0002')
})

test('a lead end can drop without changing the dog or Mina’s right to recover it',async()=>{
  const {adapters}=await import('../inventory-and-ownership/providers.ts')
  const {household,advance,interrupt}=await import('../../care.ts')
  const s=createInventory(),api=adapters(s,()=>780),id=itemId('oak','lead/0',1),dog=itemId('oak','pet/0',1)
  const state=household()
  state.phase='walking';state.pets[0].handler=player
  assert(api.care(state))
  const owner=s.get(dog).owner
  assert.equal(s.get(id).place.slot,'left')
  state.end=[.1,1.25,.8]
  interrupt(state)
  assert(api.care(state))
  assert.deepEqual(s.get(id).place.xyz,state.end)
  assert.equal(s.get(dog).owner,owner)
  assert.equal(s.get(dog).def.kind,'dog')
  advance(state,1.6,[0,1,2,3,4,5],false,true)
  assert.equal(state.phase,'covered')
  assert.equal(state.end,undefined)
  assert(api.care(state))
  assert.equal(s.get(id).holder,owner)
  assert.equal(s.get(id).grip,0)
  assert.equal(s.get(dog).owner,owner)
})

import {municipality} from './municipality.ts'
import {kitchener} from './boundary.ts'
import {ring} from '../placement-data/spatial.ts'
import {space} from './impact.ts'
test('both cities retain real jurisdiction, indoor level and original unit across recovery',()=>{
  for(const [x,z] of [[45.899,42.648],[266.888,-260.069],[285.383,814.279]])
    assert.equal(municipality(x,z),'Waterloo')
  for(let x=-2000;x<12000;x+=500)for(let z=-2000;z<15000;z+=500)
    assert.equal(municipality(x,z),ring(kitchener,[100*x,100*z])>0?'Kitchener':'Waterloo')
  const [bx,bz]=kitchener[0]
  assert.equal(municipality(bx/100,bz/100),'Waterloo')
  const player={x:4012,z:2026}
  const here=space({player,physics:{current:{b:{ref:'fixture'}}},rooms:{active:{level:3}}})
  assert.deepEqual(here,{city:'Kitchener',room:'fixture',level:3})
  const {s,binding,book,buy}=setup()
  assert(buy())
  const id=book.food
  assert(binding.dropOrder(id,{...ground(id),...here,xyz:[player.x,12,player.z]}))
  assert.equal(s.get(id).place.city,here.city)
  assert(binding.recoverOrder(id,s.get(id).revision))
  assert.equal(book.food,id)
})

import {assignments} from './assignments.ts'
test('idle carriers use subscription snapshots, including newly issued units and load changes',()=>{
  const {s,buy,binding,book}=setup()
  let stop
  const before=s.audit().subscriptions
  const live=assignments(s,fn=>{stop=fn})
  const read=s.get
  let visits=0
  s.get=id=>{visits++;return read(id)}
  assert.equal(live.get(pack),read(pack))
  assert.equal(visits,0)
  assert(buy())
  const id=book.food
  assert.equal(live.get(id),read(id))
  assert(binding.equip(false))
  assert.equal(live.get(pack),read(pack))
  assert.equal(live.get(id).place.parent,pack)
  assert(binding.equip(true))
  assert(binding.dropOrder(id,ground(id)))
  visits=0
  assert.equal(live.get(id).holder,null)
  assert.equal(live.get(pack),read(pack))
  assert.equal(visits,0)
  stop()
  assert.equal(s.audit().subscriptions,before)
})
