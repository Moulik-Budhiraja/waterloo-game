import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState,firstName,prices} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId,key} from '../src/things/inventory-and-ownership/index.ts'
import {arrange,equipment,settle} from '../src/device-market.ts'
import {Object3D} from 'three'
import {literal,ref,resolve} from '../src/things/localized-text-system/index.ts'
import {character,Encounters} from '../src/encounters.ts'
import {Devices} from '../src/device-services.ts'
import {fixture as phoneFixture} from '../src/things/phone-network-and-numbers/fixture.ts'
import {mobile} from '../src/things/phone-network-and-numbers/live.ts'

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
    life:{hands:{},visible:(_p,_phys,x)=>x!==2},devices:{conversation(){}},panel:{hidden:true},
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
  return {city,crowd,valid,refresh,choose,id,displayed:()=>displayed,has:key=>choices.some(c=>c.field?.key===key)}
}

async function lunch(t,buy=true,courier=true){
  const {FoodItems}=await import('../src/things/food-and-drink-items/index.ts')
  const {install}=await import('../src/things/food-and-drink-items/live.ts')
  const f=conversation(),{city,id}=f,inventory=createInventory()
  let minute=0
  city.meals=new Map()
  bindCity(city.state,inventory,()=>minute,String)
  const services={'inventory-and-ownership':inventory,'interaction-arbitration':{register:()=>()=>{}},
    'resident-model':{resolve:(_,n)=>String(n)},'game-clock':{now:()=>({instant:minute*60000})},'save-state':{snapshot:()=>({status:'durable'})}}
  install({city,player:city.p,rooms:{},get:key=>services[key],onCleanup:fn=>t.after(fn),checkpoint(){}},new FoodItems())
  if(courier)assert.ok(city.state.order({id,x:1,z:0,place:'Arts Quad'}))
  if(buy)assert.ok(city.state.purchase('rocks'))
  return {...f,inventory,at:m=>{minute=m}}
}

for(const [status,normal] of [['missing','connections.job.buy'],['fresh','connections.job.destination'],['expired','connections.job.replace-expired']]){
  test(`a wary lunch customer replaces ${status} order guidance until repayment and apology`,async t=>{
    const {city,crowd,id,choose,displayed,has,at}=await lunch(t,status!=='missing')
    const {state}=city,{item,work}=state.data
    if(status==='expired')at(120)
    city.p.heading=city.cam.yaw
    city.jobs()
    const ordinary=displayed()
    assert.equal(ordinary[0].key,normal)
    assert.equal(ordinary[1].key,'connections.job.delivery')
    city.talk(crowd.selected[0])
    state.incident('Shoplifting',6,[id])
    choose('connections.choice.deliver-order') // Drawn before the customer lost trust.
    assert.equal(city.exchange,undefined)
    assert.ok(!has('connections.choice.deliver-order'))
    assert.ok(has('connections.choice.apologize'))
    city.jobs()
    const [destination,instruction]=displayed()
    assert.equal(destination.key,'connections.job.destination')
    assert.match(resolve(destination,'en-CA').text,/Arts Quad/)
    assert.deepEqual(city.destination(),destination)
    assert.equal(instruction.key,'connections.job.settle-apologize')
    state.repay()
    city.jobs()
    assert.deepEqual(displayed()[0],destination)
    assert.equal(displayed()[1].key,'connections.job.apologize')
    city.talk(crowd.selected[0])
    choose('connections.choice.apologize')
    assert.ok(has('connections.choice.deliver-order'))
    city.jobs()
    assert.deepEqual(displayed(),ordinary)
    assert.equal(state.data.item,item)
    assert.equal(state.data.work,work)
  })
}

test('a lunch customer assaulted twice directs cancellation before purchase and keeps paid food on cancellation',async t=>{
  const {city,crowd,id,displayed,has,choose}=await lunch(t,false)
  city.phone=()=>{}
  for(let i=0;i<2;i++)city.state.incident('Assault',25,[],id)
  city.jobs()
  const blocked=displayed()
  assert.equal(blocked[0].key,'connections.job.destination')
  assert.equal(blocked[1].key,'connections.job.cancel-message')
  const {cash}=city.state.data
  assert.ok(city.state.purchase('rocks'))
  const {item}=city.state.data
  city.talk(crowd.selected[0])
  assert.ok(!has('connections.choice.deliver-order'))
  city.jobs()
  assert.deepEqual(displayed(),blocked)
  choose('connections.choice.cancel-job')
  assert.equal(city.state.data.work,undefined)
  assert.equal(city.state.data.item,item)
  assert.equal(item.left,4)
  assert.equal(city.state.data.cash,cash-14)
})

for(const model of ['basic','fold'])test(`${model} seller asks for the dropped backpack before Pay and accepts the same meeting after pickup`,()=>{
  const {city,crowd,id,choose,has,displayed}=conversation()
  const inventory=createInventory(),pack=itemId('city-property','pack'),seller=crowd.selected[0]
  const {state}=city
  state.data.cash=60
  const property=bindCity(state,inventory,()=>780,n=>'resident/'+n)
  city.devices=Object.assign(Object.create(Devices.prototype),{city,client:'Phone',mobile:new Object3D(),notebook:new Object3D()})
  city.p.grounded=true
  seller.actor={person:{}}
  city.life.hands={present:(_,point)=>point.clone()}
  assert.ok(arrange(state,model,{id,x:1,z:0,place:model==='fold'?'University Shops Plaza':'Arts Quad'}))
  const meeting=city.devices.a.offers[model]
  function move(change){
    const producer='loose-prop'
    const request={actor:'player',producer,serial:inventory.serial(producer),minute:780,expected:{},changes:[{id:pack,...change}]}
    const plan=inventory.preview(request)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(inventory.commit({...request,expected:plan.expected}).status,'committed')
  }
  function offer(){
    city.talk(seller)
    choose('device-services.button.inspect-item')
    choose('device-services.button.offer-amount')
  }
  move({kind:'drop',holder:'player',place:{anchor:key('loose',pack),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}})
  assert.equal(property.storage(),false)
  assert.equal(property.online('phone'),true)
  offer()
  const [reply]=displayed()
  assert.equal(reply.key,'device-services.reply.retrieve-backpack')
  assert.match(resolve(reply,'en-CA').text,/backpack/)
  assert.match(resolve(reply,'fr-CA').text,/sac à dos/)
  assert.ok(!has('device-services.button.pay-amount'))
  assert.equal(city.devices.pending,undefined)
  assert.equal(state.data.cash,60)
  assert.equal(city.devices.a.offers[model],meeting)
  assert.equal(meeting.buyer,undefined)
  city.close()
  move({kind:'move',holder:null,place:{actor:'player',slot:'back'}})
  assert.equal(property.storage(),true)
  offer()
  choose('device-services.button.pay-amount')
  city.p.elapsed+=1.5
  city.devices.tick({})
  assert.equal(meeting.buyer,'player')
  assert.equal(state.data.cash,60-equipment[model].price)
  assert.equal(property.online(model==='fold'?'fold':'phone'),true)
})

for(const model of ['basic','fold'])for(const rival of [false,true])test(`${model} seller names a full backpack before Pay, and the notice only blames it when ${rival?'nobody else bought it first':'it fills up later'}`,()=>{
  const {city,crowd,id,choose,has,displayed}=conversation()
  const inventory=createInventory(),pack=itemId('city-property','pack'),seller=crowd.selected[0],said=[]
  const {state}=city
  state.data.cash=60
  const property=bindCity(state,inventory,()=>780,n=>'resident/'+n)
  city.devices=Object.assign(Object.create(Devices.prototype),{city,client:'Phone',mobile:new Object3D(),notebook:new Object3D()})
  city.p.grounded=true
  city.notify=field=>said.push(field.key)
  seller.actor={person:{}}
  city.life.hands={present:(_,point)=>point.clone()}
  assert.ok(arrange(state,model,{id,x:1,z:0,place:model==='fold'?'University Shops Plaza':'Arts Quad'}))
  const meeting=city.devices.a.offers[model]
  let batch=0
  const fill=()=>inventory.register('supplies-'+ ++batch,1,{units:Array.from({length:12-inventory.contents(pack).length},(_,i)=>({
    key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}}))})
  function empty(){
    const producer='supplies-'+batch,held=inventory.contents(pack).filter(v=>v.def.kind==='notebook')
    const request={actor:'player',producer,serial:inventory.serial(producer),minute:780,expected:{},
      changes:held.map(v=>({id:v.id,kind:'retire',cause:'used up'}))}
    assert.equal(inventory.commit({...request,expected:inventory.preview(request).expected}).status,'committed')
  }
  function offer(){
    city.talk(seller)
    choose('device-services.button.inspect-item')
    choose('device-services.button.offer-amount')
  }
  function pay(){
    choose('device-services.button.pay-amount')
    city.p.elapsed+=1.5
    city.devices.tick({})
  }
  fill();offer()
  const [reply]=displayed()
  assert.equal(reply.key,'device-services.reply.backpack-full')
  assert.match(resolve(reply,'en-CA').text,/backpack is full/)
  assert.match(resolve(reply,'fr-CA').text,/sac à dos est plein/)
  assert.ok(!has('device-services.button.pay-amount'))
  city.close();empty()
  offer();fill();pay()
  assert.deepEqual(said.splice(0),['device-services.notice.backpack-full'])
  assert.equal(state.data.cash,60)
  assert.equal(meeting.buyer,undefined)
  assert.equal(property.online('phone'),true)
  empty()
  // Any other refusal keeps the general notice.
  offer();state.data.cash=0;pay()
  assert.deepEqual(said.splice(0),['device-services.notice.sale-unavailable'])
  state.data.cash=60
  if(rival){
    offer();choose('device-services.button.pay-amount')
    assert.ok(settle(state,model,meeting.version,id,123))
    city.p.elapsed+=1.5;city.devices.tick({})
    assert.deepEqual(said,['device-services.notice.sale-unavailable'])
    assert.equal(state.data.cash,60)
    return
  }
  offer();pay()
  assert.deepEqual(said,['device-services.hint.name-paired'])
  assert.equal(meeting.buyer,'player')
  assert.equal(state.data.cash,60-equipment[model].price)
})

for(const [page,parent] of [
  ['detail','Arts Quad'],['no reply','Arts Quad'],['seller','device-services.page.search-by-location'],
  ['empty','device-services.page.search-by-location'],['category','connections.page.waterloo-local-listings'],
  ['picker','connections.page.waterloo-local-listings']
])test(`device ${page} Back keeps details and explains suspension until a single paid-data retry`,t=>{
  const {city,id}=conversation(),f=phoneFixture(),p=f.phone
  f.powerSource();f.advanceTo(p.plan().due+1)
  const grace=p.plan().grace
  f.advanceTo(grace-1000);p.reception(4)
  city.state=f.city
  city.devices=Object.assign(Object.create(Devices.prototype),{city,client:'Phone'})
  city.stops=['Arts Quad','University Shops Plaza','UW Station'].map((place,i)=>({place,id:id+i,x:i+1,z:0}))
  city.motors={map:{around:()=>[]}}
  city.crowd.phys={plan:{layouts:[]}}
  let current
  city.show=(title,details,choices)=>{
    current={title:title.key??title,details,choices,notices:[]}
    city.panel.dataset.page=current.title
  }
  const body={after:node=>current.notices.push(node)}
  city.panel.dataset={}
  city.panel.querySelector=selector=>selector==='p'?body:current.notices[0]
  const previous=globalThis.document,button=globalThis.HTMLButtonElement
  globalThis.HTMLButtonElement=class {}
  globalThis.document={documentElement:{lang:'en-CA'},createTextNode:textContent=>({textContent}),
    createElement:()=>({dataset:{},setAttribute(){},querySelector:()=>null,
      replaceChildren(...nodes){this.text=nodes.map(n=>n.textContent).join('')}})}
  t.after(()=>{
    if(previous===undefined)delete globalThis.document;else globalThis.document=previous
    if(button===undefined)delete globalThis.HTMLButtonElement;else globalThis.HTMLButtonElement=button
    city.mobile?.off();p.stop()
  })
  city.mobile=mobile(city,p,f.clock,()=>{});city.mobile.screen(true)
  const choose=key=>current.choices.find(c=>c.field?.key===key)[1]()
  if(page==='picker')city.devices.nearby()
  else if(page==='category')city.devices.search(false)
  else city.devices.search(undefined,page==='empty'?id+2:id)
  if(page==='detail'||page==='no reply')choose('device-services.button.item-amount')
  if(page==='no reply'){
    city.state.remember(id).trust=-1
    choose('device-services.button.message-name')
    assert.equal(current.title,'device-services.page.no-reply')
  }
  const original=current,used=p.plan().used
  f.advanceTo(grace);city.mobile.sync()
  for(let i=0;i<2;i++){
    choose('phone.home.back')
    assert.equal(current,original)
    assert.equal(current.notices.length,1)
    assert.equal(current.notices[0].text,'Data unavailable · suspended')
    assert.equal(p.plan().used,used)
  }
  assert.equal(p.pay('home:1:3500',1,3500),'paid')
  choose('phone.home.back')
  assert.equal(current.title,parent)
  assert.equal(current.notices.length,0)
  assert.equal(p.plan().used,used+1024)
})

for(const kind of ['lunch','message'])test(`Find work explains ${kind} refusal when grace expires with the menu open`,t=>{
  const {city,id,choose,displayed,has}=conversation()
  const f=phoneFixture(),p=f.phone
  f.powerSource()
  f.advanceTo(p.plan().due+1)
  const grace=p.plan().grace
  f.advanceTo(grace-1000)
  p.reception(4)
  city.state=f.city
  city.devices.client='Phone'
  city.panel.dataset={page:'courier'}
  city.stops=[{id,x:1,z:0,place:'Arts Quad'},{id:id+1,x:90,z:0,place:'UW Station'}]
  city.mobile=mobile(city,p,f.clock,()=>{})
  t.after(()=>{city.mobile.off();p.stop()})
  city.mobile.screen(true)
  city.jobs()
  const details=displayed(),used=p.plan().used
  assert.equal(used,1024)
  assert.equal(details.length,2)
  f.advanceTo(grace)
  city.mobile.sync()
  assert.equal(p.status().reason,'suspended')
  const action=kind==='lunch'?'connections.choice.food-delivery':'connections.choice.carry-a-message'
  for(let i=0;i<2;i++){
    choose(action)
    const [reason,...lines]=displayed()
    assert.match(resolve(reason(),'en-CA').text,/Data unavailable.*suspended/)
    assert.deepEqual(lines,details)
    assert.ok(has('connections.choice.shifts')&&has('phone.home.back'))
    assert.equal(city.state.data.work,undefined)
    assert.equal(p.plan().used,used)
  }
  if(kind==='lunch'){
    city.phone=()=>city.show('Phone','Home',[])
    choose('phone.home.back')
    assert.equal(displayed(),'Home')
  }
  assert.equal(p.pay('home:1:3500',1,3500),'paid')
  if(kind==='lunch'){
    city.jobs()
    assert.deepEqual(displayed(),details)
  }
  choose(action)
  assert.equal(city.state.data.work.kind,kind)
  assert.equal(displayed().length,2)
  assert.equal(displayed()[0].key,kind==='lunch'?'connections.job.buy':'connections.job.destination')
})

test('an unaffordable lunch explains the minimum at the counter and in Current job until voluntary cancellation',()=>{
  const {city,id,choose,has,displayed}=conversation()
  const d=city.state.data
  d.cash=1
  city.stops=[{id,x:1,z:0,place:'Arts Quad'},{id:id+1,x:90,z:0,place:'UW Station'}]
  city.phone=()=>{}
  city.jobs()
  choose('connections.choice.food-delivery')
  const work=d.work,minimum=ref('connections.job.minimum-order',{amount:200})
  assert.equal(work.kind,'lunch')
  assert.deepEqual(displayed()[0],minimum)
  assert.ok(!has('connections.choice.carry-a-message'))
  assert.equal(city.buy('drink'),false)
  assert.deepEqual(city.notice,minimum)
  assert.notEqual(resolve(minimum,'en-CA').text,resolve(minimum,'fr-CA').text)
  assert.equal(d.cash,1)
  assert.equal(d.item,undefined)
  assert.equal(d.work,work)
  choose('connections.choice.cancel-job')
  assert.equal(d.work,undefined)
  city.jobs()
  assert.ok(has('connections.choice.food-delivery'))
  assert.ok(has('connections.choice.carry-a-message'))
  assert.ok(has('connections.choice.shifts'))
  assert.equal(city.buy('drink'),false)
  assert.equal(city.notice.key,'connections.notice.short-on-cash-check-phone-jobs')
})

for(const cash of [1,2])for(const unrelated of [false,true])test(`quick lunch cancellation with $${cash} ${unrelated?'preserves unrelated feedback':'expires the coffee refusal hint'}`,()=>{
  const {city,id,choose}=conversation()
  city.phone=()=>{}
  city.state.data.cash=cash
  assert.ok(city.state.order({id,x:1,z:0,place:'Arts Quad'}))
  assert.equal(city.buy('coffee'),false)
  assert.equal(city.notice.key,cash===1?'connections.job.minimum-order':'connections.notice.cheaper-drink')
  if(unrelated)city.notify(ref('connections.notice.throw-failed',{}))
  const {notice,until}=city
  city.p.elapsed+=2
  assert.ok(until>city.p.elapsed)
  city.jobs()
  choose('connections.choice.cancel-job')
  assert.equal(city.state.data.work,undefined)
  if(unrelated){
    assert.equal(city.notice,notice)
    assert.equal(city.until,until)
  }else assert.ok(city.until<=city.p.elapsed)
})

test('exact drink money permits a lunch delivery and suggests the drink after an expensive choice',()=>{
  const {city,id,displayed}=conversation()
  const d=city.state.data
  d.cash=2
  assert.equal(prices.drink,2)
  assert.ok(city.state.order({id,x:1,z:0,place:'Arts Quad'}))
  const fee=d.work.fee
  city.jobs()
  assert.equal(displayed()[0].key,'connections.job.buy')
  assert.equal(city.buy('coffee'),false)
  assert.deepEqual(city.notice,ref('connections.notice.cheaper-drink',{amount:200}))
  assert.notEqual(resolve(city.notice,'en-CA').text,resolve(city.notice,'fr-CA').text)
  assert.ok(city.buy('drink'))
  assert.equal(d.cash,0)
  city.equip()
  assert.equal(city.life.product,'drink')
  city.jobs()
  assert.equal(displayed()[0].key,'connections.job.destination')
  assert.ok(city.state.handoff(id))
  assert.equal(d.cash,fee+2)
  assert.equal(d.work,undefined)
  assert.equal(d.item,undefined)
})

test('low cash does not override a wary lunch customer’s recovery guidance',()=>{
  const {city,id,displayed}=conversation()
  city.state.data.cash=1
  assert.ok(city.state.order({id,x:1,z:0,place:'Arts Quad'}))
  city.state.incident('Assault',25,[],id)
  city.jobs()
  assert.equal(displayed()[0].key,'connections.job.destination')
  assert.equal(displayed()[1].key,'connections.job.apologize')
})

for(const kind of ['refill','opened','stolen'])for(const held of [false,true]){
  test(`Current job and directions explain the occupied slot for a ${held?'held':'packed'} ${kind}`,()=>{
    const {city,crowd,id,displayed,choose}=conversation()
    const {state,life}=city
    assert.ok(state.order({id,x:1,z:0,place:'Arts Quad'}))
    assert.ok(kind==='refill'?state.refill():state.purchase('meal',kind==='stolen'))
    const {item,work,cash}=state.data
    if(kind==='opened')item.left--
    if(held)city.equip()
    const before={...item}
    city.jobs()
    const [instruction]=displayed()
    assert.equal(instruction.key,'connections.job.clear-item')
    city.talk(crowd.selected[0])
    choose('connections.choice.ask-directions')
    assert.deepEqual(displayed(),[instruction])
    assert.notEqual(resolve(instruction,'en-CA').text,resolve(instruction,'fr-CA').text)
    assert.equal(state.data.item,item)
    assert.deepEqual(item,before)
    assert.equal(life.product,held?item.type:undefined)
    assert.equal(state.data.cash,cash)
    assert.equal(state.data.work,work)
    if(!held)city.equip()
    city.remove()
    city.jobs()
    assert.equal(displayed()[0].key,'connections.job.buy')
    assert.equal(state.data.work,work)
  })
}

function foodPack(inventory){
  const pack=itemId('city-property','pack')
  function move(change){
    const producer='loose-prop'
    const request={actor:'player',producer,serial:inventory.serial(producer),minute:0,expected:{},changes:[{id:pack,...change}]}
    const plan=inventory.preview(request)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(inventory.commit({...request,expected:plan.expected}).status,'committed')
  }
  return {
    drop:()=>move({kind:'drop',holder:'player',place:{anchor:key('loose',pack),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}}),
    pickup:()=>move({kind:'move',holder:null,place:{actor:'player',slot:'back'}})
  }
}

for(const held of [false,true])test(`voluntary food gift ${held?'works in hand without a backpack':'requires reclaiming the dropped backpack'}`,async t=>{
  const {city,crowd,id,choose,has,displayed,inventory}=await lunch(t,true,false)
  const {state}=city,{item,property}=state.data,food=property.food,person=state.remember(id)
  const {drop,pickup}=foodPack(inventory),offer='inventory.food.offer'
  if(held)city.equip()
  city.talk(crowd.selected[0])
  assert.ok(has(offer))
  drop()
  assert.equal(state.property.storage(),false)
  const before=structuredClone([inventory.get(food),item,person.trust,person.lunchReceived,state.data.cash])
  if(!held){
    choose(offer) // Stale selection from before the drop.
    assert.equal(city.exchange,undefined)
    assert.equal(state.food.stamp(),undefined)
    assert.ok(!has(offer))
    city.talk(crowd.selected[0])
    assert.ok(!has(offer))
    assert.equal(state.data.item,item)
    assert.deepEqual([inventory.get(food),item,person.trust,person.lunchReceived,state.data.cash],before)
    pickup()
  }
  city.talk(crowd.selected[0])
  choose(offer)
  assert.equal(displayed().key,'connections.dialogue.for-me-i-d-love-that')
  assert.equal(city.exchange.kind,'gift')
  assert.ok(city.exchange.stamp)
  assert.equal(state.data.item,item)
  assert.equal(person.lunchReceived,undefined)
  assert.equal(person.trust,1)
  assert.ok(state.share(id,item,undefined))
  assert.equal(state.data.item,undefined)
  assert.equal(person.lunchReceived,'rocks')
  assert.equal(person.trust,2)
  assert.equal(state.data.cash,31)
  assert.equal(state.data.jobs,0)
})

for(const held of [false,true])test(`fresh lunch ${held?'in hand remains deliverable without the backpack':'in a dropped backpack waits for pickup before acceptance'}`,async t=>{
  const {city,crowd,id,choose,displayed,inventory}=await lunch(t)
  const {state}=city,{item,work,property}=state.data
  const {drop,pickup}=foodPack(inventory)
  function deliver(){
    city.talk(crowd.selected[0])
    choose('connections.choice.deliver-order')
  }
  if(held)city.equip()
  drop()
  assert.equal(state.property.storage(),false)
  if(!held){
    assert.equal(inventory.get(property.food).holder,null)
    deliver()
    const [reply]=displayed()
    assert.match(resolve(reply,'en-CA').text,/backpack/)
    assert.match(resolve(reply,'fr-CA').text,/sac à dos/)
    assert.equal(city.exchange,undefined)
    assert.equal(state.food.stamp(),undefined)
    assert.equal(state.data.item,item)
    assert.equal(state.data.work,work)
    assert.equal(state.data.cash,31)
    assert.equal(state.data.jobs,0)
    city.close()
    pickup()
  }
  deliver()
  assert.equal(displayed().key,'connections.dialogue.thanks-let-me-cover-the-receipt-and-your-fe')
  assert.equal(city.exchange.kind,'lunch')
  assert.ok(city.exchange.stamp)
  assert.equal(city.exchange.stamp,state.food.stamp())
  assert.equal(state.data.cash,31)
  assert.ok(state.handoff(id))
  assert.equal(state.data.cash,53)
  assert.equal(state.data.jobs,1)
  assert.equal(state.data.work,undefined)
  assert.equal(state.data.item,undefined)
})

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
  city.phone=()=>{}
  city.p.elapsed+=2
  assert.ok(city.until>city.p.elapsed)
  city.jobs()
  choose('connections.choice.cancel-job')
  assert.ok(city.until<=city.p.elapsed)
  assert.equal(city.state.data.item,item)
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

for(const collected of [false,true])test(`message guidance follows only the current ${collected?'recipient':'sender'} through restitution and apology`,()=>{
  const {city,crowd,choose,id,displayed,has}=conversation()
  const {state}=city,other=id+1
  const sender={id:collected?other:id,x:1,z:0,place:'Arts Quad'}
  const recipient={id:collected?id:other,x:1,z:0,place:'UW Station'}
  const action=collected?'connections.choice.pass-on-message':'connections.choice.collect-message'
  const normal=collected?'connections.job.relay':'connections.job.collect'
  city.p.heading=city.cam.yaw
  assert.ok(state.order(recipient,sender))
  if(collected)assert.ok(state.handoff(other))
  city.jobs()
  const [destination]=displayed()
  function check(key){
    city.jobs()
    assert.deepEqual(displayed()[0],destination)
    const instruction=displayed()[1]
    assert.equal(instruction.key,key)
    assert.notEqual(resolve(instruction,'en-CA').text,resolve(instruction,'fr-CA').text)
    assert.ok(has('connections.choice.cancel-job'))
    city.talk(crowd.selected[0])
    assert.equal(has(action),key===normal)
    if(key!==normal)assert.ok(has('connections.choice.apologize'))
  }
  state.incident('Shoplifting',6,[other])
  check(normal)
  state.incident('Shoplifting',6,[id])
  choose(action) // A choice drawn before trust changed still cannot commit.
  assert.equal(state.data.work.collected,collected)
  assert.equal(city.exchange,undefined)
  assert.ok(!has(action))
  check('connections.job.settle-apologize')
  state.repay()
  check('connections.job.apologize')
  choose('connections.choice.apologize')
  assert.ok(has(action))
  check(normal)
  choose(action)
  if(collected)assert.equal(city.exchange.kind,'message')
  else assert.ok(state.data.work.collected)
})

test('repeated assaults on the message participant point to cancellation even with reports due',()=>{
  const {city,crowd,choose,id,displayed,has}=conversation()
  city.phone=()=>{}
  assert.ok(city.state.order({id:id+1,x:90,z:0,place:'UW Station'},{id,x:1,z:0,place:'Arts Quad'}))
  for(let i=0;i<2;i++)city.state.incident('Assault',25,[id+2],id)
  city.talk(crowd.selected[0])
  assert.ok(!has('connections.choice.collect-message'))
  assert.ok(has('connections.choice.apologize'))
  city.jobs()
  const instruction=displayed()[1]
  assert.equal(instruction.key,'connections.job.cancel-message')
  assert.notEqual(resolve(instruction,'en-CA').text,resolve(instruction,'fr-CA').text)
  choose('connections.choice.cancel-job')
  assert.equal(city.state.data.work,undefined)
  assert.equal(city.state.data.owed,50)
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
