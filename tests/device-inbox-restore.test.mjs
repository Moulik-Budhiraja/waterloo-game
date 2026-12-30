import test from 'node:test'
import assert from 'node:assert/strict'
import {Devices} from '../src/device-services.ts'
import {CityState} from '../src/city-state.ts'
import {account,message} from '../src/device-market.ts'
import {ref,resolve} from '../src/things/localized-text-system/index.ts'

function restore(entries){
  let raw
  const store={getItem:()=>raw,setItem:(_,value)=>raw=value}
  const saved=new CityState(store)
  account(saved).inbox=entries
  saved.save()
  const state=new CityState(store)
  const city={state,remote:()=>false,show:(_,body,choices)=>{city.body=body;city.choices=choices}}
  const devices=Object.assign(Object.create(Devices.prototype),{city,client:'Phone'})
  devices.inbox()
  return {city,devices}
}
const rendered=body=>typeof body==='string'?body:resolve(body,'fr-CA').text

test('old or damaged inbox references fall back to the saved receipt text, even offline',()=>{
  const entries=[
    {text:'Maya · Paid $15 at Arts Quad',field:{key:'old.receipt.paid',args:{}},read:false},
    {text:'Mina · $0.25 due',field:{key:'device-services.button.pay-amount',args:{amount:'25'}},read:false},
    {text:'Ivo · Call back tomorrow',read:false}
  ]
  const {city,devices}=restore(entries)
  for(const [i,entry] of entries.entries()){
    if(i)city.choices.find(c=>c[0]==='Older')[1]()
    assert.equal(rendered(city.body),entry.text)
    assert.equal(devices.a.inbox[i].read,true)
  }
})

test('an intact saved field still changes language when the phone opens offline',()=>{
  const draft={inbox:[]}
  message(draft,ref('device-services.inbox.phone-paired'))
  const {city}=restore(draft.inbox)
  assert.equal(rendered(city.body),'Téléphone jumelé')
  assert.equal(resolve(city.body,'en-CA').text,'Phone paired')
})
