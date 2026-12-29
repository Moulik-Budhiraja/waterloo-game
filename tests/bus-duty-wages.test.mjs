import test from 'node:test'
import assert from 'node:assert/strict'
import {actText,duty,signOn,start} from '../src/duty.ts'
import {adapter,batch} from '../src/things/economy/city.ts'
import {Ledger,cash,capital} from '../src/things/economy/ledger.ts'

function desk(){
  const day=start(),keys=['lot/4']
  signOn(day,keys);keys.push('lot/7')
  day.stop=7;day.seconds=731;day.receipts.fare=300
  const ledger=new Ledger(),opening=batch(ledger,0)
  opening.ensure(capital);opening.ensure(cash,4500)
  const mirrors=[],history=[]
  const city={data:{keys,busDuty:day},refuse:false,record(note,amount,party,event){
    assert.equal(party,'GRT');assert.equal(event,duty)
    if(!this.money.post('Route 30 wages',Math.round(amount*100),party,event))return false
    history.push(note);return true
  }}
  adapter(city,()=>ledger,apply=>{
    if(city.refuse)return false
    apply(batch(ledger,1));mirrors.push(structuredClone(city.data));return true
  },()=>true,false)
  return {day,keys,city,mirrors,history}
}

for(const prior of [undefined,123])test(`wage refusal restores driver and receipt ${prior} for one paid retry`,()=>{
  const {day,keys,city,mirrors,history}=desk()
  if(prior!==undefined)day.receipts[duty]=prior
  const before=structuredClone(day),receipts=day.receipts
  city.refuse=true
  assert.equal(actText(day,'g',city).key,'bus.status.wage-refused')
  assert.deepEqual(day,before)
  assert.equal(day.inventory,keys);assert.equal(day.receipts,receipts)
  assert.equal(city.data.cash,45);assert.equal(history.length,0)
  city.refuse=false
  assert.equal(actText(day,'g',city).key,'bus.status.pay')
  assert.equal(city.data.cash,52.86)
  assert.equal(mirrors[0].busDuty.owner,'relief')
  assert.equal(mirrors[0].busDuty.receipts[duty],786)
  assert.deepEqual(mirrors[0].keys,['lot/4','lot/7'])
  actText(day,'g',city)
  assert.equal(history.length,1);assert.equal(mirrors.length,1)
})

test('an existing wage event completes the handover without paying twice',()=>{
  const {day,city,keys,history,mirrors}=desk()
  assert.ok(city.money.post('Route 30 wages',786,'GRT',duty))
  assert.equal(actText(day,'g',city).key,'bus.status.pay')
  assert.equal(day.owner,'relief');assert.equal(day.receipts[duty],786)
  assert.deepEqual(keys,['lot/4','lot/7'])
  assert.equal(city.data.cash,52.86);assert.equal(history.length,0);assert.equal(mirrors.length,1)
})
