import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,actions,settle,verified,value} from '../src/fleet.ts'
function command(s,extra={}){
 return {id:'cmd'+s.revision,revision:s.revision,minute:740+s.revision,action:actions[s.stage],epoch:s.epoch,...extra}
}
function start(){
 let s=initial()
 for(const action of ['talk','offer'])s=settle(s,command(s,{action}))
 return s
}
function lose(s){
 for(const action of ['leaveKey','loss'])s=settle(s,command(s,{action}))
 return s
}
function advance(n){
 let s=start()
 while(s.stage<n){if(s.stage===6)s=lose(s);s=settle(s,command(s))}
 return s
}
test('round trip including interruption at every commit',()=>{
 let s=start()
 for(const balance of [2500000,700000,453600,453600,452166,452166,452166,452166,452166,388166,386166,2161156,2161156]){
  if(s.stage===6)s=lose(s)
  const c=command(s)
  s=JSON.parse(JSON.stringify(settle(s,c)))
  assert.equal(s.cash.resident,balance)
  assert.equal(settle(s,c),s)
  assert.throws(()=>settle(s,{...c,minute:0}),/conflict/)
 }
 assert.equal(s.cash.buyer,488361)
 assert.deepEqual(s.keys,{seller:0,resident:0,buyer:2})
 assert.equal(s.incident.owner,'resident')
 assert.equal(s.incident.value,1799990)
 assert.equal(s.order.value,1714990)
 assert.equal(s.order.owner,'resident')
 assert.equal(s.order.total,64000)
 assert.equal(value(s),1774990)
 assert.equal(s.km,84002)
 assert.equal(s.ml,14842)
})
test('competing bay and pump, stale key, held transfer, repair dispute',()=>{
 const s=advance(3)
 assert.throws(()=>settle(s,command(s,{epoch:1})))
 s.occupied.shell='visitor'
 assert.throws(()=>settle(s,command(s)))
 const alt=settle(s,command(s,{stop:'petro'}))
 assert.equal(alt.location,'petro')
 const t=advance(5)
 t.occupied.return='visitor'
 assert.throws(()=>settle(t,command(t)))
 assert.equal(settle(t,command(t,{stop:'plaza'})).location,'plaza')
 const r=advance(9)
 assert.throws(()=>settle(r,command(r,{invoice:66001})))
 assert.equal(r.cash.resident,452166)
 const sale=advance(11)
 sale.lien=true
 assert.throws(()=>settle(sale,command(sale)))
 sale.lien=false;sale.cash.buyer=1800000
 assert.throws(()=>settle(sale,command(sale)))
 assert.equal(sale.owner,'resident')
})
test('fuel constraints and mileage evidence',()=>{
 const s=advance(4)
 s.ml=46000
 assert.throws(()=>settle(s,command(s)))
 assert.equal(settle(s,command(s,{litres:.9})).cash.resident,s.cash.resident-129)
 s.energy='bev'
 assert.throws(()=>settle(s,command(s,{litres:.9})))
 const h=start()
 h.history[1].reading=70000
 assert.throws(()=>settle(h,command(h)))
 assert.equal(verified([],84000),false)
 assert.ok(verified([{date:1,reading:50000,unit:'mi'},{date:2,reading:81000,unit:'km'}],81000))
 assert.ok(verified([{date:1,reading:83000,unit:'km'},{date:2,reading:1010,unit:'km',offset:82990}],84000))
})
import {market,groups} from '../src/fleet-market.ts'
test('survey counts keep whole vehicles together',()=>{
 assert.equal(market.length,52)
 assert.equal(market.filter(r=>r.drive==='FWD').length,35)
 assert.equal(groups().size,45)
})
test('a corrected report preserves the claimed reading and refuses payment during review',()=>{
 const s=advance(1)
 const held=settle(s,command(s,{action:'challenge'}))
 assert.throws(()=>settle(held,command(held)),/mileage/)
 assert.equal(held.cash.resident,2500000)
 const corrected=settle(held,command(held,{action:'correct'}))
 assert.match(corrected.evidence[0],/62,000/)
 assert.equal(settle(corrected,command(corrected)).keys.resident,2)
})
test('sell without loss, no repair debit or claim',()=>{
 const s=advance(6)
 const ready=settle(s,command(s,{action:'packet'}))
 const sold=settle(ready,command(ready))
 assert.equal(sold.plate,null)
 assert.equal(sold.owner,'buyer')
 const registered=settle(sold,command(sold))
 assert.equal(registered.plate,'buyer')
 assert.equal(registered.cash.resident,sold.cash.resident)
 assert.equal(sold.incident,null)
 assert.equal(sold.order,null)
 assert.equal(sold.cash.resident,2250156)
 assert.equal(sold.keys.resident,0)
})
test('seller remembers refusal, keys can be retrieved and loss requires a separate report',()=>{
 let s=initial()
 const send=action=>s=settle(s,command(s,{action}))
 assert.throws(()=>send('offer'))
 send('talk');send('low')
 s=JSON.parse(JSON.stringify(s))
 assert.ok(s.refused&&!s.offered)
 send('offer');send('inspect')
 assert.equal(s.owner,'seller')
 s=advance(6)
 assert.throws(()=>send('report'))
 send('leaveKey');send('takeKey')
 assert.throws(()=>send('loss'))
 assert.equal(s.keys.resident,2)
 send('leaveKey');send('loss')
 assert.equal(s.incident,null)
 assert.throws(()=>send('packet'))
 send('report');send('recover')
 assert.equal(s.keys.resident,2)
})
