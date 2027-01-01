import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {ref} from '../localized-text-system/index.ts'
import {CityState,prices,key} from '../../city-state.ts'
import {connect,account,accepts} from './thing.ts'
import {recover} from './city.ts'
import {createInventory,itemId} from '../inventory-and-ownership/index.ts'
import {bindCity} from '../inventory-and-ownership/city.ts'
import {adapters} from '../inventory-and-ownership/providers.ts'
import {applyFleet,initial,settle as settleFleet} from '../../fleet.ts'
import {arrange,purchases,settle} from '../../device-market.ts'
import {fares,start,validate} from '../../duty.ts'
import {shiftPage} from '../../shifts.ts'
import {load} from '../../supply.ts'
import {readFileSync} from 'node:fs'
const money='waterloo.thing.1.economy'
const contact={id:1,x:1,z:2,place:'Quad'}
function world(db=new Map(),options={}){
  const ctrl=new AbortController(),cleanup=[],inv=createInventory(options.inventory),listeners=[]
  const storage={getItem:k=>db.get(k)??null,setItem(k,v){if(options.cityDenied)throw Error('quota');db.set(k,v)}}
  // Recovery is a startup read only. Subsequent saves see other tabs' writes.
  let opening=true
  const city=new CityState({...storage,getItem:k=>opening?recover(storage,storage.getItem(k)):storage.getItem(k)})
  opening=false
  bindCity(city,inv,()=>10,n=>'citizen/'+n)
  const record=JSON.parse(db.get(money)??'null')
  let snap={status:record?'durable':'empty',record}
  const store={snapshot:id=>id==='economy'?snap:{status:'empty'},watch(id,f){listeners.push(f);return ()=>{}}}
  const instance=connect({city:{state:city},saved:record?.data,signal:ctrl.signal,get:id=>id==='save-state'?store:inv,
    checkpoint(){
      const data=instance.save?.()
      if(!data)return
      assert.ok(accepts(data))
      const record={version:1,data}
      snap={status:options.denied?'pending':'durable',record}
      if(!options.denied)db.set(money,JSON.stringify(record))
      listeners.forEach(fn=>fn(snap))
    },onCleanup:f=>cleanup.push(f)},{city:true,seed:[],authorize:()=>true,instant:Date.UTC(2026,11,19,17)})
  return {city,db,inv,s:instance.service,stop(){ctrl.abort();cleanup.reverse().forEach(f=>f())}}
}
test('a stale wallet cannot overwrite city progress saved after a newer payment',()=>{
  const {city:a,db}=world()
  assert.ok(a.record('Funding',100))
  const b=world(db).city
  assert.equal(b.data.cash,145)
  assert.ok(b.save())
  assert.ok(b.save())
  a.data.jobs=1
  assert.ok(a.save())
  assert.equal(JSON.parse(db.get(key)).jobs,1)
  b.data.jobs=2
  assert.ok(b.save(),'external changes at the same payment sequence still permit saving')
  assert.equal(JSON.parse(db.get(key)).jobs,2)
  assert.ok(b.save())
  assert.ok(a.record('Second',20))
  assert.ok(JSON.parse(db.get(key)).paymentSequence>b.data.paymentSequence)
  a.data.keys.push('cab key')
  assert.ok(a.save())
  const latest=db.get(key)
  assert.ok(JSON.parse(latest).keys.includes('cab key'))
  assert.equal(b.save(),false)
  assert.equal(db.get(key),latest)
  const next=world(db).city
  assert.equal(next.data.cash,165)
  assert.ok(next.data.keys.includes('cab key'))
})
test('wallet refusal restores the last rice box before a single paid retry and reload',()=>{
  const first=world(),{city,inv,db}=first,api=adapters(inv,()=>720)
  city.outcome=()=>api.city(city.data)
  const stock=load(city,720),before=structuredClone(stock),book=structuredClone(city.data.property)
  const graph=inv.save(),stored=new Map(db),post=city.money.post
  let attempted
  city.money.post=(_reason,cents)=>{
    attempted=[cents,stock.chicken,stock.rice,stock.sales,city.data.item?.type]
    return false
  }
  assert.equal(city.purchase('rocks'),false)
  assert.deepEqual(attempted,[-1400,3,0,1,'rocks'])
  assert.equal(city.data.supply,stock)
  assert.deepEqual(stock,before)
  assert.equal(city.data.cash,45)
  assert.equal(city.data.item,undefined)
  assert.deepEqual(city.data.property,book)
  assert.deepEqual(inv.save(),graph)
  assert.deepEqual(db,stored)

  city.money.post=post
  assert.ok(city.purchase('rocks'))
  const food=city.data.property.food
  for(const {city:c,inv:i} of [first,world(new Map(db),{inventory:JSON.parse(JSON.stringify(inv.save()))})]){
    const d=c.data
    assert.deepEqual(d.supply,{...before,chicken:3,rice:0,sales:1})
    assert.equal(d.cash,31)
    assert.equal(d.item.type,'rocks')
    assert.equal(d.property.receipts.length,book.receipts.length+1)
    assert.equal(d.property.food,food)
    assert.equal(i.get(food).holder,'player')
    assert.equal(i.byProvider('kitchen').filter(v=>v.def.kind==='rice').length,0)
    assert.equal(i.byProvider('kitchen').filter(v=>v.def.kind==='chicken').length,3)
  }
})
test('adopt, recover between ledger and city writes, preserve completed handoff and identity',()=>{
  for(const product of Object.keys(prices)){
    const {city,db}=world(new Map(),{cityDenied:true})
    assert.ok(city.order(contact))
    assert.ok(city.purchase(product))
    const next=world(db).city
    assert.equal(next.data.item.type,product)
    assert.equal(next.data.cash,45-prices[product])
    assert.ok(next.handoff(1))
    const last=world(db).city
    assert.equal(last.data.cash,53)
    assert.equal(last.handoff(1),false)
    assert.equal(last.data.jobs,1)
  }
})
for(const kind of ['lunch','message'])test(`refused ${kind} payout leaves delivery available for one paid retry`,()=>{
  const {city,db,inv}=world(),d=city.data,lines=[]
  const sender=kind==='message'?{...contact,id:2,x:86}:undefined
  assert.ok(city.order(contact,sender))
  assert.ok(sender?city.handoff(sender.id):city.purchase('meal'))
  const {work,item}=d,food=d.property.food,before=structuredClone(d),graph=inv.save()
  const payout=work.fee+(item?prices[item.type]:0)
  city.residents={ensure(){},flush(){},line:(id,line)=>lines.push([id,line])}
  const post=city.money.post
  city.money.post=()=>{city.money.post=post;return false}
  const refusals=[]
  const refused=()=>refusals.push(structuredClone(d))
  assert.equal(city.handoff(contact.id,refused),false)
  assert.deepEqual(refusals,[before])
  assert.equal(d.work,work)
  assert.equal(d.item,item)
  assert.deepEqual(structuredClone(d),before)
  assert.deepEqual(inv.save(),graph)
  if(food)assert.equal(inv.get(food).holder,'player')
  assert.deepEqual(lines,[])

  assert.ok(city.handoff(contact.id,refused))
  assert.equal(refusals.length,1)
  assert.deepEqual(lines,[[contact.id,'handoff']])
  if(food)assert.equal(inv.get(food).holder,'citizen/1')
  const next=world(db).city
  assert.equal(next.handoff(contact.id,refused),false)
  assert.equal(refusals.length,1)
  assert.equal(next.data.cash,before.cash+payout)
  assert.equal(next.data.jobs,1)
  assert.equal(next.data.devices.inbox.length,before.devices.inbox.length+1)
  assert.equal(next.data.devices.inbox[0].field.key,'city-state.inbox.name-paid-amount')
})
test('session-only sale cannot leak through old city saves',()=>{
  const options={denied:true},{city,db}=world(new Map(),options)
  assert.ok(city.purchase('coffee'))
  assert.equal(city.data.cash,42)
  assert.equal(db.size,0)
  assert.equal(world(db).city.data.cash,45)
  options.denied=false
  city.save()
  assert.equal(world(db).city.data.cash,42)
})
test('the last pack slot buys one car-share key and full-pack access reuses it',()=>{
  const {city,inv}=world(),pack=itemId('city-property','pack')
  const member='lot/4',other='lot/5'
  inv.register('supplies',1,{units:Array.from({length:11},(_,i)=>({
    key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}
  }))})
  assert.equal(inv.get(pack).loads.main.slots,1)
  assert.ok(city.access(member,true,[]))
  assert.equal(city.data.cash,33)
  assert.deepEqual(city.data.keys,[member])
  assert.equal(inv.get(pack).loads.main.slots,0)
  const [card]=inv.keysFor(member)
  assert.deepEqual(card.place,{parent:pack,slot:'main'})
  assert.ok(inv.access('player',card.id,member,'drive',{minute:10}).physical)

  assert.ok(city.access(member,true,[]))
  assert.equal(city.data.cash,33)
  assert.deepEqual(city.data.keys,[member])
  assert.deepEqual(inv.keysFor(member).map(k=>k.id),[card.id])
  // Another car goes on the same card, so it needs no more room.
  assert.ok(city.access(other,true,[]))
  assert.equal(city.data.cash,21)
  assert.equal(inv.get(pack).loads.main.slots,0)
  const [both]=inv.keysFor(other)
  assert.deepEqual(inv.keysFor(member).map(k=>k.id),[both.id])
  for(const lock of [member,other])assert.ok(inv.access('player',both.id,lock,'drive',{minute:10}).physical)
})
test('a pack full of other things refuses a first car-share card without a charge',()=>{
  const {city,inv}=world(),pack=itemId('city-property','pack')
  inv.register('supplies',1,{units:Array.from({length:12},(_,i)=>({
    key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}
  }))})
  for(const pay of [true,false])assert.equal(city.access('lot/5',pay,[]),false)
  assert.equal(city.data.cash,45)
  assert.deepEqual([city.data.keys,city.data.taken,inv.keysFor('lot/5')],[[],[],[]])
})
for(const fine of [10,50])test(`first restitution checkpoint restores reports for a $${fine} fine`,()=>{
  const {city,db}=world()
  city.incident('Test',fine,[1])
  const repay=city.money.repay
  let checkpoint
  city.money.repay=()=>{
    const accepted=repay()
    if(accepted)checkpoint=new Map(db)
    return accepted
  }
  city.repay()
  assert.ok(checkpoint)
  const next=world(checkpoint).city
  assert.equal(next.data.cash,Math.max(0,45-fine))
  assert.equal(next.data.owed,Math.max(0,fine-45))
  assert.equal(next.data.reports,fine>45?1:0)
  if(fine===10)assert.ok(next.access('cab',true,[]))
})

test('Wallet refreshes a changed repayment amount before accepting a second click',async()=>{
  const hooks=registerHooks({load(url,context,nextLoad){
    if(!url.endsWith('.css'))return nextLoad(url,context)
    return {format:'module',shortCircuit:true,source:''}
  }})
  const {Connections}=await import('../../connections.ts').finally(()=>hooks.deregister())
  for(const increase of [true,false]){
    const {city,db,stop}=world()
    city.incident('Shoplifting',22,[1])
    let menu
    const phone=Object.assign(Object.create(Connections.prototype),{
      state:city,show(_title,_lines,choices){menu=choices}
    })
    const repay=()=>menu.find(c=>c.field?.key==='wallet.history.repay')
    phone.wallet()
    const original=repay()
    assert.deepEqual(original.field,ref('wallet.history.repay',{amount:2200}))
    if(increase)city.incident('Assault',25,[2])
    else assert.ok(city.record('Purchase',-30))
    const before=new Map(db),cash=increase?45:15,owed=increase?47:22
    original[1]()
    assert.deepEqual(db,before)
    assert.deepEqual([city.data.cash,city.data.owed],[cash,owed])
    assert.deepEqual(repay().field,ref('wallet.history.repay',{amount:cash*100}))
    repay()[1]()
    assert.deepEqual([city.data.cash,city.data.owed],[0,owed-cash])
    assert.equal(repay(),undefined)
    stop()
  }
})

test('refused full restitution preserves reports and permits a paid retry',()=>{
  const {city,db}=world()
  city.incident('a',10,[1]);city.incident('b',5,[2])
  const repay=city.money.repay,before=new Map(db)
  city.money.repay=()=>false
  city.repay()
  assert.equal(city.data.reports,2)
  assert.equal(city.data.owed,15)
  assert.equal(city.data.cash,45)
  assert.deepEqual(db,before)
  city.money.repay=repay
  city.repay()
  assert.equal(city.data.reports,0)
  assert.equal(city.data.owed,0)
  assert.equal(city.data.cash,30)
})

test('restitution oldest first, no repeated membership, stale offer or rider charge',()=>{
  const {city,db,s}=world()
  city.incident('a',30,[5]);city.incident('b',20,[2])
  city.repay()
  assert.deepEqual(s.obligations('player').map(i=>i.remaining),[0,500])
  const next=world(db).city
  next.record('Repair',30)
  next.repay()
  assert.equal(next.data.owed,0)
  assert.equal(next.data.reports,0)
  assert.ok(next.access('cab',true,[]));assert.ok(next.access('cab',true,[]))
  assert.equal(next.data.cash,13)
  assert.ok(arrange(next,'basic',contact))
  assert.equal(settle(next,'basic',1,1,'player'),false)
  const t=start(),r=t.residents[1]
  r.cents=1;fares.set(t,next.money.fare)
  validate(t,r);validate(t,r)
  assert.equal(r.cents,-299)
  const reload=world(db)
  next.save()
  assert.equal(world(db).s.balance(account('GRT','till','fares')),300)
  assert.equal(reload.city.data.cash,13)
})
test('bound roster lesson receipts persist and a stopped wallet fails closed',()=>{
  const {city,db,stop}=world()
  const c={people:JSON.parse(readFileSync('public/assets/population.json')).people,day:20804,minute:660,here:true,busy:false,customer:9000000018}
  for(const label of ['Call shift lead','Available until 22:00','Send résumé','Ask the cook','Attend lesson','Attend lesson','Attend lesson']){
    shiftPage(city,c).choices.get(label)()
    c.minute=city.data.employment.minute
    city.save()
  }
  assert.equal(world(db).city.data.cash,99)
  stop()
  assert.throws(()=>city.record('Pay',1),{name:'AbortError'})
})
test('rental credits available cents and keeps the shortfall separate from city restitution',()=>{
  const {city,db}=world()
  assert.ok(city.money.rental(4550))
  city.save()
  const {s,city:next}=world(db)
  assert.equal(s.balance(account('rental','till','cycles')),4500)
  assert.equal(next.data.owed,0)
  assert.equal(next.data.cash,0)
  assert.equal(s.obligations('player')[0].remaining,50)
})
test('refused Civic recovery leaves the reported loss intact; retry replays the rekey without a sale',()=>{
  const {city,inv,db}=world(),api=adapters(inv,()=>10),d=city.data
  city.outcome=()=>api.city(d)
  assert.ok(city.record('Savings',24955))
  const run=action=>{
    const before=structuredClone(d.fleet??initial())
    before.cash.resident=Math.round(d.cash*100)
    const next=settleFleet(before,{action,id:'test/'+before.revision,revision:before.revision,minute:10,epoch:before.epoch})
    return api.fleet(next,city.property.settle,()=>applyFleet(city,before,next)&&city.record(action))
  }
  for(const action of ['talk','offer','inspect','buy','register','drive','fuel','park','leaveKey','loss','report'])
    assert.ok(run(action),action)
  const lost=d.fleet,car=itemId('fleet',lost.vin,1),graph=inv.save(),prior=structuredClone(d),stored=new Map(db)
  assert.equal(lost.epoch,2)
  assert.equal(inv.get(car).place.anchor,'missing')
  const post=city.money.fleet
  city.money.fleet=()=>false
  assert.equal(run('recover'),false)
  assert.equal(d.fleet,lost)
  assert.deepEqual(d,prior)
  assert.deepEqual(inv.save(),graph)
  assert.deepEqual(db,stored)
  assert.ok(api.city(d))
  city.money.fleet=post
  assert.ok(run('recover'))
  assert.equal(d.property.receipts.length,prior.property.receipts.length+1)
  const terms=d.property.receipts.at(-1)
  assert.equal(terms.producer,'fleet')
  assert.equal(terms.actor,'player')
  assert.equal(terms.sale,undefined)
  assert.equal(d.cash,prior.cash)
  for(const snapshot of [graph,inv.save()]){
    const restored=world(new Map(db),{inventory:JSON.parse(JSON.stringify(snapshot))})
    const {city:c,inv:i}=restored
    assert.equal(c.data.fleet.epoch,3)
    assert.equal(c.data.fleet.incident.open,false)
    assert.equal(i.get(car).def.condition,'3')
    assert.equal(i.get(car).place.anchor,lost.location)
    assert.equal(i.keysFor(lost.vin).filter(v=>v.holder==='player').length,2)
    assert.ok(c.property.canDrive(lost.vin))
    assert.ok(adapters(i,()=>10).city(c.data))
  }
})
test('a refused phone upgrade keeps the original usable and a retry pairs and charges once',()=>{
  const first=world(),{city,inv,db}=first,original=itemId('city-property','original')
  const pocket={actor:'player',slot:'pocket2'},paired=[]
  assert.ok(arrange(city,'basic',contact))
  const {version}=city.data.devices.offers.basic
  const buy=c=>settle(c,'basic',version,contact.id,'player')
  const watch=c=>purchases.set(c,()=>paired.push(c.data.devices.phone))
  watch(city)
  const before=structuredClone(city.data.devices),trust=city.remember(contact.id).trust,graph=inv.save()
  const post=city.money.post
  city.money.post=()=>{city.money.post=post;return false}
  assert.equal(buy(city),false)
  assert.equal(city.data.cash,45)
  assert.deepEqual(city.data.devices,before)
  assert.equal(city.remember(contact.id).trust,trust)
  assert.deepEqual(inv.save(),graph)
  assert.deepEqual(inv.get(original).place,pocket)
  assert.ok(city.property.online('phone'))
  assert.deepEqual(paired,[])

  assert.ok(buy(city))
  const replacement=city.data.property.units.basic
  for(const w of [first,world(db)]){
    const {city:c,inv:i}=w
    watch(c)
    assert.equal(buy(c),false)
    assert.equal(c.data.cash,27)
    assert.equal(c.data.devices.phone,'basic')
    assert.equal(c.data.devices.offers.basic.buyer,'player')
    assert.equal(c.data.devices.inbox.filter(m=>m.field?.key==='device-market.inbox.item-amount-paid-at-place').length,1)
    assert.deepEqual(i.get(original).place,{parent:itemId('city-property','pack'),slot:'main'})
    assert.equal(i.get(replacement).owner,'player')
    assert.deepEqual(i.get(replacement).place,pocket)
    assert.ok(c.property.online('phone'))
  }
  assert.deepEqual(paired,['basic'])
})
test('a refused rival sale retries once and the first wallet checkpoint includes the sale',()=>{
  const first=world(),{city,db,inv}=first
  assert.ok(arrange(city,'basic',contact))
  const sell=c=>settle(c,'basic',1,1,2)
  const {offers,inbox}=city.data.devices,offer=offers.basic,meeting=inbox[0]
  const before=structuredClone(city.data.devices),graph=inv.save(),stored=new Map(db)
  const rival=city.money.rival
  city.money.rival=()=>false
  assert.equal(sell(city),false)
  assert.deepEqual(city.data.devices,before)
  assert.equal(offers.basic,offer)
  assert.equal(inbox[0],meeting)
  assert.equal(city.data.cash,45)
  assert.deepEqual(inv.save(),graph)
  assert.deepEqual(db,stored)

  let checkpoint
  city.money.rival=(...args)=>{
    const accepted=rival(...args)
    if(accepted)checkpoint=new Map(db)
    return accepted
  }
  assert.ok(sell(city))
  assert.ok(checkpoint)
  for(const {city:c,s,inv:i} of [first,world(checkpoint),world(db)]){
    assert.equal(c.data.devices.offers.basic.buyer,2)
    assert.equal(i.get(c.data.property.units.basic).owner,'citizen/2')
    assert.equal(sell(c),false)
    assert.equal(c.data.devices.inbox.filter(m=>m.field?.key==='device-market.inbox.item-sold-to-another-buyer').length,1)
    assert.equal(s.balance(account('seller/1','clearing','external')),1800)
    assert.equal(c.data.cash,45)
  }
})
test('malformed and out-of-range city records never become spendable defaults',()=>{
  for(const raw of ['{','null',...['45',1e11].map(cash=>JSON.stringify({cash,history:[],people:{},keys:[],taken:[]}))]){
    const db=new Map([[key,raw]]),{city}=world(db)
    assert.equal(city.purchase('coffee'),false)
    assert.equal(city.save(),false)
    assert.equal(db.get(key),raw)
    assert.equal(db.has(money),false)
  }
})
