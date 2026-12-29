import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {satchels} from '../src/things/inventory-and-ownership/live.ts'
import {FoodItems} from '../src/things/food-and-drink-items/index.ts'
import {install} from '../src/things/food-and-drink-items/live.ts'

const customer={id:7,x:45,z:43,place:'Arts Quad'},recipient='resident/7'
function setup(t,saved){
 let value=saved?.city
 const state=new CityState({getItem:()=>value,setItem:(_,v)=>value=v})
 const inventory=createInventory(saved?.inventory)
 const binding=bindCity(state,inventory,()=>780,()=>recipient)
 binding.handling.fit=()=>true
 const life={hands:{}},player={grounded:true,elapsed:0}
 const ctx={city:{state,life,drive:{},meals:new Map()},player,avatar:{body:{}},rooms:{},controls:{},
  physics:{blocked:()=>false},saved:saved?.food,checkpoint(){},onCleanup:fn=>t.after(fn),
  get:k=>({'inventory-and-ownership':inventory,'game-clock':{now:()=>({instant:0})},
   'resident-model':{resolve:()=>recipient},'save-state':{snapshot:()=>({status:'durable'})},
   'interaction-arbitration':{register:()=>()=>{}}})[k]}
 const live=install(ctx,new FoodItems(()=>assert.fail('no renderer needed')))
 const save=()=>structuredClone({city:value,inventory:inventory.save(),food:live.save()})
 return {state,inventory,life,player,live,save}
}

function lunch(t,bag){
 const a=setup(t),{state,inventory,life,player,live}=a
 if(bag)satchels(inventory,{},()=>780,()=>recipient).issue(customer.id)
 assert(state.purchase('drink',false,true))
 live.project()
 const bottle=state.data.property.food
 life.started=0
 player.elapsed=1.5
 assert(state.food.gesture().commit())
 assert(state.share(customer.id,state.data.item))
 assert.equal(state.remember(customer.id).lunchReceived,undefined)
 assert.equal(state.food.meal(customer.id,3,true).left,1)
 assert.equal(state.food.meal(customer.id,3,true).left,0)
 const empty=live.journal.readUnit(bottle).successor
 const b=setup(t,a.save())
 assert(b.state.order(customer))
 assert(b.state.purchase('meal',false,true))
 const meal=b.state.data.property.food
 return {...b,empty,meal}
}

for(const bag of [true,false])test('a customer '+(bag?'with':'without')+' a satchel can receive lunch after finishing leftovers',t=>{
 const b=lunch(t,bag),{meal,empty}=b
 assert(b.state.handoff(customer.id))
 assert.equal(b.state.handoff(customer.id),false)
 const c=setup(t,b.save())
 assert.equal(c.state.data.jobs,1)
 assert.equal(c.state.data.cash,51)
 assert.equal(c.inventory.get(meal).holder,recipient)
 assert.equal(c.inventory.get(meal).place.slot,'right')
 assert.equal(c.inventory.get(empty).holder,recipient)
 assert.equal(c.inventory.get(empty).gross,30)
 assert.equal(c.inventory.get(empty).place.slot,bag?'main':'left')
 assert.equal(c.live.journal.save().doses.length,3)
})

test('a full satchel preserves the empty, the player’s meal and the unpaid job',t=>{
 const b=lunch(t,true)
 const bag=b.inventory.held(recipient).find(x=>x.def.kind==='satchel')
 b.inventory.register('notebooks',1,{units:Array.from({length:8},(_,i)=>({
  key:String(i),owner:recipient,place:{parent:bag.id,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}
 }))})
 const before=b.save()
 assert.equal(b.state.handoff(customer.id),false)
 assert.deepEqual(b.save(),before)
 assert.equal(b.inventory.get(b.empty).place.slot,'right')
 assert.equal(b.state.data.property.food,b.meal)
 assert.equal(b.state.data.jobs,0)
})
