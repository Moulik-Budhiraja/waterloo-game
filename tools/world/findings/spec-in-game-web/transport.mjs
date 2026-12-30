// Run against the real routing and carrier services with a browser-style missing key.
import assert from 'node:assert/strict'
import {CityState} from '../../../../src/city-state.ts'
import {createClock} from '../../../../src/things/game-clock/index.ts'
import {carrier} from '../../../../src/things/phone-network-and-numbers/carrier.ts'
import {cityAccount} from '../../../../src/things/phone-network-and-numbers/account.ts'
import {network} from '../../../../src/things/phone-network-and-numbers/network.ts'
import {routing} from '../../../../src/things/phone-network-and-numbers/routing.ts'

const start=Date.parse('2026-09-17T21:03:00Z')
const bytes=new TextEncoder().encode(JSON.stringify(['café',1])).length
assert.equal(bytes,11)
for(const initial of [null,'']){
  let raw=initial,denied=false
  const storage={getItem:()=>raw,setItem:(_,value)=>{if(denied)throw Error('denied');raw=value}}
  const city=new CityState(storage),clock=createClock(start)
  assert.equal(city.invalidWallet,initial==='')
  const phone=carrier(clock,cityAccount(city,start),()=>{})
  const lines=network({snapshot:()=>({people:[]}),get:id=>({id}),current:()=>({}),fact:()=>true},undefined,[],()=>{})
  const route=routing(phone,lines,()=> 'outside')
  const req={actor:'player',channel:'data',event:'web-read',device:'original',bytes}
  const read=route.admit(req)
  assert.equal(typeof read,'object')
  route.location({place:'LIB',grade:2,level:1,x:0,y:0,z:0})
  assert.equal(route.can(req),'weak signal')
  assert.equal(route.complete(read),false)
  route.location('outside')
  assert.equal(route.complete(route.admit(req)),true)
  assert.equal(route.admit(req),'duplicate')
  assert.equal(phone.plan().used,bytes)
  phone.power('pack',true)
  clock.skip({owner:'test',id:'first',untilMs:phone.plan().due,reason:'renew'})
  denied=true
  assert.equal(phone.pay('partial',1,3499),'paid')
  assert.equal(new CityState(storage).data.cash,45)
  denied=false
  assert.equal(city.save(),initial===null)
  const after=new CityState(storage).data
  assert.equal(after.phoneAccount?.payments.length??0,initial===null?1:0)
  assert.equal(phone.pay('final',1,1),'paid')
  const restored=new CityState(storage).data
  assert.equal(restored.cash,initial===null?10:45)
  console.log({initial,bytes,partial:after.cash,restored:restored.cash,payments:restored.phoneAccount?.payments.length??0})
  route.stop();phone.stop();lines.stop();clock.stop()
}
