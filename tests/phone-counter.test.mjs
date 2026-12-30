import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {Encounters} from '../src/encounters.ts'
import {customer,issue} from '../src/supply.ts'

const hooks=registerHooks({load(url,context,next){
  return url.endsWith('.css')?{format:'module',shortCircuit:true,source:''}:next(url,context)
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function counter(point){
  let menu,minute=720,writes=0
  const notices=[],state=new CityState({getItem:()=>null,setItem(){writes++}})
  const city=Object.assign(Object.create(Connections.prototype),{
    state,life:{},drive:{nearby:()=>undefined},p:{elapsed:10},
    crowd:{encounters:new Encounters(),selected:[],flee:new Map()},
    atTill:()=>point.till==='biryani',clock:()=>minute,stockStamp:()=>minute,
    enabled:()=>true,counter:()=>point.product,servicePoint:()=>point,
    devices:{client:'Phone',access:()=>false,options(){}},panel:{hidden:true},
    home(_summary,choices){this.panel.hidden=false;menu=choices},
    close(){this.panel.hidden=true},notify:field=>notices.push(field.key)
  })
  return {city,state,notices,writes:()=>writes,time:m=>minute=m,take(){
    city.phone()
    return menu.find(c=>c.field?.key==='phone.home.take')?.[1]
  }}
}

const manna={till:'biryani',product:'bowl',x:503.366,y:0,z:-633.101}
for(const [minute,reason] of [[300,'closed'],[900,'cashier']])test(`Manna hides Take and rechecks an open offer for ${reason}`,()=>{
  const w=counter(manna)
  const prior=w.take()
  assert.equal(typeof prior,'function')
  w.time(minute)
  if(reason==='cashier')w.state.data.employment={absent:'p0054',phase:'vacancy'}
  prior()
  assert.deepEqual(w.notices,['shifts.status.'+reason])
  assert.equal(w.state.data.item,undefined)
  assert.equal(w.take(),undefined)
  assert.equal(w.city.canTake('bowl',manna),false)
  assert.equal(w.writes(),0)
  w.time(720)
  w.take()()
  assert.equal(w.state.data.item.type,'bowl')
  assert.equal(w.state.data.item.stolen,true)
})

for(const product of ['rocks','sticks','half'])test(`previewing Lazeez ${product} leaves an unopened kitchen unsaved`,()=>{
  const point={product,x:3,y:0,z:3},w=counter(point)
  const before=structuredClone(w.state.data)
  assert.ok(w.city.canTake(product,point))
  assert.deepEqual(w.state.data,before)
  const take=w.take()
  assert.equal(typeof take,'function')
  assert.deepEqual(w.state.data,before)
  assert.equal(w.writes(),0)
  take()
  assert.equal(w.state.data.item.type,product)
  assert.equal(w.state.data.supply.sales,1)
})

test('Take previews the rival sale without saving the batch or resident and rechecks on selection',()=>{
  const w=counter({product:'rocks',x:3,y:0,z:3})
  const live=w.city.stock(),writes=w.writes()
  const before=structuredClone(w.state.data)
  const stale=w.take()
  w.time(721)
  assert.equal(w.take(),undefined)
  assert.deepEqual(w.state.data,before)
  assert.equal(w.writes(),writes)
  stale()
  assert.equal(w.state.data.item,undefined)
  assert.equal(live.rival,true)
  assert.deepEqual(w.notices,['connections.notice.order-changed-check-the-counter-again'])
})

test('Take can preview and accept the next batch without changing the last one on the phone',()=>{
  const w=counter({product:'sticks',x:3,y:0,z:3})
  const old=w.city.stock(),writes=w.writes()
  const before=structuredClone(w.state.data)
  w.time(841)
  const take=w.take()
  assert.equal(typeof take,'function')
  assert.deepEqual(w.state.data,before)
  assert.equal(w.writes(),writes)
  take()
  const {supply,item}=w.state.data
  assert.notEqual(supply,old)
  assert.deepEqual([supply.start,supply.minute,supply.sales,item.type],[840,1,2,'sticks'])
})

for(const change of ['none','sale','sold out'])test(`Take before Lazeez opens rechecks stock after a delayed opening (${change})`,()=>{
  const w=counter({product:'sticks',x:3,y:0,z:3})
  w.city.crowd.encounters.active.set(customer,{})
  const take=w.take()
  assert.equal(typeof take,'function')
  assert.equal(w.state.data.supply,undefined)
  assert.equal(w.writes(),0)
  w.time(721)
  if(change==='sale')assert.ok(issue(w.city.stock(),'rocks'))
  if(change==='sold out'){
    w.city.stock()
    w.time(741)
  }
  take()
  const {item,supply}=w.state.data
  assert.equal(supply.start,721)
  assert.equal(supply.sales,change==='sold out'?0:1)
  assert.equal(item?.type,change==='none'?'sticks':undefined)
  assert.deepEqual(w.notices,change==='none'?['connections.hint.value-amount-left']:
    change==='sale'?['connections.notice.order-changed-check-the-counter-again']:[])
})
