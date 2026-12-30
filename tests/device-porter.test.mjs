import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {Devices} from '../src/device-services.ts'
import {arrange,settle} from '../src/device-market.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId} from '../src/things/inventory-and-ownership/index.ts'

test('Porter pickup restores possession after reload but a signed-out phone still needs pairing',()=>{
  let saved
  const store={getItem:()=>saved,setItem:(_,value)=>{saved=value}}
  const desk={x:-19.936,y:6.788,z:47.16},phone=itemId('city-property','original')
  function session(graph){
    const state=new CityState(store),inv=createInventory(graph)
    bindCity(state,inv,()=>720,n=>'resident/'+n)
    // Skip the model loader; route menu changes through the real access and options callbacks.
    const devices=Object.create(Devices.prototype)
    let choices=[]
    const city=devices.city={state,p:{...desk},life:{seat:{}},panel:{},
      show(_,text,list){choices=list},close(){choices=[];devices.client='Phone'},
      phone(){choices=[];if(!devices.access())devices.options(choices)}}
    city.close()
    const find=key=>choices.find(option=>option.field?.key===key)
    return {city,inv,find,choose(key){const option=find(key);assert.ok(option,key);option[1]()}}
  }
  const first=session(),state=first.city.state
  const seller={id:1,x:247,z:-245,place:'Plaza'}
  state.record('Wages',10)
  assert.ok(arrange(state,'fold',seller))
  assert.ok(settle(state,'fold',1,seller.id,'player'))
  first.city.phone()
  first.choose('phone.home.leave')
  assert.equal(first.inv.get(phone).place.anchor,'Porter')
  assert.equal(state.property.online('phone'),false)

  const {city,inv,find,choose}=session(first.inv.save())
  const pickup='device-services.choice.pick-up-phone'
  city.p.x+=5
  city.phone()
  assert.equal(find(pickup),undefined)
  assert.equal(inv.get(phone).place.anchor,'Porter')
  choose('phone.home.laptop')
  choose('device-services.choice.sign-out-phone')
  choose('device-services.choice.check-phone')
  assert.equal(find(pickup),undefined)
  city.close()
  Object.assign(city.p,desk)
  city.phone()
  choose(pickup)
  assert.deepEqual(inv.get(phone).place,{actor:'player',slot:'pocket2'})
  assert.equal(city.state.data.devices.left,undefined)
  assert.equal(city.state.data.devices.revoked,true)
  assert.equal(city.state.property.online('phone'),false)
  choose('phone.home.laptop')
  choose('device-services.choice.pair-phone')
  assert.equal(city.state.data.devices.revoked,false)
  assert.equal(city.state.property.online('phone'),true)
  assert.ok(find('phone.home.leave'))
})
