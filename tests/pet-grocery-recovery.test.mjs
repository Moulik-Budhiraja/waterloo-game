import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {CityState,key as cityKey} from '../src/city-state.ts'
import {PetWalk} from '../src/pet-walk.ts'
import {command,groceryDebits} from '../src/care.ts'
import {label} from '../src/things/localized-text-system/city.ts'
import {account,connect,descriptor,Ledger} from '../src/things/economy/thing.ts'
import {accepts,createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'
import {createStore} from '../src/things/save-state/store.ts'

const bytes=Uint8Array.from(readFileSync(new URL('../public/assets/scholar.glb',import.meta.url)))
const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer,'')
const care='oak.care.1',wallet='waterloo.thing.1.economy',inventory='inventory-and-ownership'
const grocer=account('grocer','cash','purse')
function game(t,withLedger=true){
  const storage=new Map(),denied=[],calls=new Map()
  let refuse=()=>false
  const backend={getItem:k=>storage.get(k)??null,setItem(k,v){
    const n=(calls.get(k)??0)+1
    calls.set(k,n)
    if(refuse(k,n)){denied.push(k);throw Error('Quota exceeded')}
    storage.set(k,v)
  }}
  for(const [name,value] of Object.entries({localStorage:backend,document:{createElement:()=>createCanvas(96,96)}})){
    const original=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>{if(original)Object.defineProperty(globalThis,name,original);else delete globalThis[name]})
  }
  function load(economy=withLedger){
    const city=new CityState(),ctrl=new AbortController()
    const db=createStore([{id:'economy',...descriptor},{id:inventory,version:1,accepts}])
    const store=db.connect(ctrl.signal)
    const inv=createInventory(db.read(inventory)?.data,()=>db.write(inventory,{version:1,data:inv.save()}))
    const crowd={selected:[],group:new Group(),models:[,,model],dogs:{routes:new Map()},
      phys:{plan:{floor:()=>0,at:()=>undefined},wet:()=>false,blocked:()=>false}}
    const walk=new PetWalk(crowd,{})
    walk.city=city
    walk.visible=()=>true
    const api=adapters(inv,()=>720)
    walk.property=()=>api.care(walk.s)
    assert.ok(walk.property())
    let service,saveWallet
    if(economy){
      const e=connect({saved:db.read('economy')?.data,city:{state:city,life:{pets:walk}},signal:ctrl.signal,
        get:id=>id==='save-state'?store:inv,onCleanup(){},
        checkpoint(){saveWallet()}
      },{city:true,seed:[],instant:10,authorize:()=>true})
      saveWallet=()=>db.write('economy',{version:1,data:e.save()})
      service=e.service
    }
    const p={heading:0,x:0,y:0,z:0}
    const step=dt=>walk.step(dt,p,0,720)
    const act=key=>{
      const offer=walk.offer(p)
      assert.equal(offer?.pet,key)
      offer.perform()
    }
    function miss(){
      step(0)
      for(const key of ['talk','offer','promise'])act(key)
      step(60);step(1)
      assert.equal(walk.s.phase,'covered')
      assert.ok(walk.s.missed)
    }
    function check(count,historyCount=count){
      const {s}=walk
      assert.equal(city.data.cash,45-count*6.5)
      assert.equal(city.data.historyText?.filter(row=>row?.field.key==='pet-walk.history.groceries-for-mina').length??0,historyCount)
      assert.equal(s.money.player,4500-count*650)
      assert.equal(s.money.grocer,count*650)
      assert.equal(s.inventory.groceries,count)
      assert.equal(inv.at('oak/groceries').length,count)
      assert.equal(s.repair,count>0)
      if(economy){
        const ledger=new Ledger(JSON.parse(storage.get(wallet)??'{}').data)
        assert.equal(ledger.positions.get(grocer)?.cents??0,count*650)
        assert.equal([...ledger.bySequence.values()].filter(r=>r.entries.some(e=>e.id===grocer&&e.delta===650)).length,count)
      }else assert.equal(storage.has(wallet),false)
    }
    return {walk,city,act,step,miss,check,service,close(){walk.save();saveWallet?.()}}
  }
  return {storage,load,denied,block(fn=()=>false){refuse=fn;calls.clear()}}
}

test('a denied city cash write cannot grant groceries or leave a debit for the next save',t=>{
  const {load,block,denied}=game(t,false)
  const first=load()
  first.miss()
  block(k=>k===cityKey)
  first.act('groceries')
  first.walk.save()
  block()
  const retry=load()
  retry.check(0)
  first.check(0)
  assert.equal(first.city.data.groceryReceipt,undefined)
  assert.deepEqual(denied,[cityKey])
  retry.act('groceries')
  load().check(1)
  load().check(1)
})

// The previous version posted an untagged transfer, then wrote care separately.
function previousPurchase({walk,city}){
  const s=walk.s
  assert.ok(command(s,'groceries',s.revision,{
    cents:Math.round(city.data.cash*100),
    pay:cost=>city.record(label('pet-walk.history.groceries-for-mina'),-cost/100,'grocer',undefined,s.money.grocer)
  }))
  delete s.money.groceryReceipt
  walk.save()
}
function finishFern(w){
  w.step(500)
  for(const key of ['water','assign','meal'])w.act(key)
  for(let n=0;n<8&&w.walk.s.phase!=='closed';n++)w.step(500)
  w.act('next')
}
function nextWalk(w){
  finishFern(w)
  w.miss()
  assert.equal(w.walk.s.index,1)
}
for(const economy of [true,false]){
  const mode=economy?'ledger':'city cash'
  test(`upgrade reuses an untagged ${mode} payment when the old care write failed`,t=>{
    const {load,block,denied}=game(t,economy)
    const first=load()
    first.miss()
    block(k=>k===care)
    previousPurchase(first)
    assert.deepEqual(denied,[care])
    block()
    const retry=load()
    retry.step(.25)
    if(retry.walk.offer({})?.pet==='groceries')retry.act('groceries')
    retry.check(1)
    load().check(1)
    load().check(1)
  })

  test(`an old delivered ${mode} payment cannot cover a second missed walk`,t=>{
    const {load}=game(t,economy)
    const first=load()
    first.miss()
    previousPurchase(first)
    const back=load()
    back.check(1)
    nextWalk(back)
    const second=load()
    second.step(.25)
    second.check(1)
    second.act('groceries')
    load().check(2)
    const done=load()
    done.check(2)
    assert.equal(done.walk.s.repairFor,1)
    assert.equal(done.walk.offer({}),undefined)
  })
}

for(const [name,economy,refuse] of [
  ['care',true,k=>k===care],
  ['city',true,k=>k===cityKey],
  ['care and city',true,k=>k===care||k===cityKey],
  ['first ledger checkpoint',true,(k,n)=>k===wallet&&n===1],
  ['all later ledger checkpoints',true,(k,n)=>k===wallet&&n>=2],
  ['cash-only care',false,k=>k===care]
])test(`restore delivers once before Mina finishes after losing ${name}`,t=>{
  const {load,block,denied}=game(t,economy)
  const first=load()
  first.miss()
  // Keep the final city mirror distinct from the initial wallet checkpoint.
  first.city.residents={flush(){first.city.data.residentSerial=1}}
  block(refuse)
  first.act('groceries')
  assert.ok(denied.length)
  // Lose another care save during recovery. No retry input on either reload.
  block(k=>k===care)
  const retry=load()
  retry.step(.25)
  retry.check(1)
  block()
  const slow=load()
  for(let i=0;i<1200&&slow.walk.s.phase!=='returned';i++)slow.step(.25)
  assert.equal(slow.walk.offer({}).pet,'water')
  slow.check(1)
  load().check(1)
  load().check(1)
})

test('no durable ledger debit means no durable care or inventory reward until a paid retry',t=>{
  const {load,block,denied}=game(t)
  const first=load()
  first.miss()
  block(k=>k===wallet)
  first.act('groceries')
  first.walk.save()
  assert.ok(denied.length)
  block()
  const back=load()
  back.step(.25)
  back.check(0)
  back.act('groceries')
  load().check(1)
  load().check(1)
})

test('two consecutive missed walks recover different payments without a retry',t=>{
  const {load,block}=game(t)
  const first=load()
  first.miss()
  first.act('groceries')
  nextWalk(first)
  block(k=>k===care)
  first.act('groceries')
  block()
  const back=load()
  back.step(.25)
  back.check(2)
  assert.equal(back.walk.s.repairFor,1)
  load().check(2)
  load().check(2)
})

test('startup matches the old transfer after its city history line has rolled off',t=>{
  const {load,block}=game(t)
  const first=load()
  first.miss()
  block(k=>k===care)
  previousPurchase(first)
  block()
  for(let n=0;n<10;n++)first.city.record('Other activity '+n)
  const back=load()
  assert.ok(back.city.data.history.every(line=>line.startsWith('Other activity')))
  assert.ok(back.walk.restoreGroceries())
  back.walk.save()
  assert.equal(back.walk.restoreGroceries(),false)
  const done=load()
  assert.equal(done.walk.restoreGroceries(),false)
  done.check(1,0)
  assert.ok(done.city.data.history.every(line=>line.startsWith('Other activity')))
})

for(const economy of [true,false])test(`refusal on walk two retains the first receipt (${economy?'wallet':'cash'})`,t=>{
  const {load,block}=game(t,economy)
  const w=load()
  w.miss()
  w.act('groceries')
  const receipt=w.city.data.groceryReceipt
  nextWalk(w)
  const post=w.city.money?.post
  if(economy)w.city.money.post=()=>false
  else block(k=>k===cityKey)
  w.act('groceries')
  assert.equal(w.city.data.groceryReceipt,receipt)
  w.check(1)
  assert.equal(w.walk.s.repairFor,0)
  if(economy)w.city.money.post=post
  block()
  assert.ok(w.city.save())
  const back=load()
  back.check(1)
  back.act('groceries')
  load().check(2)
})

for(const mode of ['ledger','ledger without city mirror','city cash','untagged ledger','untagged city cash'])
test(`a tab open before a lost care write cannot pay again (${mode})`,t=>{
  const {load,block}=game(t,!mode.endsWith('city cash'))
  const buyer=load()
  buyer.miss()
  const other=load(),offer=other.walk.offer({}),notices=[]
  other.walk.notify=text=>notices.push(text.key)
  block(k=>k===care||mode==='ledger without city mirror'&&k===cityKey)
  if(mode.startsWith('untagged'))previousPurchase(buyer)
  else buyer.act('groceries')
  block()
  offer.perform()
  let checks=0
  const current=other.city.groceryPaymentCurrent.bind(other.city)
  other.city.groceryPaymentCurrent=()=>{checks++;return current()}
  for(let i=0;i<120;i++)other.step(1/60)
  assert.ok(checks<=3,'a stale walk retried storage '+checks+' times')
  assert.equal(other.city.data.cash,45)
  assert.equal(other.walk.s.inventory.groceries,0)
  assert.deepEqual(notices,['pet-walk.notice.save-conflict'])
  const retry=load()
  retry.step(.25)
  retry.check(1)
  load().check(1)
})

for(const legacy of [false,true])test(`a stale tab cannot replay a recovered ${legacy?'untagged':'tagged'} grocery payment`,t=>{
  const {load,block}=game(t)
  const buyer=load()
  buyer.miss()
  block(k=>k===care)
  if(legacy)previousPurchase(buyer)
  else buyer.act('groceries')
  block()
  const other=load(),notices=[]
  other.walk.notify=text=>notices.push(text.key)
  const winner=load()
  winner.step(.25)
  winner.check(1)
  assert.equal(other.walk.restoreGroceries(),false)
  other.walk.save()
  assert.equal(other.walk.s.inventory.groceries,0)
  assert.deepEqual(notices,['pet-walk.notice.save-conflict'])
  load().check(1)
})

for(const economy of [true,false])test(`a second unsaved promise cannot be charged (${economy?'ledger':'city cash'})`,t=>{
  const {load,block}=game(t,economy)
  const w=load()
  w.miss()
  block(k=>k===care)
  w.act('groceries')
  w.check(1)
  nextWalk(w)
  const notices=[]
  w.walk.notify=text=>notices.push(text.key)
  w.act('groceries')
  w.check(1)
  assert.equal(w.walk.s.repairFor,0)
  assert.deepEqual(notices,['pet-walk.notice.grocery-payment-failed'])
  block()
  const back=load()
  back.step(.25)
  back.check(1)
  assert.equal(back.walk.offer({}),undefined)
  back.step(3.25)
  nextWalk(back)
  assert.notEqual(w.walk.s.started,back.walk.s.started)
  back.act('groceries')
  back.check(2)
  load().check(2)
})

test('an unsaved first miss can be saved and paid on retry without another walk',t=>{
  const {load,block}=game(t)
  const w=load()
  block(k=>k===care)
  w.miss()
  w.act('groceries')
  w.check(0)
  block()
  w.act('groceries')
  w.check(1)
  load().check(1)
})

function refundGroceries(service,cents){
  const sale=service.statement(grocer)[0]
  const expected=['player','grocer'].flatMap(owner=>service.wallet(owner)
    .filter(u=>sale.entries.some(e=>e.id===u.id)).map(u=>[u.id,u.revision]))
  const result=service.refund({producer:'grocer-refund',serial:1,actor:'grocer',reason:'returned',
    place:'Waterloo',instant:12,original:sale.sequence,cents,expected})
  assert.equal(result.status,'committed')
}

for(const tagged of [true,false])test(`refund cancels recovery and permits one new ${tagged?'tagged':'legacy'} grocery purchase`,t=>{
  const {load,block}=game(t)
  const w=load()
  w.miss()
  block(k=>k===care)
  if(tagged)w.act('groceries')
  else previousPurchase(w)
  block()
  refundGroceries(w.service,650)
  const back=load()
  back.step(.25)
  assert.equal(back.city.data.cash,45)
  assert.equal(back.service.balance(grocer),0)
  assert.equal(back.walk.s.inventory.groceries,0)
  assert.equal(back.walk.s.money.grocer,0)
  block(k=>k===care)
  back.act('groceries')
  block()
  const paid=load()
  paid.step(.25)
  assert.equal(paid.city.data.cash,38.5)
  assert.equal(paid.service.balance(grocer),650)
  assert.equal(paid.walk.s.inventory.groceries,1)
  assert.equal(paid.walk.s.money.grocer,650)
  assert.equal(paid.walk.offer({}),undefined)
  assert.equal(load().walk.s.inventory.groceries,1)
})

for(const economy of [true,false])for(const saved of ['accepted','promised'])test(
  `Moss cannot be charged when writes stop after ${saved} (${economy?'ledger':'cash'})`,t=>{
    const {load,block}=game(t,economy)
    const w=load()
    w.miss()
    w.act('groceries')
    finishFern(w)
    w.step(0)
    w.act('talk')
    w.act('offer')
    if(saved==='accepted')block(k=>k===care)
    w.act('promise')
    if(saved==='promised')block(k=>k===care)
    w.step(60);w.step(1)
    w.act('groceries')
    w.check(1)
    assert.equal(w.walk.offer({}).pet,'groceries')
    block()
    const retry=load()
    retry.step(.25)
    if(saved==='accepted')retry.act('promise')
    assert.equal(retry.walk.s.started,w.walk.s.started+(saved==='accepted'?.25:0))
    retry.step(60);retry.step(1)
    retry.act('groceries')
    retry.check(2)
    load().check(2)
  })

test('a failed coffee save in this tab can be followed by a cash grocery purchase',t=>{
  const {load,block,storage}=game(t,false)
  const w=load(),notices=[]
  w.walk.notify=field=>notices.push(field.key)
  assert.ok(w.city.save())
  w.miss()
  block(k=>k===cityKey)
  assert.ok(w.city.purchase('coffee'))
  assert.equal(w.city.data.cash,42)
  assert.equal(JSON.parse(storage.get(cityKey)).cash,45)
  block()
  w.act('groceries')
  w.step(500)
  w.act('water')
  const back=load()
  assert.equal(back.city.data.cash,35.5)
  assert.equal(back.walk.s.money.player,3550)
  assert.equal(back.walk.s.inventory.groceries,1)
  assert.equal(back.walk.s.phase,'watered')
  assert.deepEqual(notices,[])
})

test('a local unsaved expense does not block recovery of a previous cash payment',t=>{
  const {load,block}=game(t,false)
  const first=load()
  first.miss()
  block(k=>k===care)
  previousPurchase(first)
  const w=load()
  block(k=>k===cityKey)
  assert.ok(w.city.purchase('coffee'))
  block()
  assert.ok(w.walk.restoreGroceries())
  assert.equal(w.walk.s.inventory.groceries,1)
  assert.equal(w.city.data.cash,35.5)
  assert.ok(w.city.save())
  w.walk.save()
  const back=load()
  assert.equal(back.walk.restoreGroceries(),false)
  assert.equal(back.walk.s.inventory.groceries,1)
  assert.equal(back.city.data.cash,35.5)
})

test('a city save without cash protects the unreadable wallet and allows watering',t=>{
  const {load,storage}=game(t,false)
  const first=load()
  assert.ok(first.city.save())
  first.miss()
  const city=JSON.parse(storage.get(cityKey))
  delete city.cash
  storage.set(cityKey,JSON.stringify(city))
  const w=load(),notices=[]
  w.walk.notify=field=>notices.push(field.key)
  assert.ok(w.city.invalidWallet)
  w.act('groceries')
  assert.equal(w.walk.s.inventory.groceries,0)
  w.step(500)
  w.act('water')
  assert.equal(w.walk.s.phase,'watered')
  assert.equal(load().walk.s.pets[0].water,true)
  assert.equal(storage.get(cityKey),JSON.stringify(city))
  assert.deepEqual(notices,['pet-walk.notice.grocery-payment-failed'])
})

test('a different tab spending cash blocks payment but does not block ordinary care',t=>{
  const {load}=game(t,false)
  const w=load(),notices=[]
  w.walk.notify=field=>notices.push(field.key)
  assert.ok(w.city.save())
  w.miss()
  assert.ok(load().city.purchase('coffee'))
  w.act('groceries')
  assert.equal(w.walk.s.inventory.groceries,0)
  assert.deepEqual(notices,['pet-walk.notice.save-conflict'])
  w.step(500)
  w.act('water')
  assert.equal(w.walk.s.phase,'watered')
  assert.equal(load().city.data.cash,42)
})

for(const access of ['read-only','unreadable'])test(`${access} storage still allows care without a grocery debit`,t=>{
  const {load,block,storage}=game(t,false)
  if(access==='unreadable')localStorage.getItem=()=>{throw Error('Storage unavailable')}
  else block(()=>true)
  const w=load(),notices=[]
  w.walk.notify=field=>notices.push(field.key)
  w.miss()
  w.act('groceries')
  assert.equal(w.city.data.cash,45)
  assert.equal(w.walk.s.inventory.groceries,0)
  finishFern(w)
  assert.equal(w.walk.s.index,1)
  assert.ok(notices.includes('pet-walk.notice.save-failed'))
  assert.equal(storage.has(care),false)
  assert.equal(storage.has(cityKey),false)
})

for(const tagged of [true,false])test(`partial refund leaves one recoverable ${tagged?'tagged':'legacy'} grocery purchase`,t=>{
  const {load,block}=game(t)
  const w=load()
  w.miss()
  block(k=>k===care)
  if(tagged)w.act('groceries')
  else previousPurchase(w)
  block()
  refundGroceries(w.service,100)
  const back=load()
  back.step(.25)
  assert.equal(back.walk.offer({}),undefined)
  assert.equal(back.walk.s.inventory.groceries,1)
  assert.equal(back.walk.s.money.player,3950)
  const again=load()
  again.step(.25)
  assert.equal(again.walk.s.inventory.groceries,1)
  assert.equal(again.city.data.cash,39.5)
  assert.equal(again.service.balance(grocer),550)
  nextWalk(again)
  again.act('groceries')
  const second=load()
  assert.equal(second.walk.s.inventory.groceries,2)
  assert.equal(second.city.data.cash,33)
  assert.equal(second.service.balance(grocer),1200)
})

for(const economy of [true,false])for(const close of ['before','after'])
for(const through of ['water','assign','meal','next'])test(
  `Fern's groceries survive ${through} in another tab (buyer closes ${close}, ${economy?'ledger':'cash'})`,t=>{
    const {load,block,denied,storage}=game(t,economy)
    const original=load()
    original.miss()
    const missed=storage.get(care)
    const buyer=load()
    block(k=>k===care)
    buyer.act('groceries')
    buyer.check(1)
    assert.deepEqual(denied,[care])
    assert.equal(storage.get(care),missed)
    // pagehide retries the care save. The buyer can close while storage
    // is still failing, or after the original tab has tried to move on.
    if(close==='before')buyer.walk.save()
    block()
    if(through==='next')finishFern(original)
    else{
      original.step(500)
      for(const key of ['water','assign','meal']){
        original.act(key)
        if(key===through)break
      }
    }
    if(close==='after')buyer.walk.save()
    original.walk.save()
    const restored=load()
    restored.step(.25)
    restored.check(1)
    assert.equal(restored.walk.s.repairFor,0)
    assert.equal(restored.walk.s.people.Jules.shopping,-1)
    const again=load()
    again.step(.25)
    again.check(1)
    assert.equal(again.walk.s.repairFor,0)
  })

for(const economy of [true,false])for(const resume of ['next','promise','groceries'])test(
  `retrying care writes at ${resume} preserves Fern's paid promise (${economy?'ledger':'cash'})`,t=>{
    const {load,block,storage}=game(t,economy)
    const w=load()
    w.miss()
    const buyer=load()
    block(k=>k===care)
    buyer.act('groceries')
    buyer.walk.save()
    if(resume==='next')block()
    finishFern(w)
    w.step(0)
    w.act('talk')
    w.act('offer')
    if(resume==='promise')block()
    w.act('promise')
    w.step(60);w.step(1)
    if(resume==='groceries')block()
    w.act('groceries')
    w.walk.leave()
    w.walk.save()
    const saved=JSON.parse(storage.get(care))
    assert.equal(saved.index,0)
    assert.equal(saved.missed,true)
    const retry=load()
    retry.step(.25)
    retry.check(1)
    assert.equal(retry.walk.s.repairFor,0)
    load().check(1)
  })

for(const economy of [true,false])test(`other shopping does not prevent the next promise (${economy?'ledger':'cash'})`,t=>{
  const {load}=game(t,economy)
  const w=load()
  w.miss()
  const other=load()
  assert.ok(other.city.purchase('coffee'))
  nextWalk(w)
  const back=load()
  assert.equal(back.city.data.cash,42)
  assert.equal(back.walk.s.index,1)
  assert.equal(back.walk.s.started,w.walk.s.started)
  assert.ok(back.walk.s.missed)
  assert.equal(back.walk.s.inventory.groceries,0)
  assert.equal(back.walk.s.repair,false)
})

for(const mode of ['cash','untagged cash','ledger without city mirror','untagged ledger without history'])test(
  `saving stale city and care data preserves the purchase (${mode})`,t=>{
    const {load,block}=game(t,mode.includes('ledger'))
    const w=load()
    w.miss()
    const buyer=load()
    block(k=>k===care||mode==='ledger without city mirror'&&k===cityKey)
    if(mode.startsWith('untagged'))previousPurchase(buyer)
    else buyer.act('groceries')
    if(mode.endsWith('without history')){
      for(let n=0;n<10;n++)buyer.city.record('Other activity '+n)
    }
    buyer.walk.save()
    block()
    w.city.save()
    finishFern(w)
    w.walk.save()
    for(let i=0;i<2;i++){
      const back=load()
      back.step(.25)
      back.check(1,mode.endsWith('without history')?0:1)
      assert.equal(back.walk.s.repairFor,0)
    }
  })

for(const economy of [true,false])test(`a blocked startup recovery cannot be skipped by advancing care (${economy?'ledger':'cash'})`,t=>{
  const {load,block}=game(t,economy)
  const buyer=load()
  buyer.miss()
  block(k=>k===care)
  buyer.act('groceries')
  block()
  const w=load()
  // The payment was visible on load, but the city changed before recovery.
  assert.ok(load().city.purchase('coffee'))
  assert.equal(w.walk.restoreGroceries(),false)
  finishFern(w)
  w.walk.save()
  for(let n=0;n<2;n++){
    const back=load()
    back.step(.25)
    assert.equal(back.city.data.cash,35.5)
    assert.equal(back.walk.s.inventory.groceries,1)
    assert.equal(back.walk.s.repair,true)
    assert.equal(back.walk.s.repairFor,0)
  }
})

test('malformed city history cannot interrupt either startup or invent a cash payment',t=>{
  const {load,storage}=game(t,false)
  const first=load()
  first.miss()
  assert.ok(first.city.save())
  const data=JSON.parse(storage.get(cityKey))
  data.historyText={}
  storage.set(cityKey,JSON.stringify(data))
  for(let i=0;i<2;i++){
    const back=load()
    assert.equal(back.walk.restoreGroceries(),false)
    back.step(.25)
    assert.equal(back.walk.offer({})?.pet,'groceries')
    assert.equal(back.walk.s.inventory.groceries,0)
    assert.equal(back.city.data.cash,45)
  }
  const row={field:label('pet-walk.history.groceries-for-mina'),line:'Groceries',cents:-650}
  assert.equal(groceryDebits({historyText:[row],history:{0:row.line}}),0)
  assert.equal(groceryDebits({historyText:[row]}),0)
})

test('stale care retries rebuild the ledger once per stored text and local sequence',t=>{
  const {load,block,storage}=game(t)
  const stale=load()
  stale.miss()
  const buyer=load()
  block(k=>k===care)
  buyer.act('groceries')
  block()
  // Each reconstructed ledger replays its rows through post. Count
  // distinct instances so this assertion is independent of machine speed.
  const rebuilt=new Set(),post=Ledger.prototype.post
  t.mock.method(Ledger.prototype,'post',function(...args){
    rebuilt.add(this)
    return post.apply(this,args)
  })
  finishFern(stale)
  stale.step(0)
  stale.act('talk')
  for(let n=0;n<6;n++)stale.step(1.1)
  assert.equal(rebuilt.size,1)
  assert.ok(stale.city.otherTabPaidGroceries())

  const raw=storage.get(wallet)
  storage.set(wallet,raw+' ')
  assert.ok(stale.city.otherTabPaidGroceries())
  assert.equal(rebuilt.size,2)
  stale.city.data.paymentSequence=1
  assert.ok(stale.city.otherTabPaidGroceries())
  assert.equal(rebuilt.size,3)
  stale.city.data.paymentSequence=buyer.city.data.paymentSequence
  assert.equal(stale.city.otherTabPaidGroceries(),false)
  delete stale.city.data.paymentSequence
  assert.ok(stale.city.otherTabPaidGroceries())
  assert.equal(rebuilt.size,4)
  storage.set(wallet,raw)
  refundGroceries(buyer.service,650)
  assert.equal(stale.city.otherTabPaidGroceries(),false)
  const count=rebuilt.size
  assert.equal(stale.city.otherTabPaidGroceries(),false)
  assert.equal(rebuilt.size,count)
})

for(const first of ['buyer','original'])test(`a denied ledger debit cannot escape on pagehide after Next (${first} closes first)`,t=>{
  const {load,block,denied}=game(t)
  const original=load()
  original.miss()
  const buyer=load()
  block(k=>k===wallet)
  buyer.act('groceries')
  assert.ok(denied.includes(wallet))
  block()
  finishFern(original)
  for(const tab of first==='buyer'?[buyer,original]:[original,buyer])tab.close()
  for(let n=0;n<2;n++){
    const back=load()
    back.step(.25)
    back.check(0)
    assert.equal(back.walk.s.index,1)
    assert.equal(back.city.data.groceryReceipt,undefined)
  }
  buyer.check(0)
  assert.equal(buyer.city.data.groceryReceipt,undefined)
})

for(const recovery of ['startup','prompt'])test(`coffee cannot hide an untagged cash payment after ledger upgrade (${recovery})`,t=>{
  const {load,block,storage}=game(t,false)
  const old=load()
  old.miss()
  block(k=>k===care)
  previousPurchase(old)
  assert.equal(old.city.data.cash,38.5)
  assert.equal(old.city.data.groceryReceipt,undefined)
  assert.equal(storage.has(wallet),false)
  const upgraded=load(true)
  if(recovery==='startup')upgraded.step(.25)
  else upgraded.act('groceries')
  assert.equal(upgraded.walk.s.inventory.groceries,1)
  assert.ok(upgraded.city.purchase('coffee'))
  assert.equal(upgraded.city.data.cash,35.5)
  assert.equal(JSON.parse(storage.get(care)).inventory.groceries,0)
  block()
  for(let n=0;n<2;n++){
    const back=load(true)
    back.step(.25)
    if(back.walk.offer({})?.pet==='groceries')back.act('groceries')
    assert.equal(back.city.data.cash,35.5)
    assert.equal(back.walk.s.inventory.groceries,1)
    assert.equal(back.walk.s.money.grocer,650)
    assert.equal(back.walk.s.repair,true)
    assert.equal(back.walk.s.repairFor,0)
    assert.equal(back.city.data.groceryReceipt,upgraded.walk.s.money.groceryReceipt)
    assert.equal(groceryDebits(back.city.data),1)
  }
})
