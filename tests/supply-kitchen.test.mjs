import test from 'node:test'
import assert from 'node:assert/strict'
import {load,transfer,kitchen,kitchenLines,shortage,shortageCaption,shortageReasons} from '../src/supply.ts'
import {ref,resolve} from '../src/things/localized-text-system/index.ts'

function service(){
  const city={data:{people:{}},save(){},remember(){return {trust:0}},record(){}}
  const at=minute=>load(city,720+minute)
  at(0)
  return {city,at}
}
function french(field){
  const result=resolve(field,'fr-CA')
  assert.equal(result.fallback,undefined,field.key)
  return result.text
}
test('Lazeez counter and refused Take translate every shortage, with one price only at the counter',()=>{
  const {at}=service(),opening=at(0)
  for(const [stock,product,amount,en,fr] of [
    [{chicken:0},'sticks',14,'Chicken sold out','Poulet épuisé'],
    [{rice:0},'rocks',14,'Rice delayed','Livraison de riz retardée'],
    [{rice:0,received:45,ready:true},'rocks',14,'Rice sold out','Riz épuisé'],
    [{rice:0,received:45},'half',13,'Rice cooking','Riz en cuisson'],
    [{fries:0},'sticks',14,'Fries sold out','Frites épuisées']
  ]){
    const missing=shortage({...opening,...stock},product)
    assert.equal(missing,en)
    const counter=shortageCaption(missing,amount*100),notice=ref('supply.stock.missing',{reason:shortageReasons[missing]})
    assert.equal(counter.order,undefined)
    assert.equal(counter.label,`${en} · Ask Lin outside · $${amount}`)
    assert.equal(french(counter.text),`${fr} · Parler à Lin dehors · ${amount}\u00a0$`)
    assert.equal(resolve(notice,'en-CA').text,`${en} · Talk to Lin outside by the parked cars`)
    assert.equal(french(notice),`${fr} · Parler à Lin dehors près des voitures stationnées`)
  }
})

function check(s,en,fr){
  assert.equal(kitchen(s),en)
  assert.deepEqual(kitchenLines(s).map(french),fr)
}

test('Lin’s kitchen keeps English diagnostics and translates delivery, cooking and collection',()=>{
  const {city,at}=service()
  check(at(0),'Rice due in 15 min\nFrozen case · pickup in 10 min\n4 half sides of fries left',[
    'Livraison de riz dans 15 min','Caisse de surgelés · ramassage dans 10 min','Demi-portions de frites restantes : 4'])
  assert.ok(transfer(city,at(10),'frozen fries'))
  assert.equal(french(kitchenLines(at(15))[0]),'Le camion de riz est là')
  assert.ok(transfer(city,at(15),'rice'))
  check(at(20),'Cooking rice · 3 min left\nFrozen case donated\n4 spoiled sides · hauler in 10 min',[
    'Cuisson du riz · encore 3 min','Caisse de surgelés donnée','Portions avariées : 4 · ramassage dans 10 min'])
  assert.ok(transfer(city,at(30),'organics'))
  check(at(30),'Rice ready · 4 half sides\nFrozen case donated\n4 spoiled sides collected',[
    'Riz prêt · demi-portions : 4','Caisse de surgelés donnée','Portions avariées ramassées : 4'])
})

test('missed rice delivery and active pickup use the retry and zero-minute timers',()=>{
  const {at}=service()
  check(at(30),'Rice retry in 15 min\nFrozen case · pickup in 40 min\n4 spoiled sides · hauler in 0 min',[
    'Retour du camion de riz dans 15 min','Caisse de surgelés · ramassage dans 40 min','Portions avariées : 4 · ramassage dans 0 min'])
})
