import test from 'node:test'
import assert from 'node:assert/strict'
import {actText,bindFares,crossingText,signOn,start} from '../src/duty.ts'
import {adapter,batch} from '../src/things/economy/city.ts'
import {account,capital,cash,Ledger} from '../src/things/economy/ledger.ts'

const till=account('GRT','till','fares')
function world(saved){
  const ledger=new Ledger(saved?.ledger),day=saved?.day??start()
  if(!saved){
    const opening=batch(ledger,0)
    opening.ensure(capital);opening.ensure(cash,4500)
    signOn(day,[]);day.doors=true
  }
  const city={data:{busDuty:day},refuse:false}
  adapter(city,()=>ledger,apply=>{
    if(city.refuse)return false
    apply(batch(ledger,1))
    // Capture the first wallet checkpoint, before validateText finishes.
    city.checkpoint=JSON.parse(JSON.stringify({ledger:ledger.save(),day}))
    return true
  },()=>true,false)
  bindFares(day,city)
  return {day,city,ledger}
}
function approach(day,index){
  for(let i=0;i<index;i++)day.residents[i].status='aboard'
  day.ramp=day.residents[index].aid
  for(const key of 'taf')actText(day,key)
  assert.equal(day.crossing.index,index)
  return crossingText(day,15)
}

for(const [index,cost] of [[1,300],[2,400]])test(`retry at interrupted ${cost}-cent fare boards once without another debit`,()=>{
  const first=world()
  approach(first.day,index)
  const {day,ledger}=world(first.city.checkpoint),r=day.residents[index]
  const sequence=ledger.sequence,balance=r.cents
  assert.equal(day.crossing.phase,'contact')
  assert.equal(r.validated,false)
  assert.equal(r.paid,0)
  assert.equal(ledger.positions.get(till).cents,cost)
  actText(day,'f');actText(day,'f')
  assert.equal(r.validated,true)
  assert.equal(r.paid,cost)
  assert.equal(r.cents,balance-cost)
  assert.equal(r.expires,day.seconds+7200)
  assert.deepEqual(r.coins,[])
  assert.deepEqual(Object.values(day.receipts),[cost])
  actText(day,'b');crossingText(day,15)
  assert.equal(day.crossing,null)
  assert.equal(r.status,'aboard')
  assert.equal(ledger.sequence,sequence)
  assert.equal(ledger.positions.get(till).cents,cost)
})

test('a genuinely refused fare stays at contact with coins intact until payment succeeds',()=>{
  const {day,city,ledger}=world(),sam=day.residents[2]
  city.refuse=true
  assert.equal(approach(day,2).key,'bus.status.declined')
  assert.equal(actText(day,'f').key,'bus.status.declined')
  actText(day,'b')
  assert.equal(day.crossing.phase,'contact')
  assert.equal(sam.validated,false)
  assert.deepEqual(sam.coins,[200,200])
  assert.equal(sam.cents,400)
  assert.deepEqual(day.receipts,{})
  assert.equal(ledger.positions.has(till),false)
  city.refuse=false
  actText(day,'f')
  assert.equal(sam.validated,true)
  assert.equal(ledger.positions.get(till).cents,400)
})
