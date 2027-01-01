import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'
import {world} from './wallet-world.mjs'

const source=new URL('../src/cycles.ts',import.meta.url).href
const hooks=registerHooks({load(url,context,nextLoad){
  if(url!==source)return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}
  }).outputText}
}})
const {Cycles}=await import(source).finally(()=>hooks.deregister())

function returnBike(cents,data={},accept=true){
  const resident={lease:true,started:0,cents,debt:0,inventory:{helmet:true}}
  const cycles=Object.assign(Object.create(Cycles.prototype),{
    available:false,helmet:true,charge:83,
    resident,p:{elapsed:60},bike:{},life:{},phys:{},near:()=>0,enabled:()=>true,people:()=>[],
    vehicles:[{at:{distanceTo:()=>0}}],
    city:{data,money:{rental(due){
      cycles.checkpointed=structuredClone(data.cycles)
      if(!accept)return false
      resident.cents=Math.max(0,resident.cents-due);return true
    }}}
  })
  cycles.perform(true)
  assert.equal(resident.lease,!accept)
  return cycles
}

test('short bicycle return shows the unpaid balance',()=>{
  const cycles=returnBike(100)
  assert.equal(cycles.resident.debt,35)
  assert.equal(cycles.checkpointed.lease,false)
  assert.equal(cycles.checkpointed.debt,35)
  assert.equal(cycles.message,'Returned: paid $1.00, $0.35 outstanding')
})

test('rental refusal shows the outstanding balance until the player can cover it',()=>{
  const cycles=returnBike(100),{resident}=cycles,{money}=cycles.city
  money.settleRental=due=>{
    assert.equal(cycles.city.data.cycles.debt,0,'the saved bike is cleared in the same step')
    if(resident.cents<due)return false
    resident.cents-=due;return true
  }
  resident.cents=34
  cycles.perform(false)
  assert.equal(resident.lease,false)
  assert.equal(cycles.message,'Rental unavailable: $0.35 outstanding')
  assert.deepEqual([resident.cents,resident.debt],[34,35])
  resident.cents=500
  cycles.perform(false)
  assert.equal(resident.lease,false)
  assert.equal(cycles.message,'Paid the $0.35 you owed. You can rent again.')
  assert.deepEqual([resident.cents,resident.debt],[465,0])
  cycles.perform(false)
  assert.equal(resident.lease,true)
})

test('fully paid bicycle return keeps the ordinary receipt',()=>{
  const cycles=returnBike(200,{cycles:{lease:true,elapsed:30,debt:0}})
  assert.equal(cycles.checkpointed.lease,false)
  assert.equal(cycles.checkpointed.debt,0)
  assert.equal(cycles.checkpointed.elapsed,60)
  assert.equal(cycles.checkpointed.charge,83)
  assert.equal(cycles.resident.debt,0)
  assert.equal(cycles.message,'Returned $1.35')
})

for(const prior of [false,true])test(`declined rental payment restores ${prior?'existing':'absent'} journey`,()=>{
  const previous=Object.freeze({lease:true,elapsed:30,debt:0})
  const data=prior?{cycles:previous}:{}
  const cycles=returnBike(100,data,false)
  assert.equal(cycles.checkpointed.lease,false)
  assert.equal(cycles.checkpointed.debt,35)
  assert.equal(Object.hasOwn(data,'cycles'),prior)
  if(prior)assert.equal(data.cycles,previous)
  assert.equal(cycles.resident.cents,100)
  assert.equal(cycles.resident.debt,0)
  assert.equal(cycles.available,false)
  assert.equal(cycles.helmet,true)
})

const purse='["player","cash","purse"]',till='["rental","till","cycles"]'
function bike(a){
  const {city}=a,saved=city.data.cycles
  const resident={lease:saved?.lease??false,started:0,debt:saved?.debt??0,inventory:{helmet:true},
    get cents(){return Math.round(city.data.cash*100)}}
  return Object.assign(Object.create(Cycles.prototype),{available:!resident.lease,helmet:false,charge:83,resident,
    p:{elapsed:0,x:0,y:0,z:0},bike:{},life:{},phys:{},near:()=>0,enabled:()=>true,people:()=>[],
    vehicles:[{at:{x:9,y:9,distanceTo:()=>0}}],city,checkpoint(){}})
}
const owed=a=>a.s.obligations('player').filter(b=>b.creditor===till).reduce((n,b)=>n+b.remaining,0)
// The bike, its save and the bill must name one sum. Cash only ever moves to the rental till.
function agree(a,cycles,debt,cash,paid){
  assert.deepEqual([cycles.resident.debt,a.city.data.cycles.debt,owed(a)],[debt,debt,debt])
  assert.deepEqual([a.city.data.cash,a.s.balance(purse),a.s.balance(till)],[cash/100,cash,paid])
}
function indebted(){
  const a=world()
  assert.ok(a.city.money.post('Spent',-4400,'plaza'))
  const cycles=bike(a)
  cycles.perform(false)
  assert.equal(cycles.resident.lease,true)
  cycles.p.elapsed=60
  cycles.perform(true)
  cycles.save()
  agree(a,cycles,35,0,100)
  return {a,cycles}
}

test('a rental debt clears with its bill after a reload and the bike can be rented again',t=>{
  const {a}=indebted(),b=a.reload()
  a.stop()
  let cycles=bike(b)
  cycles.perform(false)
  assert.equal(cycles.message,'Rental unavailable: $0.35 outstanding')
  assert.ok(b.city.money.post('Wages',34,'work'))
  cycles.perform(false)
  agree(b,cycles,35,34,100)
  assert.ok(b.city.money.post('Wages',19966,'work'))
  cycles.perform(false)
  assert.equal(cycles.message,'Paid the $0.35 you owed. You can rent again.')
  agree(b,cycles,0,19965,135)
  const c=b.reload()
  b.stop();t.after(c.stop)
  cycles=bike(c)
  agree(c,cycles,0,19965,135)
  cycles.perform(false)
  assert.equal(cycles.resident.lease,true)
  agree(c,cycles,0,19965,135)
})

test('a refused payment leaves the debt and its bill as they were',t=>{
  const {a,cycles}=indebted()
  t.after(a.stop)
  assert.ok(a.city.money.post('Wages',500,'work'))
  const pay=a.city.money.settleRental
  a.city.money.settleRental=()=>false
  cycles.perform(false)
  assert.equal(cycles.message,'Rental unavailable: $0.35 outstanding')
  agree(a,cycles,35,500,100)
  a.city.money.settleRental=pay
  cycles.perform(false)
  agree(a,cycles,0,465,135)
})

test('a debt from before the wallet is charged once, and one already paid elsewhere isn’t charged again',t=>{
  const old=world()
  t.after(old.stop)
  let cycles=bike(old)
  cycles.resident.debt=35
  cycles.save()
  cycles.perform(false)
  agree(old,cycles,0,4465,35)
  const {a}=indebted()
  t.after(a.stop)
  assert.ok(a.city.money.post('Wages',35,'work'))
  assert.ok(a.city.money.settleRental(35))
  cycles=bike(a)
  assert.deepEqual([cycles.resident.debt,owed(a),a.city.data.cash],[35,0,0])
  cycles.perform(false)
  agree(a,cycles,0,0,135)
})
