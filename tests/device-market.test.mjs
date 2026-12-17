import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {account,arrange,settle,openDesk} from '../src/device-market.ts'

const arts={id:100063,x:45.34,z:42.96,place:'Arts Quad'}
const plaza={id:100067,x:247.2,z:-244.65,place:'University Shops Plaza'}
function setup(){
  let value
  const store={getItem:()=>value,setItem:(_,text)=>value=text}
  const city=new CityState(store)
  assert.ok(arrange(city,'fold',plaza))
  const buy=(buyer='player')=>settle(city,'fold',1,plaza.id,buyer)
  return {city,buy,reload:()=>new CityState(store)}
}
test('one charge, one owner and receipt beyond activity history',()=>{
  const {city,buy,reload}=setup()
  assert.equal(buy(),false)
  assert.ok(city.order(plaza,arts)&&city.handoff(arts.id)&&city.handoff(plaza.id))
  assert.ok(buy())
  assert.equal(buy(),false)
  assert.equal(city.data.cash,3)
  for(let i=0;i<15;i++)city.record('later')
  const restored=reload()
  assert.equal(account(restored).offers.fold.buyer,'player')
  assert.equal(account(restored).inbox.filter(m=>m.text.includes('$50 paid')).length,1)
  assert.equal(arrange(restored,'fold',plaza),false)
})
test('competing buyer invalidates confirmation without debiting the player',()=>{
  const {city,buy,reload}=setup()
  city.data.cash=53
  assert.ok(buy(123))
  assert.equal(buy(),false)
  assert.equal(reload().data.cash,53)
  assert.equal(account(reload()).offers.fold.buyer,123)
})
test('revocation, custody, stale version, seller identity and trust gate payment',()=>{
  const {city,buy}=setup()
  city.data.cash=53
  const a=account(city)
  a.revoked=true
  assert.equal(buy(),false)
  a.revoked=false
  city.data.custody={}
  assert.equal(buy(),false)
  delete city.data.custody
  assert.equal(settle(city,'fold',2,plaza.id,'player'),false)
  assert.equal(settle(city,'fold',1,arts.id,'player'),false)
  city.remember(plaza.id).trust=-1
  assert.equal(buy(),false)
  assert.equal(city.data.cash,53)
})
test('replacement leaves food intact and persists the active unit',()=>{
  const {city,reload}=setup()
  assert.ok(city.purchase('coffee'))
  assert.ok(arrange(city,'basic',arts))
  assert.ok(settle(city,'basic',2,arts.id,'player'))
  assert.equal(reload().data.item.type,'coffee')
  assert.equal(account(reload()).phone,'basic')
  assert.equal(city.data.cash,24)
})
test('IST opening and closing boundaries',()=>{
  for(let day=0;day<7;day++){
    const start=day===0||day===6?750:540
    assert.equal(openDesk(day,start-1),false)
    assert.equal(openDesk(day,start),true)
    assert.equal(openDesk(day,1229),true)
    assert.equal(openDesk(day,1230),false)
  }
})
