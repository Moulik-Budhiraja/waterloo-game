import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState,firstName} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {literal,ref,resolve} from '../src/things/localized-text-system/index.ts'
import {character,Encounters} from '../src/encounters.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function conversation(id=100067){
  const resident={id,x:1,y:0,z:0,action:'talk'}
  const state=new CityState({getItem:()=>null,setItem(){}})
  state.remember(id).trust=1
  const crowd={selected:[resident],flee:new Map(),encounters:new Encounters(),dogs:{visible:new Set()}}
  let valid,choices,displayed
  const city=Object.assign(Object.create(Connections.prototype),{
    state,crowd,p:{x:0,y:0,z:0,elapsed:10},cam:{yaw:-Math.PI/2},drive:{},stops:[],
    life:{visible:(_p,_phys,x)=>x!==2},devices:{conversation(){}},panel:{hidden:true},
    numbers:{topic(_id,_choices,check){valid=check},offer(){},finish(){return ''}},
    show(_title,text,menu){this.panel.hidden=false;displayed=text;choices=menu},close(){this.panel.hidden=true}
  })
  city.talk(resident)
  assert.equal(valid(),true)
  const refresh=(changes={})=>{city.p.elapsed+=.3;crowd.selected=[{...resident,...changes}]}
  const choose=key=>{
    const option=choices.find(c=>c.field?.key===key)
    assert.ok(option,key);option[1]()
  }
  return {city,crowd,valid,refresh,choose,id,displayed:()=>displayed}
}

async function lunch(t){
  const {FoodItems}=await import('../src/things/food-and-drink-items/index.ts')
  const {install}=await import('../src/things/food-and-drink-items/live.ts')
  const f=conversation(),{city,id}=f,inventory=createInventory()
  let minute=0
  city.meals=new Map()
  bindCity(city.state,inventory,()=>minute,String)
  const services={'inventory-and-ownership':inventory,'interaction-arbitration':{register:()=>()=>{}},
    'game-clock':{now:()=>({instant:minute*60000})},'save-state':{snapshot:()=>({status:'durable'})}}
  install({city,player:city.p,rooms:{},get:key=>services[key],onCleanup:fn=>t.after(fn),checkpoint(){}},new FoodItems())
  assert.ok(city.state.order({id,x:1,z:0,place:'Arts Quad'}))
  assert.ok(city.state.purchase('rocks'))
  return {...f,at:m=>{minute=m}}
}

test('Current job and Deliver order reject a full expired lunch without starting an exchange',async t=>{
  const {city,crowd,choose,displayed,at}=await lunch(t)
  const {item,work,cash}=city.state.data
  at(119)
  assert.equal(city.state.food.stamp(),undefined)
  city.jobs();assert.equal(displayed()[0].key,'connections.job.destination')
  city.talk(crowd.selected[0])
  at(120)
  choose('connections.choice.deliver-order')
  assert.equal(displayed()[0].key,'connections.job.replace-expired')
  assert.equal(city.exchange,undefined)
  city.jobs();assert.equal(displayed()[0].key,'connections.job.replace-expired')
  assert.equal(city.state.data.item,item)
  assert.equal(item.left,4)
  assert.equal(city.state.data.work,work)
  assert.equal(city.state.data.cash,cash)
})

test('a fresh packed lunch can start delivery but expiry during handoff gives replacement guidance',async t=>{
  const {city,crowd,choose,at}=await lunch(t)
  const {item,work,cash}=city.state.data
  at(119)
  city.talk(crowd.selected[0]);choose('connections.choice.deliver-order')
  assert.equal(city.exchange.kind,'lunch')
  assert.ok(city.exchange.stamp)
  at(120)
  city.p.elapsed+=1.6
  city.devices.tick=()=>{}
  city.fight=()=>{}
  city.refreshHint=()=>{}
  const prior=globalThis.document
  globalThis.document={body:{classList:{toggle(){}}}}
  try{city.tick(1/60,{group:{}})}finally{
    if(prior===undefined)delete globalThis.document
    else globalThis.document=prior
  }
  assert.ok(city.panel.hidden)
  assert.equal(city.notice.key,'connections.job.replace-expired')
  assert.equal(city.state.data.item,item)
  assert.equal(city.state.data.work,work)
  assert.equal(city.state.data.cash,cash)
})

for(const relay of [false,true])test(`Ask directions matches Current job in English and French for ${relay?'relay':'buying lunch'}`,()=>{
  const {city,crowd,choose,id,displayed}=conversation()
  const sender={id,x:1,z:0,place:'Arts Quad'},recipient={id:id+1,x:90,z:0,place:'UW Station'}
  assert.ok(city.state.order(recipient,relay?sender:undefined))
  if(relay)assert.ok(city.state.handoff(id))
  city.jobs()
  const [instruction]=displayed()
  assert.equal(instruction.key,relay?'connections.job.destination':'connections.job.buy')
  city.talk(crowd.selected[0])
  choose('connections.choice.ask-directions')
  assert.deepEqual(displayed(),[instruction])
  const [reply]=displayed()
  for(const locale of ['en-CA','fr-CA']){
    assert.equal(resolve(reply,locale).text,resolve(instruction,locale).text)
  }
})

test('Phone Current job switches from collecting to relaying the message and stays there on reload',()=>{
  let saved=null
  const store={getItem:()=>saved,setItem:(_,value)=>{saved=value}}
  const sender={id:100067,x:0,z:-10,place:'Arts Quad'},recipient={id:100068,x:0,z:-90,place:'UW Station'}
  const state=new CityState(store)
  assert.ok(state.order(recipient,sender))
  function check(state,target,distance,instruction){
    let menu,lines
    const city=Object.assign(Object.create(Connections.prototype),{
      state,p:{x:0,y:0,z:0,elapsed:10},cam:{yaw:0},crowd:{encounters:new Encounters()},
      enabled:()=>true,panel:{hidden:true},drive:{nearby:()=>undefined},counter:()=>undefined,
      devices:{client:'Phone',access:()=>false,options(){}},
      home(_summary,choices){menu=choices},show(_title,text){lines=text}
    })
    city.phone()
    menu.find(c=>c.field?.key==='phone.home.current')[1]()
    assert.deepEqual(lines,[
      ref('connections.job.destination',{name:literal(firstName(target.id)),place:literal(target.place),arrow:literal('↑'),distance}),
      ref(instruction,{name:literal(firstName(recipient.id))})
    ])
  }
  check(state,sender,10,'connections.job.collect')
  assert.ok(state.handoff(sender.id))
  check(state,recipient,90,'connections.job.relay')
  check(new CityState(store),recipient,90,'connections.job.relay')
})

for(const unrelated of [false,true])test(`cancelling a collected relay ${unrelated?'preserves an unrelated notice':'expires the recipient hint'}`,()=>{
  const {city,crowd,choose,id}=conversation()
  const sender={id,x:1,z:0,place:'Arts Quad'},recipient={id:id+1,x:0,z:-90,place:'UW Station'}
  city.p.heading=city.cam.yaw
  city.phone=()=>{}
  assert.ok(city.state.order(recipient,sender))
  city.talk(crowd.selected[0])
  choose('connections.choice.collect-message')
  assert.equal(city.notice.key,'connections.hint.find-name')
  city.p.elapsed+=1
  if(unrelated)city.notify(ref('connections.notice.throw-failed',{}))
  const {notice,until}=city
  assert.ok(until>city.p.elapsed)
  city.jobs()
  choose('connections.choice.cancel-job')
  assert.equal(city.state.data.work,undefined)
  if(unrelated){
    assert.equal(city.notice,notice)
    assert.equal(city.until,until)
  }else assert.ok(city.until<=city.p.elapsed)
})

test('Trade numbers follows the held resident across crowd snapshots',()=>{
  const {city,crowd,valid,refresh,id}=conversation()
  refresh()
  assert.equal(valid(),true)
  crowd.selected=[]
  assert.equal(valid(),false)
  for(const changes of [{id:id+1},{x:4},{x:2},{y:2},{seat:{}}]){
    refresh(changes)
    assert.equal(valid(),false,JSON.stringify(changes))
  }
  refresh()
  crowd.hold=undefined
  assert.equal(valid(),false)
  crowd.hold=id
  crowd.flee.set(id,city.p.elapsed+1)
  assert.equal(valid(),false)
  crowd.flee.clear()
  crowd.encounters.active.set(id,{})
  assert.equal(valid(),false)
  crowd.encounters.active.clear()
  assert.equal(valid(),true)
  city.life.seat={}
  assert.equal(valid(),false)
})

for(const facing of [true,false])test(`job agreement checks the refreshed speaker ${facing?'ahead':'behind'}`,()=>{
  const id=Array.from({length:100},(_,i)=>100000+i).find(n=>character(n).interest<.4)
  assert.ok(id)
  const {city,choose,refresh}=conversation(id)
  choose('connections.choice.what-are-you-up-to')
  choose('connections.choice.i-could-pick-something-up')
  refresh({x:facing?1:-1})
  choose('connections.button.i-ll-bring-it-back-here-trade')
  assert.equal(city.state.data.work?.customer.id,facing?id:undefined)
})
