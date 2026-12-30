import test from 'node:test'
import assert from 'node:assert/strict'
import {Devices} from '../src/device-services.ts'
import {equipment} from '../src/device-market.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

function view(cash){
  const stops=[{id:100063,place:'Arts Quad'},{id:100067,place:'University Shops Plaza'}]
  const city={state:{data:{cash},save(){},remember:()=>({trust:1})},stops,remote:()=>true,bearing:()=> '↗ 82 m',
    show(title,lines,choices){city.page={title,lines,choices}}}
  const devices=Object.assign(Object.create(Devices.prototype),{city,client:'Phone'})
  function listing(key){
    devices.search(key==='fold')
    const row=city.page.choices.find(c=>c[0]===equipment[key].name+' · $'+equipment[key].price)
    assert.ok(row,key)
    row[1]()
    return city.page
  }
  return {city,devices,listing}
}
function read(field,locale='fr-CA'){
  if(Array.isArray(field))return field.map(f=>read(f,locale)).join('\n')
  const result=resolve(field,locale)
  assert.equal(result.fallback,undefined,field.key)
  return result.text
}

test('the listing reports cent-accurate shortfalls without floating point tails',()=>{
  const {lines}=view(17.99).listing('basic')
  assert.match(read(lines,'en-CA'),/\$18 · \$0\.01 short$/)
  assert.match(read(lines),/18\s+\$ · Il manque 0,01\s+\$$/)
  for(const cash of [18,23.70]){
    const full=view(cash).listing('basic').lines
    assert.match(read(full,'en-CA'),/\n\$18$/)
    assert.match(read(full),/\n18\s+\$$/)
  }
})

test('all phone and laptop listings retain both languages while open',()=>{
  const {devices,city,listing}=view(0)
  for(const [model,name,details] of [
    ['basic','Téléphone de 64 Go','Comme neuf selon le vendeur'],
    ['compact','Téléphone de 128 Go','Comme neuf selon le vendeur'],
    ['large','Téléphone de 512 Go','Dos fissuré'],
    ['fold','Portable EliteBook','chargeur inclus']
  ]){
    devices.search(model==='fold')
    assert.match(read(city.page.title),/d’occasion/)
    assert.match(read(city.page.lines),/Aucun dépôt/)
    const row=city.page.choices.find(c=>c[0].startsWith(equipment[model].name))
    assert.ok(read(row.field).startsWith(name))
    const page=listing(model)
    assert.equal(read(page.title),name)
    assert.equal(read(page.title,'en-CA'),equipment[model].name)
    assert.ok(read(page.lines).includes(details))
    assert.ok(read(page.lines,'en-CA').includes(equipment[model].details))
    assert.ok(read(page.lines).includes(city.stops[equipment[model].stop].place))
    for(const c of page.choices)read(c.field)
  }
})

test('meeting controls, inspection terms and offer amounts stay in French',()=>{
  const {devices,city,listing}=view(45)
  listing('large').choices[0][1]()
  assert.equal(read(listing('large').choices[0].field),'Annuler le rendez-vous')
  const seller=city.stops[1]
  city.crowd={hold:seller.id}
  city.facing=()=>true
  const choices=[]
  devices.conversation(seller,choices)
  assert.equal(read(choices[0].field),'Examiner le téléphone de 512 Go')
  choices[0][1]()
  assert.match(read(city.page.lines),/Dos fissuré/)
  assert.match(read(city.page.choices[0].field),/^Offrir 44\s+\$$/)
})
