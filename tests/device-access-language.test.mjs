import test from 'node:test'
import assert from 'node:assert/strict'
import {Devices} from '../src/device-services.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

function read(field){
  const result=resolve(field,'fr-CA')
  assert.equal(result.fallback,undefined,field.key)
  return result.text
}
function desk(){
  const p={x:-19.936,y:6.788,z:47.16}
  const state={data:{},save(){},remember:()=>({trust:0}),record(){}}
  const city={p,state,panel:{},life:{seat:true},remote:()=>true,phone(){},
    show(title,lines,choices){city.page={title,lines,choices}}}
  const devices=Object.assign(Object.create(Devices.prototype),{city,client:'Phone'})
  return {city,devices}
}

test('a French phone left at Dana Porter explains how to get back in',()=>{
  const {devices,city}=desk()
  devices.a.left={...city.p}
  devices.a.authorization=devices.a.phone
  assert.ok(devices.access())
  assert.match(read(city.page.lines),/Téléphone laissé à Dana Porter/)
  assert.deepEqual(city.page.choices.map(c=>read(c.field)),['Récupérer le téléphone','Utiliser l’ordinateur'])
  delete devices.a.left;devices.a.revoked=true
  assert.ok(devices.access())
  assert.match(read(city.page.lines),/Téléphone déconnecté/)
})

test('signing out, re-pairing and reading alerts retain French button and message text',()=>{
  const {city,devices}=desk()
  devices.client='Laptop'
  devices.a.left={...city.p}
  devices.conversations={unread:()=>0,open(){}}
  function act(label,expected){
    const options=[]
    devices.options(options)
    const choice=options.find(c=>c[0]===label)
    assert.equal(read(choice.field),expected)
    choice[1]()
    devices.inbox()
    for(const c of city.page.choices)read(c.field)
    return read(city.page.lines)
  }
  assert.equal(act('Sign out phone','Déconnecter le téléphone'),'Accès du téléphone révoqué')
  delete devices.a.left
  assert.equal(act('Pair phone','Jumeler le téléphone'),'Téléphone jumelé')
})

test('IST gives the opening times and directions in the language active when asked',t=>{
  globalThis.document={documentElement:{lang:'fr-CA'}}
  t.after(()=>{delete globalThis.document})
  const {city,devices}=desk()
  const staff={id:1,x:-2.441,z:37.668,y:6.788}
  city.crowd={hold:1}
  city.near=()=>true
  city.talk=(_,text)=>city.reply=text
  devices.day=()=>1
  devices.a.revoked=true
  const choices=[]
  devices.conversation(staff,choices)
  city.clock=()=>8*60
  choices[0][1]()
  assert.match(city.reply,/9 h.*12 h 30.*20 h 30/)
  document.documentElement.lang='en-CA'
  choices[0][1]()
  assert.match(city.reply,/Weekdays 9:00/)
  document.documentElement.lang='fr-CA'
  city.clock=()=>9*60
  choices[0][1]()
  assert.match(city.reply,/ordinateur du milieu/)
})

test('a seller explains shortfalls and phone pairing requirements in French',t=>{
  globalThis.document={documentElement:{lang:'fr-CA'}}
  t.after(()=>{delete globalThis.document})
  const {devices,city}=desk()
  const seller={id:1,x:0,z:10}
  city.crowd={hold:1}
  city.facing=()=>true
  city.talk=(_,text)=>city.reply=text
  devices.a.offers.basic={seller,amount:18,version:1}
  const choices=[]
  devices.conversation(seller,choices)
  choices[0][1]()
  const offer=city.page.choices[0][1]
  city.state.data.cash=17.99
  offer()
  assert.match(city.reply,/Il te manque 0,01\s+\$/)
  city.state.data.cash=18;devices.a.revoked=true
  offer()
  assert.match(city.reply,/jumelage/)
  devices.a.revoked=false
  offer()
  assert.match(city.reply,/Approche-toi/)
})
