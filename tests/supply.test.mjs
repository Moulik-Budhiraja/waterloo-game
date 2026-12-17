import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {load,transfer,shortage,cargo,steward} from '../src/supply.ts'

function fixture(){
  let saved
  const store={getItem:()=>saved,setItem:(_,value)=>saved=value}
  return ()=>new CityState(store)
}
test('last rice box goes to one buyer, including unpaid orders',()=>{
  for(const stolen of [true,false]){
    const restore=fixture(),a=restore()
    load(a,720)
    assert.ok(a.purchase('rocks',stolen))
    const b=restore(),s=load(b,721)
    assert.equal(s.rival,false)
    assert.equal(s.sales,1)
    assert.equal(b.data.item.stolen,stolen)
    assert.equal(b.data.cash,stolen?45:31)
    delete b.data.item
    for(const kind of ['half','rocks'])assert.equal(b.purchase(kind,true),false)
    assert.ok(b.purchase('drink'))
    assert.equal(s.sales,1)
  }
})
test('rival, fries alternative, recovery, cook, organics and reload',()=>{
  const restore=fixture(),a=restore()
  load(a,720)
  const s=load(a,721)
  assert.equal(s.rival,true)
  assert.equal(a.purchase('rocks'),false)
  assert.equal(a.purchase('half',true),false)
  assert.ok(a.purchase('sticks'))
  delete a.data.item
  assert.equal(cargo(load(a,730)),'frozen fries')
  assert.ok(transfer(a,s,'frozen fries'))
  assert.equal(transfer(a,s,'frozen fries'),false)
  assert.ok(transfer(a,load(a,735),'rice'))
  const b=restore(),t=load(b,742)
  assert.equal(shortage(t,'rocks'),'Rice cooking')
  assert.equal(t.waste,2)
  assert.equal(transfer(b,s,'rice'),false)
  load(b,743)
  assert.ok(b.purchase('rocks'))
  assert.ok(transfer(b,load(b,750),'organics'))
  const c=restore(),u=load(c,740)
  assert.deepEqual([u.chicken,u.rice,u.fries,u.rescued,u.waste,u.collected,c.data.cash],[1,2,0,4,0,2,17])
  assert.equal(c.remember(steward).trust,3)
  assert.deepEqual(load(c,810),{...u,minute:90})
})
test('missed windows return on independent routes, stale manifests fail',()=>{
  const a=fixture()()
  load(a,720)
  const s=load(a,735)
  assert.equal(cargo(s),'rice')
  assert.equal(transfer(a,load(a,738),'rice'),false)
  assert.equal(load(a,764).received,-1)
  assert.equal(load(a,772).rice,0)
  assert.equal(load(a,773).rice,4)
  assert.equal(load(a,790).rescued,4)
  assert.equal(s.waste,4)
  assert.equal(load(a,810).collected,4)
  assert.equal(load(a,840).sales,0)
  assert.equal(load(a,840+1441).sales,1)
})
test('insufficient cash, full bag and detention leave the batch intact',()=>{
  const a=fixture()(),s=load(a,720)
  a.data.cash=1
  assert.equal(a.purchase('half'),false)
  a.data.cash=45
  assert.ok(a.purchase('drink'))
  assert.equal(a.purchase('half',true),false)
  delete a.data.item
  a.data.custody={}
  assert.equal(a.purchase('half'),false)
  assert.equal(s.sales,0)
})
test('an absent customer skips the order and an interrupted cook resumes remaining work',async()=>{
  const {cook,customer}=await import('../src/supply.ts')
  const a=fixture()()
  load(a,720)
  const s=load(a,735,id=>id===customer)
  assert.equal(s.rice,2)
  assert.ok(transfer(a,s,'rice'))
  load(a,738)
  load(a,743,id=>id===cook)
  assert.equal(s.work,3)
  assert.equal(s.rice,2)
  load(a,748)
  assert.equal(s.rice,6)
})
