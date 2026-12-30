import test from 'node:test'
import assert from 'node:assert/strict'
import {habit,product,opportunities,refusal,exclusion,capacity,candidates,minute,auditStatus} from './policy.ts'

const pause={actor:'a',site:'b',service:'office',exit:'b/front',opportunity:'shift',day:'2026-10-06',
  now:780*minute,start:780*minute,end:790*minute,age:19,alive:true,released:true,open:true,confirmed:true,
  attendance:399,habit:144,starts:2,out:10,back:120,previous:690*minute}
test('one opportunity, one habit and one product across a service day',()=>{
  assert.deepEqual(opportunities(540*minute,1020*minute),[660*minute,840*minute])
  assert.deepEqual(opportunities(0,40*minute,true),[30*minute])
  assert.deepEqual(opportunities(0,39*minute,true),[])
  for(const historical of [false,true]){
    const values=Array.from({length:1000},(_,i)=>habit(i,historical))
    assert.deepEqual(Object.values(Object.groupBy(values,v=>v)).map(a=>a.length),
      historical?[161,10,21,808]:[94,35,16,855])
  }
  assert.equal(product(129,499),'paper')
  assert.equal(product(129,500),'pod')
  assert.equal(refusal(pause),undefined)
  for(const patch of [{age:undefined},{age:18},{alive:false},{attendance:400},{starts:3},{previous:691*minute},
    {back:121},{out:421},{released:false},{confirmed:false},{open:false},{habit:145},{now:788*minute}]){
    assert.ok(refusal({...pause,...patch}))
  }
})
test('nearest edge, body reserve, unknown control, door courtesy and usable width',()=>{
  const g={doors:[[0,0]],zones:[],permitted:true,source:'survey',diningKnown:true,clearance:1.8,hardscape:true}
  assert.equal(exclusion([6.29,0],g),'entrance')
  assert.equal(exclusion([6.30,0],g),undefined)
  assert.equal(exclusion([7,0],{...g,clearance:1.79}),'missing support')
  for(const kind of ['patio','medical','school','recreation','playground','sports','campus','government','hospital']){
    const d=['medical','patio'].includes(kind)?9.30:['campus','government','hospital'].includes(kind)?.3:20.30
    const row={...g,zones:[{kind,polygon:[[10,-2],[10,2],[9,2],[9,-2]]}]}
    assert.equal(exclusion([9.5,0],row),kind)
    assert.equal(exclusion([10+d,0],row),kind)
    assert.equal(exclusion([10+d+.01,0],row),undefined)
  }
  assert.equal(exclusion([8,0],{...g,permitted:false}),'restricted')
})
test('half metre grid, preference, spacing, pending drops and loaded slots',()=>{
  const points=candidates([.13,.28],point=>({point,designated:point[1]===20,wind:Math.abs(point[0]),length:1}))
  assert.deepEqual(points[0].point,[0,20])
  assert.ok(points.every(({point:[x,z]})=>Number.isInteger(2*x)&&Number.isInteger(2*z)&&Math.hypot(x-.13,z-.28)<=30))
  const rows=Array.from({length:8},(_,i)=>({actor:String(i),exit:String(i>>1),point:[i,0],slots:2,radius:.3}))
  assert.equal(capacity(rows,'8','4',[8,0],.3,2,0),'capacity')
  rows.pop()
  assert.equal(capacity(rows,'8','0',[8,0],.3,2,0),'capacity')
  assert.equal(capacity(rows,'8','4',[6.69,0],.3,2,0),'occupied')
  assert.equal(capacity(rows,'8','4',[6.7,0],.3,2,16),undefined)
  assert.equal(capacity(rows,'8','4',[6.7,0],.3,2,17),'capacity')
  for(const [i,status] of ['restricted','unconfirmed use','missing support','missing people','missing route','eligible'].entries()){
    assert.equal(auditStatus(...Array.from({length:5},(_,j)=>j<i)).status,status)
  }
})

import {createInventory} from '../inventory-and-ownership/index.ts'
import {stockroom,emptyStock} from './supply.ts'
import {draw} from './policy.ts'
test('stock waits for a later home visit and never replaces another holder or reuses a serial',()=>{
  const inv=createInventory(),shop=stockroom(inv,()=>780),stock=emptyStock()
  let actor='resident'
  while(draw('ownership',actor)>=850)actor+='a'
  shop.supply(actor,129,stock)
  const held=()=>inv.held(actor).filter(v=>v.def.kind!=='wallet')
  assert.equal(held().length,6)
  assert.equal(held().reduce((n,v)=>n+v.def.mass,0),69)
  const paper=shop.select(actor,'paper')
  const lighter=shop.select(actor,'lighter')
  assert(shop.change(actor,[{kind:'hold',id:paper.id},{kind:'hold',id:lighter.id}]))
  assert(shop.stow(actor,paper.id,paper.place));assert(shop.stow(actor,lighter.id,lighter.place))
  assert(shop.spend(actor,paper.id,28))
  stock.charges=99
  shop.supply(actor,129,stock)
  assert.equal(stock.charges,99)
  assert.equal(inv.get(paper.id).def.condition,'spent')
  shop.supply(actor,129,stock,'2026-10-07')
  assert.equal(stock.charges,100)
  assert.equal(held().length,6)
  assert(!inv.get(paper.id))
  assert.equal(shop.select(actor,'lighter').id,lighter.id)
  stock.charges--
  shop.supply(actor,129,stock,'2026-10-07')
  assert.equal(stock.charges,99)
})
