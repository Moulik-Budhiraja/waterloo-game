// Snapshot measurement, run with Node 24 from the checkout root.
// Assert the observed baseline here, without constraining future gameplay in CI.
import assert from 'node:assert/strict'
import {where,interior} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {PIZZA,CHUNG,FARAH,PHARM,CLINIC} from '../../../../src/plaza.ts'
import {CityState,unopenedOrder} from '../../../../src/city-state.ts'

const doors=new Map()
for(const [id,products] of [[PIZZA,['pizza']],[CHUNG,['meal']],[FARAH,['snack']],[PHARM,[]],[CLINIC,[]]]){
  const l=where(id),r=interior(l,1),points=actions(r),d=l.doors[0]
  doors.set(id,d)
  const service=points.filter(p=>p.product)
  console.log(l.b.shop,id,'door',d.x.toFixed(2),d.z.toFixed(2),
    'staff/visitors',r.patrons.map(t=>t.type),'seats',points.filter(p=>p.seat!==undefined).length,
    'non-seat actions',points.filter(p=>p.seat===undefined).map(p=>p.label))
  assert.deepEqual(service.map(p=>p.product),products)
  assert.equal(points.some(p=>p.clinic),false)
}
for(const [a,b] of [[PIZZA,CHUNG],[PIZZA,FARAH],[PHARM,CLINIC]]){
  const u=doors.get(a),v=doors.get(b)
  console.log('door chord (game metres)',a,b,Math.hypot(u.x-v.x,u.z-v.z).toFixed(2))
}

// Compare the same second purchase, then a handoff to the original resident.
// No UI here. The separate free-roam protocol covers selection and interruption.
const customer={id:100067,x:247.2,z:-244.65,place:'University Shops Plaza'}
for(const first of [null,'pizza','meal']){
  const s=new CityState()
  assert.ok(s.order(customer))
  if(first)assert.ok(s.purchase(first))
  const before=s.data.cash
  assert.equal(s.purchase('snack'),!first)
  assert.equal(s.data.cash,before-(first?0:3))
  assert.equal(s.data.item.type,first??'snack')
  assert.ok(unopenedOrder(s.data.item))
  assert.equal(s.handoff(customer.id+1),false)
  assert.ok(s.handoff(customer.id))
  assert.equal(s.handoff(customer.id),false)
  assert.equal(s.data.cash,53)
  assert.equal(s.data.jobs,1)
  assert.equal(s.data.people[customer.id].lunchReceived,first??'snack')
  console.log(first??'empty','then snack → one receipt, paid once for',s.data.people[customer.id].lunchReceived)
}
