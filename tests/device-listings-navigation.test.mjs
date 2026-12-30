import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {Devices} from '../src/device-services.ts'

function setup(){
  const state=new CityState({getItem:()=>null,setItem(){}})
  let page,choices,online=true
  const city={state,p:{x:0,z:0},remote:()=>online,bearing:s=>`↑ ${s.x} m`,
    stops:['Arts Quad','University Shops Plaza','UW Station'].map((place,i)=>({place,id:100067+i,x:i+1,z:0})),
    show(title,_text,menu){page=title.key??title;choices=menu},
    listings(){page='listings';choices=[]}}
  const devices=Object.assign(Object.create(Devices.prototype),{city})
  function choose(key,index=0){
    const option=choices.filter(c=>c.field?.key===key)[index]
    assert.ok(option,`${page}: ${key}`)
    option[1]()
  }
  return {devices,state,choose,page:()=>page,back:()=>choose('phone.home.back'),
    items:()=>choices.filter(c=>c.field?.key==='device-services.button.item-amount').map(c=>c.field.args.item.literal),
    connect:value=>{online=value}}
}

const location='device-services.button.place-direction',item='device-services.button.item-amount'
const picker='device-services.page.search-by-location'

test('device detail returns through the selected seller and location picker',()=>{
  const f=setup()
  f.devices.nearby();f.choose(location);f.choose(item)
  assert.equal(f.page(),'64 GB phone')
  f.connect(false);f.back()
  assert.equal(f.page(),'64 GB phone')
  f.connect(true);f.back()
  assert.equal(f.page(),'Arts Quad')
  assert.deepEqual(f.items(),['64 GB phone','128 GB phone'])
  f.back();assert.equal(f.page(),picker)
  f.back();assert.equal(f.page(),'listings')
})

test('empty UW Station results return to the location picker',()=>{
  const f=setup()
  f.devices.nearby();f.choose(location,2)
  assert.equal(f.page(),'UW Station')
  assert.deepEqual(f.items(),[])
  f.back();assert.equal(f.page(),picker)
})

for(const laptop of [false,true])test(`device detail retains the ${laptop?'laptop':'phone'} category`,()=>{
  const f=setup()
  f.devices.search(laptop);f.choose(item);f.back()
  assert.equal(f.page(),laptop?'device-services.page.used-laptops':'device-services.page.used-phones')
  assert.deepEqual(f.items(),laptop?['EliteBook laptop']:['64 GB phone','128 GB phone','512 GB phone'])
  f.back();assert.equal(f.page(),'listings')
})

test('No reply returns to refreshed seller results rather than the old item',()=>{
  const f=setup()
  f.devices.nearby();f.choose(location);f.choose(item)
  f.state.remember(100067).trust=-1
  f.choose('device-services.button.message-name')
  assert.equal(f.page(),'device-services.page.no-reply')
  f.back();assert.equal(f.page(),'Arts Quad')
  assert.deepEqual(f.items(),['64 GB phone','128 GB phone'])
})
