import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {Devices} from '../src/device-services.ts'

for(const client of ['Laptop','Computer','Phone'])test(`${client}: offline receipts, Conversations and Back`,()=>{
  const state=new CityState({getItem:()=>null,setItem(){}})
  let receipt,choices,returned,opened=0
  const city={state,remote:()=>false,phone(){returned=devices.client},
    show(_title,text,menu){receipt=text;choices=menu}}
  const devices=Object.assign(Object.create(Devices.prototype),{city,client,
    conversations:{unread:()=>0,open:()=>opened++}})
  const inbox=devices.a.inbox
  inbox.push({text:'Latest',read:false},{text:'Earlier',read:false})
  function check(text,navigation){
    assert.equal(receipt,text)
    assert.deepEqual(choices.map(c=>c.field.key),['device-services.choice.'+navigation,'phone.home.back',
      ...(client==='Phone'?['device-services.button.conversations']:[])])
  }
  devices.inbox()
  check('Latest','older')
  assert.deepEqual(inbox.map(m=>m.read),[true,false])
  choices[0][1]()
  check('Earlier','newer')
  assert.equal(inbox[1].read,true)
  choices[0][1]()
  check('Latest','older')
  if(client==='Phone'){
    choices[2][1]()
    assert.equal(opened,1)
    delete devices.conversations
    devices.inbox()
    assert.equal(choices.length,2)
  }
  choices[1][1]()
  assert.equal(returned,client)
})
