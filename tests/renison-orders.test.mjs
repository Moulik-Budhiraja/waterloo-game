import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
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
const bytes=Uint8Array.from(readFileSync('public/assets/student.glb'))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
const body=new Bindings().attach('student',1,scene,37)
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

function outstanding({s,state},id,cash=34){
  assert.equal(state.data.cash,cash)
  assert.deepEqual(s.byProvider('renison').map(u=>u.id).sort(),[token,dish].sort())
  assert.equal(s.get(token).place.anchor,'Renison')
  assert.equal(s.get(dish).def.condition,'meal')
  assert.deepEqual(s.byProvider('city-property').filter(u=>u.def.kind==='meal').map(u=>u.id),[id])
  assert.equal(state.data.property.food,id)
  assert.equal(state.data.item.exchange,true)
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
