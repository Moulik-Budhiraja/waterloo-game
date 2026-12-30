import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createCanvas} from '@napi-rs/canvas'
import {Person} from '../src/people.ts'
import {Exchange} from '../src/renison-exchange.ts'
import {CityState} from '../src/city-state.ts'
import {Encounters} from '../src/encounters.ts'
import {Life} from '../src/life.ts'
import {Bindings,sampleBody} from '../src/things/character-animation/rig.ts'
import {Grips} from '../src/things/held-props-and-grips/index.ts'
import {bindOrders} from '../src/things/held-props-and-grips/orders.ts'
import {createInventory,itemId,key} from '../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {install} from '../src/things/inventory-and-ownership/live.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const hooks=registerHooks({load(url,context,next){
  return url.endsWith('.css')?{format:'module',shortCircuit:true,source:''}:next(url,context)
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
const {install:installFood}=await import('../src/things/food-and-drink-items/live.ts')
const {FoodItems}=await import('../src/things/food-and-drink-items/index.ts')
async function model(name){
  const bytes=Uint8Array.from(readFileSync('public/assets/'+name+'.glb'))
  return (await new GLTFLoader().parseAsync(bytes.buffer,'')).scene
}
const body=new Bindings().attach('student',1,await model('student'),37)
sampleBody(body,0)
const point={renisonLunch:true,product:'meal',x:-462.775,y:0,z:129.958}
const pack=itemId('city-property','pack'),token=itemId('renison','token',1),dish=itemId('renison',key('vessel',0),1)

function lunch(load=0,previous={}){
  let saved=previous.city,menu
  const state=new CityState({getItem:()=>saved??null,setItem:(_,text)=>saved=text})
  const s=createInventory(previous.inventory),life=new Life(),activity=createActivity()
  registerOwners(activity)
  const binding=bindCity(state,s,()=>720,String)
  const p={x:point.x,y:0,z:point.z,elapsed:10,grounded:true}
  const city=Object.assign(Object.create(Connections.prototype),{
    state,life,activity,p,meals:new Map(),drive:{nearby:()=>undefined},satchels:{},
    crowd:{encounters:new Encounters(),selected:[]},atTill:()=>false,enabled:()=>true,
    servicePoint:()=>point,counter:()=>point.product,notify(){},
    devices:{client:'Phone',access:()=>false,options(){}},panel:{hidden:true},
    home(_summary,choices){
      this.panel.hidden=false;activity.sync('phone',{focus:{owner:'phone',page:'phone-home'}});menu=choices
    },
    close(){this.panel.hidden=true;activity.sync('phone',{focus:null})}
  })
  const residents={minute:()=>720,resolve:()=>undefined}
  const modules={'inventory-and-ownership':s,'game-clock':{now:()=>({instant:1797267600000})},
    'resident-model':residents,'interaction-arbitration':{register(){}},'save-state':{snapshot:()=>({status:'durable'})}}
  const ctx={city,player:p,physics:{},people:city.crowd,avatar:{body},controls:{},onCleanup(){},checkpoint(){},
    rooms:{active:{l:{b:{id:1246717243}},level:1}},get:id=>modules[id],saved:previous.food}
  install(ctx,s,residents)
  if(load)s.register('supplies',1,{units:[{key:'load',owner:'player',place:{parent:pack,slot:'main'},
    def:{kind:'books',mass:load,size:[200,100,75]}}]})
  const grips=new Grips(s),orders=bindOrders(ctx,s,grips,()=>undefined)
  life.takeawayOpen=()=>true
  life.charge=(type,q)=>city.buy(type,false,true,q)
  const food=installFood(ctx,new FoodItems(()=>{}))
  return {s,state,life,city,binding,grips,orders,buy:()=>life.receiveProduct(point,p,{}),
    action(key){city.phone();return menu.find(choice=>choice.field?.key===key)?.[1]},
    reload:()=>lunch(0,JSON.parse(JSON.stringify({city:saved,inventory:s.save(),food:food.save()})))}
}

function outstanding({s,state},id,cash=34,loose=false){
  assert.equal(state.data.cash,cash)
  assert.deepEqual(s.byProvider('renison').map(u=>u.id).sort(),[token,dish].sort())
  assert.equal(s.get(token).place.anchor,'Renison')
  assert.equal(s.get(dish).def.condition,'meal')
  assert.deepEqual(s.byProvider('city-property').filter(u=>u.def.kind==='meal').map(u=>u.id),[id])
  const {property,item}=state.data
  if(loose){
    assert.equal(property.food,undefined)
    assert.equal(item,undefined)
    assert.equal(property.looseFood[id].exchange,true)
    assert.equal(s.get(id).place.anchor,key('loose',id))
  }else{
    assert.equal(property.food,id)
    assert.equal(item.exchange,true)
    assert.equal(property.looseFood?.[id],undefined)
  }
}

for(const load of [8700,9350])test('release and reclaim one lunch after custody with '+load+' g packed',()=>{
  let w=lunch(load)
  assert.ok(w.buy())
  const id=w.state.data.property.food
  outstanding(w,id)
  assert.equal(w.s.get(pack).loads.main.remaining,9350-load)
  w.state.custody.start({index:10,pose:{x:0,z:0},officer:{x:1,z:1},trail:[],bag:false})
  outstanding(w,id)
  w=w.reload()
  outstanding(w,id)
  assert.equal(w.s.get(id).sealedBy,'review')
  w.state.custody.advance(21)
  assert.equal(w.state.custody.held,false)
  assert.equal(w.state.save(),true)
  assert.equal(w.s.get(id).sealedBy,undefined)
  if(load===8700)assert.equal(w.s.get(id).place.parent,pack)
  outstanding(w,id)
  w=w.reload()
  assert.equal(w.state.data.custody,undefined)
  outstanding(w,id)
  w.action('inventory.food.unpack')()
  assert.equal(w.life.product,'meal')
  assert.equal(w.s.get(id).grip,1)
  outstanding(w,id)
  w=w.reload()
  assert.equal(w.state.data.custody,undefined)
  assert.equal(w.life.product,'meal')
  outstanding(w,id)
})

async function station(account){
  const [asset,student,server]=await Promise.all(['exchange','pedestrian','server'].map(model))
  const saved=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{return new Exchange(asset,new Person(student),new Person(server,3),account)}
  finally{
    if(saved===undefined)delete globalThis.document
    else globalThis.document=saved
  }
}

test('a recoverable serving keeps its original dish through return attempts and reloads',async()=>{
  let w=lunch()
  assert.ok(w.buy())
  const id=w.state.data.property.food
  outstanding(w,id)
  assert.ok(w.binding.dropOrder(id,{city:'Waterloo',room:'exterior',level:0,anchor:key('loose',id),
    xyz:[0,0,0],q:[0,0,0,1]}))
  w.life.emptyMeal() // The frame loop sees no current order while it lies on the ground.
  outstanding(w,id,34,true)
  for(let i=0;i<2;i++){
    w=w.reload()
    w.life.emptyMeal()
    assert.equal(w.life.returns.item,'meal')
    const exchange=await station(w.life.returns)
    assert.equal(exchange.start(17,720),false)
    exchange.tick(3.1)
    outstanding(w,id,34,true)
  }
  assert.ok(w.orders.restore(id,w.s.get(id).revision))
  outstanding(w,id)
  w=w.reload()
  outstanding(w,id)
  assert.equal(w.life.product,'meal')
  assert.equal(w.life.returns.dirty,0)
  assert.equal((await station(w.life.returns)).start(17,720),false)
})

function wear(s,worn){
  const move=worn?{kind:'move',holder:null,place:{actor:'player',slot:'back'}}:
    {kind:'drop',holder:'player',place:{anchor:'floor',offsite:true}}
  const producer='city-property',changes=[{id:pack,...move}]
  const q={producer,actor:'player',minute:720,serial:s.serial(producer),expected:{},changes}
  const plan=s.preview(q)
  assert.equal(plan.status,'valid',plan.reason)
  assert.equal(s.commit({...q,expected:plan.expected}).status,'committed')
}

for(const stolen of [false,true])test('a hit drops both pack and '+(stolen?'stolen':'paid')+' serving without emptying the dish',async t=>{
  let w=lunch()
  if(stolen)w.action('phone.home.take')()
  else assert.ok(w.buy())
  const id=w.state.data.property.food,cash=stolen?45:34
  assert.equal(w.life.product,'meal')
  assert.equal(w.state.data.item.stolen,stolen)
  outstanding(w,id,cash)
  const empty=t.mock.method(w.binding.handling.exchange,'empty')
  const pose=new Matrix4().makeTranslation(0,1,0)
  assert.ok(w.grips.hit('player','strike',{time:1,minute:720,city:'Waterloo',room:'exterior',level:0,
    worn:{unit:pack,pose},lifting:{unit:id,pose,variant:'life'}}).ok)
  assert.equal(w.s.get(pack).holder,null)
  assert.equal(w.s.get(dish).place.parent,pack)
  assert.equal(w.s.get(dish).holder,null)
  assert.equal(empty.mock.callCount(),0)
  outstanding(w,id,cash,true)
  for(let i=1;i<=90;i++)w.grips.fall(.02,1+.02*i,720,{height:()=>0,blocked:()=>false})
  assert.equal(w.s.get(pack).place.anchor,key('loose',pack))
  outstanding(w,id,cash,true)
  w=w.reload()
  assert.equal(w.s.get(pack).holder,null)
  outstanding(w,id,cash,true)
  wear(w.s,true)
  assert.equal(w.life.returns.item,'meal')
  assert.equal((await station(w.life.returns)).start(17,720),false)
  outstanding(w,id,cash,true)
  assert.ok(w.orders.restore(id,w.s.get(id).revision))
  outstanding(w,id,cash)
  w=w.reload()
  outstanding(w,id,cash)
  assert.equal(w.state.data.item.stolen,stolen)
  assert.equal(w.life.product,'meal')
})

function finish(w){
  const {life,city,state}=w
  for(let i=0;i<4;i++){
    life.motion='eat';life.started=0
    life.step(.1,city.p,{jump:false,right:0,forward:0},{yaw:0},{},()=>{})
    if(!life.product)city.remove()
    else{state.data.item.left=life.portions;assert.ok(state.save())}
  }
  assert.equal(life.product,undefined)
}

for(const dropped of [true,false])test('staffed Renison serves ordinary lunch without exchanging '+(dropped?'a dropped token':'an unreturned dish'),()=>{
  // The takeout routine requires a token. Get lunch also serves dine-in.
  let w=lunch()
  if(dropped)wear(w.s,false)
  else{
    assert.ok(w.buy())
    outstanding(w,w.state.data.property.food)
    finish(w)
  }
  w=w.reload()
  const before=dropped?45:34,account=dropped?'none':'renison-empty'
  assert.equal(w.state.data.cash,before)
  assert.equal(w.life.returns.item,account)
  assert.equal(w.s.get(token).holder,null)
  assert.deepEqual(w.s.byProvider('city-property').filter(u=>u.def.kind==='meal'),[])
  const returns=w.s.byProvider('renison').map(u=>[u.id,u.place,u.def.condition])
  assert.equal(returns.length,dropped?1:2)
  assert.equal(w.life.takeawayOpen(),true)
  assert.ok(w.buy())
  const id=w.state.data.property.food
  for(let i=0;i<2;i++){
    assert.equal(w.state.data.cash,before-11)
    assert.equal(w.state.data.item.exchange,undefined)
    assert.equal(w.state.data.property.food,id)
    assert.equal(w.life.product,'meal')
    assert.equal(w.life.returns.item,account)
    assert.deepEqual(w.s.byProvider('city-property').filter(u=>u.def.kind==='meal').map(u=>u.id),[id])
    assert.deepEqual(w.s.byProvider('renison').map(u=>[u.id,u.place,u.def.condition]),returns)
    if(!i)w=w.reload()
  }
})

function noOrder({s,state}){
  assert.equal(state.data.cash,45)
  assert.equal(state.data.item,undefined)
  assert.equal(state.data.property.food,undefined)
  assert.equal(state.data.incidents?.length??0,0)
  assert.deepEqual(s.byProvider('city-property').filter(u=>u.def.kind==='meal'),[])
  assert.deepEqual(s.byProvider('renison').map(u=>u.id),[token])
}

test('phone Take previews the packed serving and returnable dish without issuing either',()=>{
  const heavy=lunch(8701)
  const before=heavy.s.save()
  assert.equal(heavy.action('phone.home.take'),undefined)
  assert.deepEqual(heavy.s.save(),before)
  noOrder(heavy)
  noOrder(heavy.reload())
  const w=lunch(8700)
  const take=w.action('phone.home.take')
  noOrder(w)
  take()
  const id=w.state.data.property.food
  outstanding(w,id,45)
  assert.equal(w.life.product,'meal')
  assert.equal(w.state.data.incidents.length,1)
  outstanding(w.reload(),id,45)
})

test('phone Take uses the ordinary food recipe and its true packed weight outside takeout hours',()=>{
  const sample=lunch()
  sample.life.takeawayOpen=()=>false
  sample.action('phone.home.take')()
  const mass=sample.s.get(sample.state.data.property.food).def.mass
  const spare=lunch().s.get(pack).loads.main.remaining
  for(const extra of [0,1]){
    const w=lunch(spare-mass+extra)
    w.life.takeawayOpen=()=>false
    const take=w.action('phone.home.take')
    noOrder(w)
    if(extra){assert.equal(take,undefined);continue}
    take()
    assert.equal(w.life.product,'meal')
    assert.equal(w.state.data.item.exchange,undefined)
    assert.equal(w.state.data.cash,45)
    assert.equal(w.s.get(token).holder,'player')
    assert.equal(w.s.get(dish),undefined)
    const back=w.reload()
    assert.equal(back.state.data.cash,45)
    assert.equal(back.state.data.property.food,w.state.data.property.food)
    assert.equal(back.s.get(token).holder,'player')
    assert.equal(back.s.get(dish),undefined)
  }
})

for(const blocked of ['pack','grip'])test('phone Take rechecks the '+blocked+' before recording a theft',()=>{
  const w=lunch(),take=w.action('phone.home.take')
  assert.equal(typeof take,'function')
  if(blocked==='pack')wear(w.s,false)
  else w.binding.handling.fit=()=>false
  take()
  noOrder(w)
  assert.equal(w.action('phone.home.take'),undefined)
  noOrder(w.reload())
})

for(const blocked of ['pack','grip'])test('phone Unpack rechecks the '+blocked+' and returns after recovery',()=>{
  let w=lunch()
  assert.ok(w.buy())
  const id=w.state.data.property.food
  assert.ok(w.binding.equip(false))
  w=w.reload()
  outstanding(w,id)
  const unpack=w.action('inventory.food.unpack'),fit=w.binding.handling.fit
  assert.equal(typeof unpack,'function')
  if(blocked==='pack')wear(w.s,false)
  else w.binding.handling.fit=()=>false
  unpack()
  assert.equal(w.life.product,undefined)
  assert.equal(w.s.get(id).place.parent,pack)
  outstanding(w,id)
  assert.equal(w.action('inventory.food.unpack'),undefined)
  if(blocked==='pack'){
    w=w.reload()
    outstanding(w,id)
    assert.equal(w.action('inventory.food.unpack'),undefined)
    wear(w.s,true)
  }else w.binding.handling.fit=fit
  w.action('inventory.food.unpack')()
  assert.equal(w.life.product,'meal')
  outstanding(w,id)
  outstanding(w.reload(),id)
})

async function returnEmptyDish(w){
  assert.equal(w.life.returns.item,'renison-empty')
  const exchange=await station(w.life.returns)
  assert.ok(exchange.start(17,720))
  exchange.tick(3.1)
  for(const back of [w,w.reload()]){
    assert.equal(back.life.returns.item,'renison-token')
    assert.equal(back.s.get(token).holder,'player')
    assert.equal(back.s.get(dish).place.anchor,'dish-return')
    assert.equal(back.s.get(dish).def.condition,'renison-empty')
  }
}

for(const packFirst of [false,true])test(`eat a dropped meal ${packFirst?'after':'before'} reclaiming the pack across a reload`,async()=>{
  let w=lunch()
  assert.ok(w.buy())
  const id=w.state.data.property.food,pose=new Matrix4().makeTranslation(0,1,0)
  assert.ok(w.grips.hit('player','strike',{time:1,minute:720,city:'Waterloo',room:'exterior',level:0,
    worn:{unit:pack,pose},lifting:{unit:id,pose,variant:'life'}}).ok)
  for(let i=1;i<=90;i++)w.grips.fall(.02,1+.02*i,720,{height:()=>0,blocked:()=>false})
  w=w.reload()
  outstanding(w,id,34,true)
  assert.equal(w.s.get(pack).holder,null)
  if(packFirst){
    wear(w.s,true)
    w=w.reload()
    assert.equal(w.life.returns.item,'meal')
    assert.equal((await station(w.life.returns)).start(17,720),false)
  }
  assert.ok(w.orders.restore(id,w.s.get(id).revision))
  finish(w)
  if(!packFirst){
    assert.equal(w.life.returns.item,'none')
    w=w.reload()
    assert.equal(w.s.get(pack).holder,null)
    wear(w.s,true)
  }
  await returnEmptyDish(w)
})

for(const stolen of [false,true])test(`a ${stolen?'stolen':'paid'} meal eaten after two reviews returns an empty dish`,async()=>{
  let w=lunch()
  if(stolen)w.action('phone.home.take')()
  else assert.ok(w.buy())
  wear(w.s,false)
  for(let i=0;i<2;i++){
    w.state.custody.start({index:10,pose:{x:0,z:0},officer:{x:1,z:1},trail:[],bag:false})
    w=w.reload()
    w.state.custody.advance(21)
    assert.ok(w.state.save())
    w=w.reload()
    assert.equal(w.state.data.item.stolen,stolen)
    assert.equal(w.s.get(pack).holder,null)
  }
  w.action('inventory.food.unpack')()
  assert.equal(w.life.product,'meal')
  finish(w)
  assert.equal(w.life.returns.item,'none')
  wear(w.s,true)
  await returnEmptyDish(w)
})
