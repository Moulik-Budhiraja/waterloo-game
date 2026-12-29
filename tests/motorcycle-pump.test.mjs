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

function pump(cents=4500){
  const resident={cents,lease:true,started:0,inventory:{keys:true}},posts=[]
  const city={data:{},money:{post(reason,delta,party){
    posts.push({reason,delta,party,journey:structuredClone(city.data.cycles)})
    if(city.refuse)return false
    resident.cents+=delta
    return true
  }}}
  return Object.assign(Object.create(Cycles.prototype),{active:-1,nozzle:3,delivered:0,fuel:1,
    p:{elapsed:0},saveTime:0,near:()=>1,atPump:()=>true,enabled:()=>true,resident,city,posts})
}

test('fuel checkpoint includes delivery during bicycle hire; next refusal stops without dispensing',()=>{
  const c=pump()
  c.step(.02,{})
  const [{reason,delta,party,journey}]=c.posts
  assert.deepEqual([reason,delta,party],['Fuel',-2,'plaza'])
  assert.equal(journey.lease,true)
  assert.equal(journey.fuel,1.01)
  assert.equal(journey.delivered,10)
  const prior=c.city.data.cycles
  c.city.refuse=true
  c.p.elapsed=1
  c.step(.02,{})
  assert.equal(c.city.data.cycles,prior)
  assert.deepEqual(prior,journey)
  assert.equal(c.resident.cents,4498)
  assert.equal(c.fuel,1.01)
  assert.equal(c.delivered,10)
  assert.equal(c.nozzle,4)
  assert.equal(c.message,'Fuel payment failed. Pump stopped.')
})

test('first refused increment leaves an absent Journey absent',()=>{
  const c=pump()
  c.city.refuse=true
  c.step(.02,{})
  assert.equal(Object.hasOwn(c.city.data,'cycles'),false)
  assert.equal(c.fuel,1)
  assert.equal(c.delivered,0)
  assert.equal(c.nozzle,4)
})

test('fractional charges round cumulatively and stop at available cash',()=>{
  const c=pump(2)
  c.step(.01,{});c.step(.01,{});c.step(.01,{})
  assert.deepEqual(c.posts.map(p=>p.delta),[-1,-1])
  assert.equal(c.delivered,12)
  assert.equal(c.resident.cents,0)
  c.step(.01,{})
  assert.equal(c.nozzle,4)
})

test('standalone pump respects tank capacity and two-litre delivery limit',()=>{
  const c=pump()
  delete c.city.money
  c.fuel=11.19
  c.step(.04,{})
  assert.equal(c.fuel,11.2)
  assert.equal(c.resident.cents,4498)
  const full=pump()
  full.delivered=1995
  full.step(.04,{})
  assert.equal(full.delivered,2000)
  assert.equal(full.nozzle,4)
  assert.equal(full.resident.cents,4500)
})
