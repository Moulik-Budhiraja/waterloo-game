import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'

const source=new URL('../src/cycles.ts',import.meta.url).href
const hooks=registerHooks({load(url,context,nextLoad){
  if(url!==source)return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}
  }).outputText}
}})
const {Cycles}=await import(source).finally(()=>hooks.deregister())

function returnBike(cents,data={},accept=true){
  const resident={lease:true,started:0,cents,debt:0,inventory:{helmet:true}}
  const cycles=Object.assign(Object.create(Cycles.prototype),{
    available:false,helmet:true,charge:83,
    resident,p:{elapsed:60},bike:{},life:{},phys:{},near:()=>0,enabled:()=>true,people:()=>[],
    vehicles:[{at:{distanceTo:()=>0}}],
    city:{data,money:{rental(due){
      cycles.checkpointed=structuredClone(data.cycles)
      if(!accept)return false
      resident.cents=Math.max(0,resident.cents-due);return true
    }}}
  })
  cycles.perform(true)
  assert.equal(resident.lease,!accept)
  return cycles
}

test('short bicycle return shows the unpaid balance',()=>{
  const cycles=returnBike(100)
  assert.equal(cycles.resident.debt,35)
  assert.equal(cycles.checkpointed.lease,false)
  assert.equal(cycles.checkpointed.debt,35)
  assert.equal(cycles.message,'Returned: paid $1.00, $0.35 outstanding')
})

test('rental refusal shows the outstanding balance even after earning more cash',()=>{
  const cycles=returnBike(100)
  cycles.resident.cents=500
  cycles.perform(false)
  assert.equal(cycles.resident.lease,false)
  assert.equal(cycles.message,'Rental unavailable: $0.35 outstanding')
  assert.equal(cycles.resident.cents,500)
  assert.equal(cycles.resident.debt,35)
})

test('fully paid bicycle return keeps the ordinary receipt',()=>{
  const cycles=returnBike(200,{cycles:{lease:true,elapsed:30,debt:0}})
  assert.equal(cycles.checkpointed.lease,false)
  assert.equal(cycles.checkpointed.debt,0)
  assert.equal(cycles.checkpointed.elapsed,60)
  assert.equal(cycles.checkpointed.charge,83)
  assert.equal(cycles.resident.debt,0)
  assert.equal(cycles.message,'Returned $1.35')
})

for(const prior of [false,true])test(`declined rental payment restores ${prior?'existing':'absent'} journey`,()=>{
  const previous=Object.freeze({lease:true,elapsed:30,debt:0})
  const data=prior?{cycles:previous}:{}
  const cycles=returnBike(100,data,false)
  assert.equal(cycles.checkpointed.lease,false)
  assert.equal(cycles.checkpointed.debt,35)
  assert.equal(Object.hasOwn(data,'cycles'),prior)
  if(prior)assert.equal(data.cycles,previous)
  assert.equal(cycles.resident.cents,100)
  assert.equal(cycles.resident.debt,0)
  assert.equal(cycles.available,false)
  assert.equal(cycles.helmet,true)
})
