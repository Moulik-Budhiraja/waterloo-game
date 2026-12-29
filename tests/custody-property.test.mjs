import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {createInventory,itemId,key} from '../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {bindOrders} from '../src/things/held-props-and-grips/orders.ts'

const pack=itemId('city-property','pack'),phone=itemId('city-property','original')
const scene={index:12,pose:{x:57,z:-432},officer:{x:56,z:-432},trail:[],bag:false}

function setup(t,saved){
 let value=saved?.city
 const state=new CityState({getItem:()=>value,setItem:(_,v)=>value=v})
 const inventory=createInventory(saved?.inventory)
 const binding=bindCity(state,inventory,()=>780,n=>'resident/'+n)
 const life={hands:{}},activity={sync(owner,change){this.hands=change.hands}}
 bindOrders({city:{state,life,activity},onCleanup:fn=>t.after(fn)},inventory,{register:()=>()=>{},flight:()=>false})
 binding.handling.fit=()=>true
 return {state,inventory,binding,life,activity,save:()=>structuredClone({city:value,inventory:inventory.save()})}
}

for(const bag of ['full','dropped','available'])test('review returns the phone and drink when the pack is '+bag,t=>{
 const a=setup(t),{inventory,state}=a
 if(bag==='full')inventory.register('keys',1,{units:Array.from({length:12},(_,i)=>({
  key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'key',mass:20,size:[60,25,5]}
 }))})
 if(bag==='dropped'){
  const place={anchor:key('loose',pack),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}
  const q={actor:'player',producer:'drop',serial:1,minute:780,expected:{},changes:[{kind:'drop',id:pack,holder:'player',place}]}
  assert.equal(inventory.commit({...q,expected:inventory.preview(q).expected}).status,'committed')
 }
 assert(state.purchase('drink',false,true))
 const id=state.data.property.food
 state.data.item.left--
 assert(state.save())
 state.custody.start(scene)
 const b=setup(t,a.save())
 for(const unit of [phone,id])assert.equal(b.inventory.get(unit).sealedBy,'review')
 b.state.custody.advance(20)
 assert.equal(b.state.data.custody,undefined)
 assert(b.state.save(),'the end of review can be saved')
 assert(b.binding.online('phone'))
 assert.equal(b.inventory.get(id).holder,'player')
 assert.equal(b.inventory.get(id).def.portions,2)
 if(bag==='available'){
  assert.equal(b.inventory.get(id).place.parent,pack)
  assert.equal(b.life.product,undefined)
 }else{
  assert.equal(b.inventory.selection('player'),id)
  assert.equal(b.life.product,'drink')
  assert.equal(b.life.portions,2)
  assert.equal(b.activity.hands.kind,'food')
 }
 const c=setup(t,b.save())
 assert.equal(c.state.data.custody,undefined)
 assert.equal(c.inventory.get(id).holder,'player')
 assert.equal(c.inventory.get(pack).holder,bag==='dropped'?null:'player')
 assert(c.binding.online('phone'))
 assert(c.binding.equip(true))
})

test('release unlocks the phone and keeps the drink for Unpack when neither pack nor hand is available',t=>{
 const a=setup(t),{inventory,state}=a
 inventory.register('keys',1,{units:Array.from({length:12},(_,i)=>({
  key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'key',mass:20,size:[60,25,5]}
 }))})
 assert(state.purchase('drink',false,true))
 const id=state.data.property.food
 state.custody.start(scene)
 const b=setup(t,a.save())
 b.binding.handling.fit=()=>false
 b.state.custody.advance(20)
 assert.equal(b.state.data.custody,undefined)
 assert(b.state.save())
 assert(b.binding.online('phone'))
 assert.equal(b.inventory.get(id).sealedBy,undefined)
 assert.equal(b.inventory.get(id).place.anchor,'review')
 assert.equal(b.binding.canUnpack(),false)
 const c=setup(t,b.save())
 assert(c.binding.online('phone'))
 assert(c.binding.canUnpack())
 assert(c.binding.equip(true))
 assert.equal(c.inventory.selection('player'),id)
})
