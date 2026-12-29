import test from 'node:test'
import assert from 'node:assert/strict'
import {cargo,counterOffer,issue,load,stockOffer,transfer} from '../src/supply.ts'

test('Lin’s offer expires when the clock reuses live stock at the same pickup minute',()=>{
  const lin={trust:0},history=[]
  const city={data:{people:{}},save(){},remember:()=>lin,record:field=>history.push(field)}
  load(city,720)
  const live=load(city,730),parcel=cargo(live),original=stockOffer(live)
  assert.equal(parcel,'frozen fries')
  assert.ok(original(live))
  assert.equal(original({...live}),false)

  // Advance a detached clock draft, then commit its next service in place.
  const draft={...city,data:structuredClone(city.data),remember:()=>({})}
  Object.assign(live,load(draft,850))
  assert.equal(city.data.supply,live)
  assert.equal(live.start,840)
  assert.equal(live.minute,10)
  assert.equal(cargo(live),parcel)
  const sign=current=>current(city.data.supply)&&transfer(city,live,parcel)
  assert.equal(sign(original),false)
  assert.equal(live.reserve,4)
  assert.equal(lin.trust,0)
  assert.equal(history.length,0)

  const fresh=stockOffer(live)
  assert.ok(sign(fresh))
  assert.equal(live.reserve,0)
  assert.equal(live.rescued,4)
  assert.equal(lin.trust,1)
  assert.equal(history.length,1)
  assert.equal(fresh(load(city,851)),false)
})

test('phone Take tracks the batch and sales, not the minute',()=>{
  const city={data:{people:{}},save(){},remember:()=>({})}
  load(city,720)
  const live=load(city,839),original=counterOffer(live)
  assert.deepEqual([live.minute,live.sales],[119,1])
  assert.ok(original(live))
  assert.equal(original({...live}),false)

  const draft={...city,data:structuredClone(city.data)}
  Object.assign(live,load(draft,841))
  assert.deepEqual([live.start,live.minute,live.sales],[840,1,1])
  const take=current=>current(city.data.supply)&&issue(live,'sticks')
  assert.equal(take(original),false)
  assert.deepEqual([live.chicken,live.fries,live.sales],[3,4,1])

  const fresh=counterOffer(live)
  assert.ok(fresh(load(city,842)))
  assert.ok(take(fresh))
  assert.deepEqual([live.chicken,live.fries,live.sales],[2,2,2])
  assert.equal(take(fresh),false)
  assert.deepEqual([live.chicken,live.fries,live.sales],[2,2,2])
})
