import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {world} from './wallet-world.mjs'
import {load,customer as regular} from '../src/supply.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {FoodItems} from '../src/things/food-and-drink-items/index.ts'
import {install} from '../src/things/food-and-drink-items/live.ts'
const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

// The three stops the game gives the phone.
const stops=[['Arts Quad',45.34,42.96,100001],['University Shops Plaza',247.2,-244.65,100002],['UW Station',35,-424,100003]]
  .map(([place,x,z,id])=>({place,x,z,id}))
const purse='["player","cash","purse"]'
// The phone's Jobs page over the shipped wallet, inventory and food. Nobody is near enough to be drawn.
function town(t,a=world(),now={day:20804},saved){
  const {city}=a,undo=[]
  let lines,buttons
  const page=Object.assign(Object.create(Connections.prototype),{state:city,stops,tracking:new Map(),meals:new Map(),
    p:{elapsed:0},life:{hands:{}},drive:{},devices:{tick(){}},panel:{hidden:true},remote:()=>true,workDay:()=>now.day,
    crowd:{selected:[],encounters:{active:new Map()},flee:new Map()},fight(){},refreshHint(){},phone(){},shifts(){},close(){},notify(){},
    show(_title,body,choices){lines=body;buttons=choices.map(c=>({key:c.field?.key,click:c[1]}))}})
  city.today=()=>now.day
  const services={'inventory-and-ownership':a.inv,'interaction-arbitration':{register:()=>()=>{}},
    'resident-model':{resolve:(_,n)=>'citizen/'+n,minute:()=>now.day*1440+720},
    'game-clock':{now:()=>({instant:(now.day*1440+720)*60000})},'save-state':{snapshot:()=>({status:'durable'})}}
  const food=install({city:page,player:page.p,rooms:{},saved,get:key=>services[key],onCleanup:f=>undo.push(f),checkpoint(){}},new FoodItems())
  const offer=()=>{page.jobs();return buttons.find(b=>b.key==='connections.choice.food-delivery')}
  // A phone order arrives in the backpack. The player takes it out to hand it over.
  const buy=()=>{assert.ok(city.purchase('snack'));assert.ok(city.property.equip(true))}
  const stop=()=>{undo.reverse().forEach(f=>f());a.stop()}
  return {a,city,food,offer,buy,stop,
    says(){page.jobs();return lines.map(l=>typeof l==='string'?l:english(l))},
    deliver(){
      const {cash}=city.data
      offer().click()
      const {customer,fee}=city.data.work
      buy()
      assert.ok(city.data.cash<cash)
      assert.ok(city.handoff(customer.id))
      assert.equal(Math.round(city.data.cash*100),Math.round((cash+fee)*100),'the snack is repaid and the fee added, once')
      assert.equal(city.data.item,undefined)
      food.project()
      return {id:customer.id,fee}
    },
    // The player is already gone. Run the game's own frame until the customer would have finished.
    leave(){
      const prior=globalThis.document
      globalThis.document={body:{classList:{toggle(){}}}}
      try{for(let i=0;i<400;i++){page.p.elapsed+=.1;page.tick(.1,{group:{}})}}finally{
        if(prior===undefined)delete globalThis.document
        else globalThis.document=prior
      }
    },
    reload(){const b=a.reload(),kept=structuredClone(food.save());stop();return town(t,b,now,kept)}}
}

test('three phone customers each eat once a day and order again on later days',t=>{
  const now={day:20804}
  let x=town(t,world(),now),fees=0
  for(let n=0;n<8;n++){
    const served=new Set()
    for(let i=0;i<3;i++){const {id,fee}=x.deliver();served.add(id);fees+=fee}
    assert.equal(served.size,3)
    assert.equal(x.offer(),undefined)
    assert.ok(x.says().includes('No food requests right now.'))
    if(n%2)x=x.reload()
    x.leave()
    assert.equal(x.offer(),undefined,'finishing lunch brings no second order the same day')
    for(const s of stops)assert.equal(x.city.order(s),false)
    x=x.reload()
    assert.equal(x.offer(),undefined,'nor does a reload')
    now.day++
    assert.ok(x.offer(),'day '+n)
  }
  assert.equal(x.city.data.jobs,24)
  assert.equal(Math.round(x.city.data.cash*100),Math.round((45+fees)*100))
  assert.equal(x.a.s.balance(purse),Math.round((45+fees)*100))
  x.stop()
})

test('a save whose customers were marked fed for good gets its orders back',t=>{
  const now={day:20804}
  let x=town(t,world(),now)
  for(let i=0;i<3;i++)x.deliver()
  for(const s of stops)delete x.city.data.people[s.id].lunchDay
  x.city.save()
  now.day++
  x=x.reload()
  const {cash}=x.city.data
  for(const s of stops)assert.equal(x.city.data.people[s.id].lunchReceived,'snack')
  x.leave()
  const {fee}=x.deliver()
  assert.equal(Math.round(x.city.data.cash*100),Math.round((cash+fee)*100))
  x.stop()
})

test('a gift counts for its day and a refused payment puts the old mark back',t=>{
  const now={day:20804},x=town(t,world(),now),{city}=x,[quad]=stops
  x.buy()
  assert.ok(city.share(quad.id,city.data.item,undefined))
  x.food.project();x.leave()
  assert.equal(city.order(quad),false)
  now.day++
  assert.ok(city.order(quad))
  x.buy()
  const {post}=city.money,{cash}=city.data,mark={...city.data.people[quad.id]}
  assert.equal(mark.lunchDay,now.day-1)
  city.money.post=()=>false
  assert.equal(city.handoff(quad.id),false)
  city.money.post=post
  assert.deepEqual(city.data.people[quad.id],mark)
  assert.equal(city.data.cash,cash)
  assert.ok(city.data.item)
  assert.ok(city.handoff(quad.id))
  assert.equal(city.data.people[quad.id].lunchDay,now.day)
  assert.equal(city.order(quad),false)
  x.stop()
})

test('the Lazeez regular orders once a day, including across a long skip',()=>{
  const a=world(),{city}=a,start=20804*1440+720
  city.remember(regular).lunchReceived='rocks'
  city.data.people[regular].lunchDay=20804
  load(city,start)
  assert.equal(load(city,start+1).rival,false,'fed today')
  load(city,start+1440)
  assert.equal(load(city,start+1441).rival,true,'hungry tomorrow')
  assert.ok(city.data.people[regular].riceOrder>=20805*1440)
  a.stop()
})
