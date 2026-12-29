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

function returnBike(cents){
  const resident={lease:true,started:0,cents,debt:0,inventory:{}}
  const cycles=Object.assign(Object.create(Cycles.prototype),{
    resident,p:{elapsed:60},bike:{},life:{},phys:{},near:()=>0,enabled:()=>true,people:()=>[],
    vehicles:[{at:{distanceTo:()=>0}}],
    city:{money:{rental(due){resident.cents=Math.max(0,resident.cents-due);return true}}}
  })
  cycles.perform(true)
  assert.equal(resident.lease,false)
  return cycles
}

test('short bicycle return shows the unpaid balance',()=>{
  const cycles=returnBike(100)
  assert.equal(cycles.resident.debt,35)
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
  const cycles=returnBike(200)
  assert.equal(cycles.resident.debt,0)
  assert.equal(cycles.message,'Returned $1.35')
})
