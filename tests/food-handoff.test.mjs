import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId,key} from '../src/things/inventory-and-ownership/index.ts'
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
   'resident-model':{resolve:()=>recipient,minute:()=>780},'save-state':{snapshot:()=>({status:'durable'})},
   'interaction-arbitration':{register:()=>()=>{}}})[k]}
 const live=install(ctx,new FoodItems(()=>assert.fail('no renderer needed')))
 const save=()=>structuredClone({city:value,inventory:inventory.save(),food:live.save()})
 return {state,inventory,life,player,live,save,meals:ctx.city.meals,rooms:ctx.rooms}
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

for(const bag of [true,false])test('a customer '+(bag?'with':'without')+' a satchel can put aside leftovers that expired during an interruption',t=>{
 const a=setup(t)
 if(bag)satchels(a.inventory,{},()=>780,()=>recipient).issue(customer.id)
 assert(a.state.purchase('coffee',false,true))
 a.live.project()
 const cup=a.state.data.property.food
 a.life.started=0
 a.player.elapsed=1.5
 assert(a.state.food.gesture().commit())
 assert(a.state.share(customer.id,a.state.data.item))
 assert.equal(a.state.food.meal(customer.id,1,false).left,2)
 assert(a.live.journal.expose(cup,[{until:30*60000,celsius:21}]))
 const b=setup(t,a.save())
 assert(b.meals.has(customer.id))
 assert.equal(b.state.food.meal(customer.id,3,false).left,2,'paused while fleeing')
 assert.equal(b.state.food.meal(customer.id,3,true).left,0,'end the pose when back')
 assert.equal(b.live.journal.remaining(cup),undefined)
 const c=setup(t,b.save())
 assert.equal(c.meals.has(customer.id),false)
 assert.equal(c.live.journal.save().doses.length,1)
 assert.equal(c.live.journal.readUnit(cup).left,2)
 assert.equal(c.inventory.get(cup).holder,recipient)
 assert.equal(c.inventory.get(cup).place.slot,bag?'main':'left')
 assert(c.state.order(customer))
 assert(c.state.purchase('meal',false,true))
 assert(c.state.handoff(customer.id))
 assert.equal(c.state.data.jobs,1)
})

test('a customer can move their dirty plate to their free hand for another delivery',t=>{
 const a=setup(t)
 a.rooms.active={l:{b:{id:2100250005}},level:1}
 assert(a.state.purchase('meal',false,true,{x:425.371,y:0,z:-355.605}))
 a.live.project()
 const plate=a.state.data.property.food
 assert.equal(a.live.journal.readUnit(plate).key,'plate-1')
 a.life.started=0
 a.player.elapsed=1.5
 assert(a.state.food.gesture().commit())
 assert(a.state.share(customer.id,a.state.data.item))
 for(let i=2;i>=0;i--)assert.equal(a.state.food.meal(customer.id,3,true).left,i)
 const b=setup(t,a.save())
 assert.equal(b.live.journal.readUnit(plate).outcome,'dirty')
 assert.equal(b.inventory.get(plate).grip,2)
 assert(b.state.order(customer))
 assert(b.state.purchase('meal',false,true))
 const serving=b.state.data.property.food
 assert(b.state.handoff(customer.id))
 assert.equal(b.inventory.get(plate).holder,recipient)
 assert.equal(b.inventory.get(plate).place.slot,'left')
 const c=setup(t,b.save())
 assert.equal(c.live.journal.readUnit(plate).recipient,undefined)
 assert.equal(c.inventory.get(plate).gross,420)
 assert.equal(c.inventory.get(plate).grip,1)
 assert.equal(c.live.journal.readUnit(plate).outcome,'dirty')
 assert.equal(b.inventory.get(serving).place.slot,'right')
 assert.equal(b.state.data.jobs,1)
})

for(const legacy of [false,true])test('expired plated leftovers keep three portions but free the fork hand through '+(legacy?'legacy ':'')+'reload',t=>{
 const a=setup(t)
 a.rooms.active={l:{b:{id:2100250005}},level:1}
 assert(a.state.purchase('meal',false,true,{x:425.371,y:0,z:-355.605}))
 a.live.project()
 const plate=a.state.data.property.food
 a.life.started=0
 a.player.elapsed=1.5
 assert(a.state.food.gesture().commit())
 assert(a.state.share(customer.id,a.state.data.item))
 assert.equal(a.inventory.get(plate).grip,2)
 assert(a.live.journal.expose(plate,[{until:120*60000,celsius:21}]))
 assert.equal(a.state.food.meal(customer.id,3,true).left,0)
 const saved=a.save()
 if(legacy){
  // The former carry-at-side receipt retained the two-handed plate definition.
  const city=JSON.parse(saved.city)
  city.property.receipts.at(-1).changes[0].def.hands=2
  saved.inventory.entries.at(-1).request.changes[0].def.hands=2
  saved.city=JSON.stringify(city)
 }
 const b=setup(t,saved)
 assert.equal(b.inventory.get(plate).place.slot,'left')
 assert.equal(b.inventory.get(plate).grip,1)
 assert(b.state.order(customer))
 assert(b.state.purchase('meal',false,true))
 assert(b.state.handoff(customer.id))
 const c=setup(t,b.save())
 assert.equal(c.live.journal.readUnit(plate).left,3)
 assert.equal(c.inventory.get(plate).def.portions,3)
 assert.equal(c.live.journal.save().doses.length,1)
 assert.equal(c.inventory.get(plate).holder,recipient)
 assert.equal(c.state.data.jobs,1)
 assert.equal(c.state.data.cash,42)
 assert.equal(c.state.handoff(customer.id),false)
})

const pack=itemId('city-property','pack')
function move(inventory,change){
 const request={producer:'loose-prop',actor:'player',serial:inventory.serial('loose-prop'),
  minute:780,changes:[change],expected:{}}
 const plan=inventory.preview(request)
 assert.equal(plan.status,'valid')
 assert.equal(inventory.commit({...request,expected:plan.expected}).status,'committed')
}
function mealWithoutPack(t,full){
 const a=setup(t)
 if(full)a.inventory.register('notebooks',1,{units:Array.from({length:12},(_,n)=>({
  key:String(n),owner:'player',def:{kind:'notebook',size:[75,60,5],mass:40},place:{parent:pack,slot:'main'}
 }))})
 move(a.inventory,{id:pack,kind:'drop',holder:'player',place:{anchor:key('loose',pack),
  city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}})
 a.rooms.active={l:{b:{id:2100250005}},level:1}
 assert(a.state.purchase('meal',false,true,{x:425.371,y:0,z:-355.605}))
 const plate=a.state.data.property.food
 a.live.project()
 a.life.started=0
 a.player.elapsed=1.5
 for(let i=0;i<4;i++)assert(a.state.food.gesture().commit())
 assert.equal(a.live.journal.readUnit(plate).outcome,'dirty')
 assert.equal(a.inventory.get(plate).holder,'player')
 move(a.inventory,{id:pack,kind:'move',holder:null,place:{actor:'player',slot:'back'}})
 return {...a,plate}
}
for(const restart of [false,true])test('the recovered pack accepts the same dirty plate '+(restart?'on reload':'in play'),t=>{
 const a=mealWithoutPack(t,false)
 const b=restart?setup(t,a.save()):a
 b.live.journal.observe()
 const dish=b.inventory.get(a.plate)
 assert.deepEqual(dish.place,{parent:pack,slot:'main'})
 assert.equal(dish.gross,420)
 assert.equal(b.inventory.held('player').some(v=>v.grip),false)
 const c=setup(t,b.save())
 assert.equal(c.live.journal.save().doses.length,4)
 assert.equal(c.inventory.get(a.plate).revision,dish.revision)
 assert.equal(c.state.data.cash,34)
 assert(c.state.purchase('drink',false,true))
})
test('a full recovered pack leaves the dish intact and stows it once space opens',t=>{
 const a=mealWithoutPack(t,true),b=setup(t,a.save())
 assert.equal(b.inventory.get(a.plate).place.slot,'right')
 assert.equal(b.inventory.get(pack).loads.main.count,12)
 move(b.inventory,{id:itemId('notebooks','0'),kind:'move',holder:'player',place:{actor:'player',slot:'pocket1'}})
 b.live.journal.observe()
 assert.equal(b.inventory.get(a.plate).place.parent,pack)
 const c=setup(t,b.save())
 assert.equal(c.live.journal.save().doses.length,4)
 assert.equal(c.inventory.get(pack).loads.main.count,12)
 assert.equal(c.inventory.get(a.plate).gross,420)
 assert(c.state.purchase('drink',false,true))
})

async function deliveryMenu(state){
 const {registerHooks}=await import('node:module')
 const hook=registerHooks({load(url,context,next){
  return url.endsWith('.css')?{shortCircuit:true,source:'',format:'module'}:next(url,context)
 }})
 try{
  const {Connections}=await import('../src/connections.ts')
  let delivery
  const phone={state,destination:()=>customer.place,stops:[customer],remote:()=>true,show(h,l,choices){
   delivery=choices.find(c=>c[0]==='Food delivery')?.[1]
  },jobs:Connections.prototype.jobs}
  phone.jobs()
  return delivery
 }finally{hook.deregister()}
}
function finishDrink(a){
 assert(a.state.purchase('drink',false,true))
 a.live.project()
 const bottle=a.state.data.property.food
 a.life.started=0
 a.player.elapsed=1.5
 assert(a.state.food.gesture().commit())
 assert(a.state.share(customer.id,a.state.data.item))
 assert.equal(a.state.food.meal(customer.id,3,true).left,1)
 assert.equal(a.state.food.meal(customer.id,3,true).left,0)
 return a.live.journal.readUnit(bottle).successor
}
for(const plate of [false,true])test('two finished drinks leave room for a paid '+(plate?'plated ':'')+'delivery after reload',async t=>{
 const first=setup(t),one=finishDrink(first)
 const second=setup(t,first.save()),two=finishDrink(second)
 const a=setup(t,second.save())
 assert.equal(a.inventory.get(one).place.slot,'left')
 assert.equal(a.inventory.get(two).place.slot,'right')
 const before=a.save(),deliver=await deliveryMenu(a.state)
 assert.deepEqual(a.save(),before)
 assert(deliver)
 deliver()
 if(plate)a.rooms.active={l:{b:{id:2100250005}},level:1}
 assert(a.state.purchase('meal',false,true,plate?{x:425.371,y:0,z:-355.605}:undefined))
 const meal=a.state.data.property.food
 assert(a.state.handoff(customer.id))
 const b=setup(t,a.save())
 assert.equal(b.state.handoff(customer.id),false)
 assert.equal(b.state.data.jobs,1)
 assert.equal(b.state.data.cash,49)
 assert.equal(b.inventory.get(meal).grip,plate?2:1)
 assert.equal(b.inventory.get(meal).holder,recipient)
 assert.equal(b.live.journal.save().doses.length,6)
 const returns=b.inventory.at(key('food-returns',recipient)).map(v=>v.id)
 assert.deepEqual(returns.sort(),(plate?[one,two]:[two]).sort())
 for(const id of [one,two]){
  assert.equal(b.inventory.get(id).owner,recipient)
  assert.equal(b.inventory.get(id).gross,30)
  assert.equal(b.live.journal.active().filter(u=>u.id===id).length,1)
 }
})
test('a delivery offer is withheld or withdrawn when the recipient cannot free a hand',async t=>{
 const a=setup(t)
 satchels(a.inventory,{},()=>780,()=>recipient).issue(customer.id)
 finishDrink(a)
 const b=setup(t,a.save()),bag=b.inventory.held(recipient).find(x=>x.def.kind==='satchel')
 const stale=await deliveryMenu(b.state)
 assert(stale)
 b.inventory.register('notebooks',1,{units:Array.from({length:8},(_,i)=>({
  key:String(i),owner:recipient,place:{parent:bag.id,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}
 }))})
 const before=b.save()
 assert.equal(await deliveryMenu(b.state),undefined)
 stale()
 assert.equal(b.state.data.work,undefined)
 assert.deepEqual(b.save(),before)
})

test('returning the stolen satchel also returns the empty inside to its owner',t=>{
 const b=lunch(t,true)
 assert(b.state.handoff(customer.id))
 const bag=b.inventory.held(recipient).find(v=>v.def.kind==='satchel')
 const e={},point={id:customer.id,x:10,y:0,z:12,angle:0}
 satchels(b.inventory,e,()=>790,()=>recipient,()=>({city:'Waterloo',room:'exterior',level:0}),()=>true)
 assert(e.property('drop',point))
 assert(e.property('pickup',point))
 assert.equal(b.live.journal.view('player',b.empty).stolen,true)
 const c=setup(t,b.save()),after={}
 satchels(c.inventory,after,()=>791,()=>recipient,()=>({city:'Waterloo',room:'exterior',level:0}),()=>true)
 assert.equal(after.carrying,customer.id)
 assert(after.property('return',point))
 const d=setup(t,c.save())
 assert.equal(d.inventory.get(b.empty).place.parent,bag.id)
 assert.equal(d.inventory.get(b.empty).holder,recipient)
 assert.equal(d.live.journal.view(recipient,b.empty).stolen,false)
 assert.equal(d.inventory.get(b.empty).gross,30)
 assert.equal(d.inventory.history(b.empty).filter(e=>e.victims[b.empty]===recipient).length,1)
 assert.equal(d.state.data.cash,51)
 assert.equal(d.state.data.jobs,1)
})

test('a resident returns an empty to put aside an interrupted second drink that expired',async t=>{
 const first=setup(t),empty=finishDrink(first),a=setup(t,first.save())
 assert(a.state.purchase('coffee',false,true))
 a.live.project()
 const cup=a.state.data.property.food
 a.life.started=0
 a.player.elapsed=1.5
 assert(a.state.food.gesture().commit())
 assert(a.state.share(customer.id,a.state.data.item))
 assert(a.live.journal.expose(cup,[{until:30*60000,celsius:21}]))
 const b=setup(t,a.save())
 assert.equal(b.state.food.meal(customer.id,3,true).left,0)
 const c=setup(t,b.save())
 assert.equal(c.inventory.get(cup).place.slot,'left')
 assert.equal(c.live.journal.readUnit(cup).left,2)
 assert.equal(c.inventory.get(empty).place.anchor,key('food-returns',recipient))
 assert.equal(c.inventory.get(empty).gross,30)
 assert.equal(c.live.journal.save().doses.length,4)
 const deliver=await deliveryMenu(c.state)
 assert(deliver)
 deliver()
 assert(c.state.purchase('meal',false,true))
 assert(c.state.handoff(customer.id))
 assert.equal(c.state.data.jobs,1)
})

test('the courier menu checks the actual two-handed plate already in the player’s hands',async t=>{
 const a=setup(t)
 satchels(a.inventory,{},()=>780,()=>recipient).issue(customer.id)
 const offer=await deliveryMenu(a.state)
 assert(offer)
 a.rooms.active={l:{b:{id:2100250005}},level:1}
 assert(a.state.purchase('meal',false,true,{x:425.371,y:0,z:-355.605}))
 const plate=a.state.data.property.food,before=a.save()
 assert.equal(a.inventory.get(plate).grip,2)
 assert.equal(await deliveryMenu(a.state),undefined)
 offer()
 assert.equal(a.state.data.work,undefined)
 assert.deepEqual(a.save(),before)
})
