import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fleet,routes} from '../../../src/things/grt-bus-fleet/ledger.ts'

const all=JSON.parse(readFileSync(0,'utf8'))
const day=all.filter(t=>routes.includes(t.route)).sort((a,b)=>a.departure-b.departure||a.block.localeCompare(b.block,'en',{numeric:true}))
const units=new Map(),p=fleet()
let changed=0,substitutes=0
for(const t of day){
  const lease=p.acquire(t)
  assert(lease,'No assignment for '+t.block)
  const last=units.get(t.block)
  if(last){
    assert.equal(lease.handle,last.handle)
    if(last.route!==t.route)changed++
  }
  if(lease.substitution)substitutes++
  units.set(t.block,{route:t.route,handle:lease.handle})
}
assert.equal(new Set([...units.values()].map(u=>u.handle.serial)).size,units.size)
assert.equal(units.size,p.audit().filter(r=>r.assignment).length)
console.log({regional:all.length,cityTrips:day.length,routes:new Set(day.map(t=>t.route)).size,blocks:units.size,changed,substitutes})
