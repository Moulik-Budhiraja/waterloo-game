import test from 'node:test'
import assert from 'node:assert/strict'
import {examples,supported,register,verifyFittings} from './fittings.ts'
import {layout} from '../vehicle-framework/carrier.ts'
import {parking} from '../vehicle-framework/parking.ts'
import {roadRow} from '../vehicle-framework/models.ts'
import {fleet} from '../vehicle-catalogue/fleet.ts'
import {complete} from '../vehicle-catalogue/global.ts'
import {sequence} from './sequence.ts'
import {exitClock} from './exit.ts'
import {occupancy} from '../vehicle-framework/occupancy.ts'

test('walkable inferred rises and intact ledger',()=>{
  assert(!supported({...examples.cube,treads:[.35]}))
  assert(!supported({...examples.pickup,rail:false}))
  for(const f of Object.values(examples)){
    assert(supported(f))
    const service={registerSource(r){layout(r.layout);return ()=>{}}}
    const r=register(service,{parking:{key:'A'}},f)
    assert.equal(r.layout.places.length,f.rear?4:2)
    assert.equal(roadRow(f.body).places.length,2)
    const grips=Object.fromEntries(r.layout.passages.map(p=>[p.key,[p.at[0],1,p.at[2]+.8]]))
    const binding={fit:f,grips,trim:{getObjectByName:()=>true}}
    assert(verifyFittings(r.layout,binding))
    assert(!verifyFittings(r.layout,{...binding,grips:{}}))
    if(f.rear)assert(!verifyFittings({...r.layout,places:r.layout.places.slice(0,2)},binding))
    if(f.rail)assert(!verifyFittings(r.layout,{...binding,trim:{getObjectByName:()=>false}}))
  }
})
for(let count=0;count<=2;count++)test(count+' rises, both directions with no marker loss',()=>{
  const events=[],seats=occupancy()
  const a=sequence(seats,{id:'test',actor:'a',place:'rear-left',passage:'rear-left',exit:false},false,()=>true,c=>c(),(e,t)=>events.push([e,t]),count)
  a.advance(.3,()=>true)
  assert(Math.abs(a.fraction-.5)<1e-9)
  a.advance(2,()=>true)
  assert.equal(a.time,1.58+.24*count)
  assert.equal(events.filter(([e])=>e==='tread').length,count)
  assert.equal(seats.occupant('a').place,'rear-left')
  const b=exitClock(false,'key',false,count)
  assert(b.advance(2,(e,t)=>events.push([e,t])))
  assert.equal(b.time,1.3+.24*count)
  assert.equal(events.filter(([e])=>e==='tread').length,count*2)
})
test('each parked place has one path and an independent identity',()=>{
  const seen=new Set(),counts=[0,0,0,0],keyless=[0,0,0,0]
  const rows=counts.map((_,i)=>roadRow(i))
  for(const p of parking){
    counts[p.body]++
    if(!p.alias)keyless[p.body]++
    const row=rows[p.body]
    for(const seat of row.places){
      assert.equal(row.passages.filter(d=>d.key===seat.passage).length,1)
      seen.add(p.source+'/'+seat.key)
    }
  }
  assert.deepEqual(counts,[1681,1673,1701,1608])
  assert.deepEqual(keyless,[31,25,29,25])
  assert.equal(seen.size,13326)
  for(const {rows} of [fleet(),complete()]){
    console.log(rows.length,Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.class)).map(([k,g])=>[k,g.length])),rows.filter(r=>r.installed).map(r=>r.id))
    assert.equal(rows.filter(r=>r.installed).length,rows.length===1324?6:74)
  }
})
