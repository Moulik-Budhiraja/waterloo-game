import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'
import {createInventory,itemId} from '../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

const source=new URL('../src/cycles.ts',import.meta.url).href
const hooks=registerHooks({load(url,context,nextLoad){
  if(url!==source)return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}
  }).outputText}
}})
const {Cycles}=await import(source).finally(()=>hooks.deregister())

const lock='plaza-motorcycle',bike=itemId('campus',lock,1),key=itemId('campus','motorcycle-key',1)
test('refused motorcycle sale rolls back the receipt and retry mirrors title even during bicycle hire',()=>{
  const inv=createInventory(),api=adapters(inv,()=>630),keys=[]
  const city={data:{cash:6045,keys,taken:[]},save(){return this.property.save(()=>true)}}
  const binding=bindCity(city,inv,()=>630,String)
  keys.push('unrelated')
  assert.ok(api.city(city.data))
  city.cycleTransfer=apply=>api.motorcycle(binding.settle,apply)
  const resident={lease:true,title:false,inventory:{keys:false},get cents(){return city.data.cash*100}}
  const events=[],cycles=Object.assign(Object.create(Cycles.prototype),{city,resident,boughtAt:-1,p:{elapsed:42},
    checkpoint(){events.push('checkpoint')}})
  let accept=false,mirror
  city.money={post(reason,cents,party){
    events.push([reason,cents,party])
    if(!accept)return false
    city.data.cash+=cents/100
    mirror=structuredClone(city.data)
    return true
  }}
  const receipts=city.data.property.receipts,prior=structuredClone(receipts)
  assert.equal(cycles.buyMotorcycle(),false)
  assert.equal(city.data.keys,keys)
  assert.deepEqual(keys,['unrelated'])
  assert.deepEqual(receipts,prior)
  assert.equal(resident.title,false)
  assert.equal(resident.inventory.keys,false)
  assert.equal(cycles.boughtAt,-1)
  assert.equal(city.data.cash,6045)
  assert.equal(inv.get(bike).owner,'plaza')
  assert.equal(inv.get(key),undefined)
  accept=true
  assert.ok(cycles.buyMotorcycle())
  assert.deepEqual(events,[['Motorcycle',-550000,'plaza'],['Motorcycle',-550000,'plaza'],'checkpoint'])
  assert.deepEqual(mirror.keys,['unrelated',lock])
  assert.equal(mirror.cash,545)
  assert.equal(mirror.property.receipts.length,prior.length+1)
  assert.equal(inv.get(bike).owner,'player')
  assert.equal(inv.get(key).holder,'player')
  assert.equal(resident.title,true)
  assert.equal(resident.inventory.keys,true)
  assert.equal(cycles.boughtAt,42)
})

test('standalone motorcycle sale still deducts the price and saves ownership',()=>{
  const resident={cents:604500,inventory:{keys:false},title:false},city={data:{keys:[]}}
  let saved
  const cycles=Object.assign(Object.create(Cycles.prototype),{resident,city,p:{elapsed:10},
    save(){saved=structuredClone({keys:city.data.keys,cents:resident.cents,title:resident.title})}})
  assert.ok(cycles.buyMotorcycle())
  assert.deepEqual(saved,{keys:[lock],cents:54500,title:true})
})
