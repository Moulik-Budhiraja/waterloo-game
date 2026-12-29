import test from 'node:test'
import assert from 'node:assert/strict'
import {start,saveSignOn} from '../src/duty.ts'
import {createInventory,itemId,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

const pack=itemId('city-property','pack'),cab=itemId('campus','cab',1)
function desk(full=false){
  const inv=createInventory(),api=adapters(inv,()=>630)
  inv.register('city-property',1,{units:[{key:'pack',owner:'player',def:profiles.pack,place:{actor:'player',slot:'back'}}]})
  api.meal({item:'renison-token',dirty:0})
  if(full)inv.register('contents',1,{units:Array.from({length:11},(_,i)=>({key:String(i),owner:'player',
    def:profiles.card,place:{parent:pack,slot:'main'}}))})
  const day=start(),keys=day.inventory=['lot/4','lot/7']
  const city={data:{keys},outcome:()=>api.city(city.data),durable:true,
    save(){if(!this.outcome()||!this.durable)return false;this.saved=structuredClone(this.data);return true}}
  assert.ok(city.outcome())
  return {inv,city,day,keys}
}

test('full pack refuses desk sign-on without assigning a driver; retry saves one key',()=>{
  const {inv,city,day,keys}=desk(true)
  assert.equal(saveSignOn(day,city),false)
  assert.equal(day.owner,'depot')
  assert.equal('busDuty' in city.data,false)
  assert.equal(city.saved,undefined)
  assert.equal(day.inventory,keys)
  assert.equal(city.data.keys,keys)
  assert.deepEqual(keys,['lot/4','lot/7'])
  assert.equal(inv.get(cab),undefined)
  const q={actor:'player',producer:'contents',minute:630,serial:inv.serial('contents'),expected:{},
    changes:[{kind:'drop',id:itemId('contents','0'),place:{anchor:'floor',offsite:true}}]}
  const plan=inv.preview(q)
  assert.equal(plan.status,'valid',plan.reason)
  assert.equal(inv.commit({...q,expected:plan.expected}).status,'committed')
  assert.ok(saveSignOn(day,city))
  assert.equal(city.saved.busDuty.owner,'driver')
  assert.equal(city.data.busDuty,day)
  assert.equal(day.inventory,keys)
  assert.deepEqual(city.saved.keys,['lot/4','lot/7','cab key'])
  assert.equal(inv.get(cab).place.parent,pack)
})

test('persistence failure revokes the projected key, but failed resume keeps the driver and key',()=>{
  const {inv,city,day,keys}=desk()
  city.data.busDuty=day
  city.durable=false
  assert.equal(saveSignOn(day,city),false)
  assert.equal(city.data.busDuty,day)
  assert.equal(day.owner,'depot')
  assert.deepEqual(keys,['lot/4','lot/7'])
  assert.equal(inv.get(cab).place.anchor,'depot')
  assert.equal(inv.get(cab).def.credentials[0].revoked,true)
  city.durable=true
  assert.ok(saveSignOn(day,city))
  day.stop=2;day.seconds=245
  const before=structuredClone(day)
  city.durable=false
  assert.equal(saveSignOn(day,city),false)
  assert.deepEqual(day,before)
  assert.equal(city.data.busDuty,day)
  assert.equal(day.inventory,keys)
  assert.equal(inv.get(cab).holder,'player')
  assert.equal(inv.get(cab).def.credentials[0].revoked,false)
  city.durable=true
  assert.ok(saveSignOn(day,city))
  assert.deepEqual(city.saved.busDuty,before)
})
