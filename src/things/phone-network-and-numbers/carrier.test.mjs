import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './fixture.ts'
import {trials} from '../../../tools/things/phone-network-and-numbers/trials.mjs'
test('power, calendar, handset sales, byte cap, grace and receipt recovery',()=>assert.ok(trials(fixture)))

test('handset boundaries, fastest drain only, rearm and stopped generation',()=>{
  const f=fixture(),p=f.phone,t=f.clock.now().instant
  assert.equal(p.bindDevice('small',86400000,5),true)
  p.activity('torch',true);p.activity('screen',true)
  f.advanceTo(t+1)
  assert.equal(p.status().charge,1)
  assert.equal(p.status().percent,1)
  f.advanceTo(t+2);assert.equal(p.status().charge,0)
  p.power('desk',true);f.advanceTo(t+1800002);assert.equal(p.status().percent,100)
  p.bindDevice('large',259200000,259199951);p.power('pack',true)
  f.advanceTo(t+1800003);assert.equal(p.status().charge,259199999)
  f.advanceTo(t+1800004);assert.equal(p.status().charge,259200000)
  p.bindDevice('small');assert.equal(p.status().charge,86399998)
  p.bindDevice('warn',86400000,17280001);f.advanceTo(t+1800005)
  p.power('desk',true);f.advanceTo(t+1800006);p.power('desk',false)
  f.advanceTo(t+1800054)
  assert.equal(f.trace.filter(e=>e.reason==='20%').length,2)
  f.flush();f.restart()
  assert.equal(p.power('pack',true),false);assert.equal(f.phone.status().mode,'standby')
})

test('an interrupted data response cannot commit and retry costs nothing',()=>{
  const f=fixture(),p=f.phone
  const r={actor:'player',device:'original',channel:'data',event:'job'}
  const h=p.admit(r)
  assert.equal(p.plan().used,1024)
  p.airplane(true);p.airplane(false)
  assert.equal(p.complete(h),false)
  assert.equal(p.admit({...r,bytes:2}),'conflict')
  const retry=p.admit(r)
  assert.equal(p.complete(retry),true);assert.equal(p.complete(retry),false)
  assert.equal(p.plan().used,1024)
  assert.equal(p.admit({...r,bytes:-1}),'invalid')
})

test('a refused handset bill stays suspended until one paid retry, including after reload',()=>{
  const f=fixture(),p=f.phone,event='home:1:3500'
  f.powerSource()
  f.advanceTo(p.plan().due+8*86400000)
  p.reception(4)
  assert.equal(p.status().reason,'suspended')
  const before=f.ledger()
  f.city.money={post(_,cents){
    assert.equal(cents,-3500)
    assert.equal(p.invoice(1).remaining,0)
    assert.equal(f.ledger().payments[0].event,event)
    return false
  }}
  assert.equal(p.pay(event,1,3500),'insufficient funds')
  assert.deepEqual(f.ledger(),before)
  assert.equal(p.plan().arrears,3500)
  assert.equal(p.status().reason,'suspended')
  assert.equal(f.city.data.cash,45)
  delete f.city.money
  assert.equal(p.pay(event,1,3500),'paid')
  assert.equal(p.status().reason,'connected')
  assert.equal(p.pay(event,1,3500),'paid')
  assert.equal(f.city.data.cash,10)
  f.restart()
  assert.equal(f.phone.plan().suspended,false)
  assert.equal(f.phone.plan().arrears,0)
  assert.equal(f.phone.pay(event,1,3500),'paid')
  assert.equal(f.ledger().payments.length,1)
  assert.equal(f.city.data.cash,10)
})

test('unpaid oldest first, terminal payment and city receipt survive history rollover',()=>{
  const f=fixture(),p=f.phone
  f.advanceTo(Date.UTC(2026,10,27))
  assert.equal(p.pay('x',1,3500),'unavailable')
  assert.equal(p.pay('x',2,3500,'terminal'),'invalid')
  assert.equal(p.pay('x',1,3501,'terminal'),'invalid')
  assert.equal(p.pay('x',1,3500,'terminal'),'paid')
  assert.equal(p.pay('y',2,3500,'terminal'),'insufficient funds')
  assert.equal(p.plan().suspended,true)
  for(let i=0;i<12;i++)f.city.record('history')
  f.restart()
  assert.equal(f.phone.pay('x',1,3500,'terminal'),'paid')
  assert.equal(f.city.data.cash,10)
})

import {anniversary,cityAccount,attachEconomy} from './account.ts'
import {CityState} from '../../city-state.ts'
import {createClock} from '../game-clock/index.ts'
import {carrier,validCarrier} from './carrier.ts'

test('a missing minute rolls forward and a fold uses its first occurrence',()=>{
  assert.equal(anniversary(Date.UTC(2027,1,14,7,30),1).due,Date.UTC(2027,2,14,7))
  assert.equal(anniversary(Date.UTC(2027,9,7,5,30),1).due,Date.UTC(2027,10,7,5,30))
})
test('failed city write, retry and migration preserve the partial receipt',()=>{
  let denied=false,text=null,failures=0
  const storage={getItem:()=>text,setItem:(_,v)=>{
    if(denied){failures++;throw Error('denied')}
    text=v
  }}
  const city=new CityState(storage),start=Date.UTC(2026,8,17,21,3),clock=createClock(start)
  const p=carrier(clock,cityAccount(city,start),()=>{})
  p.power('pack',true)
  clock.skip({owner:'test',id:'first',untilMs:p.plan().due,reason:'renew'})
  denied=true
  assert.equal(p.pay('partial',1,3499),'paid')
  assert(failures>0)
  assert.equal(new CityState(storage).data.cash,45)
  assert.equal(city.data.cash,10.01)
  denied=false;city.save()
  const ledger=new CityState(storage).data.phoneAccount
  assert.equal(ledger.payments.length,1)
  const calls=[]
  const a=attachEconomy(ledger,{issue(id,b,h){calls.push([id,b.remaining,h.length]);return true},
    schedule(c){calls.push(c.first)},watch(){return ()=>calls.push('off')}},()=>{})
  a.detach()
  assert.deepEqual(calls,[['player:phone:1',1,1],2,'off'])
  assert.equal(validCarrier({...p.save(),used:1}),false)
})
