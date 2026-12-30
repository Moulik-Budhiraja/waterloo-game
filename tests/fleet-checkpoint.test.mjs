import test from 'node:test'
import assert from 'node:assert/strict'
import {applyFleet,initial,settle} from '../src/fleet.ts'
import {adapter,batch} from '../src/things/economy/city.ts'
import {Ledger,capital,cash} from '../src/things/economy/ledger.ts'
import {createInventory,itemId} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

function command(s,action){
  return settle(s,{action,id:'step/'+s.revision,revision:s.revision,minute:740+s.revision,epoch:s.epoch})
}

test('Civic purchase and resale mirror the new owner, receipt and VIN at the first wallet checkpoint',()=>{
  const ledger=new Ledger(),opening=batch(ledger,0)
  opening.ensure(capital);opening.ensure(cash,2500000)
  const keys=['lot/4'],city={data:{keys}}
  let refuse=false,checkpoint
  adapter(city,()=>ledger,apply=>{
    if(refuse)return false
    const b=batch(ledger,1)
    apply(b)
    if(b.rows.length)checkpoint=JSON.parse(JSON.stringify(city.data))
    return true
  },()=>true,false)
  for(const action of ['talk','offer','inspect','buy','register','drive','fuel','park','packet','sell']){
    const prior=city.data.fleet,before=structuredClone(prior??initial()),next=command(before,action)
    checkpoint=undefined
    if(['talk','buy','sell'].includes(action)){
      const oldKeys=keys.slice(),balance=city.data.cash
      refuse=true
      assert.equal(applyFleet(city,before,next),false)
      assert.equal(Object.hasOwn(city.data,'fleet'),!!prior)
      assert.equal(city.data.fleet,prior)
      assert.equal(city.data.keys,keys)
      assert.deepEqual(keys,oldKeys)
      assert.equal(city.data.cash,balance)
      assert.equal(checkpoint,undefined)
      refuse=false
    }
    assert.ok(applyFleet(city,before,next))
    assert.equal(city.data.fleet,next)
    assert.equal(city.data.keys,keys)
    if(action==='buy'||action==='sell'){
      assert.deepEqual(checkpoint.fleet,next)
      assert.equal(checkpoint.cash,next.cash.resident/100)
      assert.equal(checkpoint.fleet.owner,action==='buy'?'resident':'buyer')
      assert.deepEqual(checkpoint.keys,action==='buy'?['lot/4',next.vin]:['lot/4','lot/7'])
    }
    if(action==='packet')keys.push('lot/7') // VIN is between unrelated keys when resale is refused.
  }
})

test('Civic inventory sales exclude unrelated wallet changes and replay the original prices',()=>{
  let state=initial()
  const inv=createInventory(),api=adapters(inv,()=>740),car=itemId('fleet',state.vin,1)
  const sales=s=>s.history(car).flatMap(e=>e.terms.sale?[e.terms.sale]:[])
  assert.ok(api.fleet(state))
  for(const action of ['talk','offer','inspect'])state=command(state,action)
  const beforePurchase=inv.save()
  state.cash.resident+=1000 // earned $10 after inspection
  state=command(state,'buy')
  assert.ok(api.fleet(state))
  const purchase={seller:'fleet/seller',buyer:'player',currency:'CAD',cents:1800000}
  assert.deepEqual(sales(inv),[purchase])
  for(const action of ['register','drive','fuel','park','packet']){
    state=command(state,action)
    assert.ok(api.fleet(state))
  }
  const replay=createInventory(JSON.parse(JSON.stringify(beforePurchase)))
  assert.ok(adapters(replay,()=>800).fleet(state))
  assert.deepEqual(sales(replay),[purchase])
  state.cash.resident-=500 // spent $5 after preparing the sale packet
  state=command(state,'sell')
  assert.ok(api.fleet(state))
  const resale={seller:'player',buyer:'fleet/buyer',currency:'CAD',cents:1799990}
  assert.deepEqual(sales(inv),[purchase,resale])
  assert.deepEqual(sales(createInventory(JSON.parse(JSON.stringify(inv.save())))),[purchase,resale])
})

test('standalone Civic purchase still updates cash and keys',()=>{
  let s=initial()
  for(const action of ['talk','offer','inspect'])s=command(s,action)
  const city={data:{keys:[],cash:25000,fleet:s}}
  assert.ok(applyFleet(city,s,command(s,'buy')))
  assert.equal(city.data.cash,7000)
  assert.deepEqual(city.data.keys,[s.vin])
})
