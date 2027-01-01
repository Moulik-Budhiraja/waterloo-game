// The real bicycle, its save and the shipped wallet on a flat, empty road.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'
import {Group} from 'three'
import {solve} from '../src/things/bicycle-riding/road.ts'
import {world} from './wallet-world.mjs'

const source=new URL('../src/cycles.ts',import.meta.url).href
const hooks=registerHooks({load(url,context,nextLoad){
  if(url!==source)return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}
  }).outputText}
}})
const {Cycles}=await import(source).finally(()=>hooks.deregister())

function page(t){
  const document={createElement:()=>({style:{},dataset:{}}),body:{append(){}}}
  for(const [key,value] of Object.entries({document,addEventListener(){}})){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]})
  }
}
// Load the bicycle from whatever the city saved, as the game does.
function bicycle(city){
  const root=new Group(),clear={blocked:()=>false}
  for(const name of ['bike','PlayerHelmet','IgnitionKey'])root.add(Object.assign(new Group(),{name}))
  const c=new Cycles(root,{x:0,y:0,z:0,elapsed:0},{height:()=>0,walls:clear,outdoor:clear,blocked:()=>false,wet:()=>false},
    {},{},()=>true,()=>[],city,{bones:{Head:new Group()}})
  c.near=()=>0;c.checkpoint=()=>{}
  c.stand=c.vehicles[0].at.clone()
  return c
}
function rent(c){
  c.perform(false)
  assert.equal(c.resident.lease,true,c.message)
}
// Ride flat out, without the slower limit around the plaza, and report the best speed.
function ride(c,metres){
  let top=0
  c.speed=c.distance=0
  while(c.distance<metres){
    solve(c,{pedal:1,brake:0,steer:0},[],()=>false)
    c.p.elapsed+=1/120;top=Math.max(top,c.speed)
  }
  c.speed=c.distance=0
  c.vehicles[0].at.copy(c.stand)
  return top
}
function giveBack(c){
  c.perform(true)
  assert.equal(c.resident.lease,false,c.message)
  c.save()
}

test('a returned rental bike is charged for the next ride, and the next session',t=>{
  page(t)
  const a=world()
  let c=bicycle(a.city)
  rent(c)
  assert.ok(ride(c,2000)>5.5)
  assert.ok(c.charge<95)
  giveBack(c)
  assert.equal(c.charge,100)
  assert.equal(a.city.data.cycles.charge,100)
  const b=a.reload()
  a.stop();t.after(b.stop)
  c=bicycle(b.city)
  rent(c)
  assert.equal(c.charge,100)
  assert.ok(ride(c,200)>5.5)
})

test('a battery that runs flat mid-rental stays flat through a reload and recovers on return',t=>{
  page(t)
  const a=world()
  let c=bicycle(a.city)
  rent(c)
  c.charge=.2
  ride(c,100)
  assert.equal(c.charge,0)
  c.save()
  const b=a.reload()
  a.stop();t.after(b.stop)
  c=bicycle(b.city)
  assert.equal(c.resident.lease,true)
  assert.equal(c.charge,0,'reloading is not a way to recharge the bike you are riding')
  assert.ok(ride(c,200)<3.1)
  giveBack(c)
  rent(c)
  assert.ok(ride(c,200)>5.5)
})

test('a bike handed back flat in an older save is charged when that save loads',t=>{
  page(t)
  const a=world()
  let c=bicycle(a.city)
  rent(c);giveBack(c)
  a.city.data.cycles.charge=0
  a.city.save()
  const b=a.reload()
  a.stop();t.after(b.stop)
  assert.equal(b.city.data.cycles.charge,0)
  c=bicycle(b.city)
  rent(c)
  assert.ok(ride(c,200)>5.5)
})

test('the meter still counts minutes played, not minutes skipped',t=>{
  page(t)
  const a=world()
  t.after(a.stop)
  const c=bicycle(a.city),before=a.city.data.cash
  rent(c)
  // A clock skip moves the city's time. The player has been riding for 40 seconds.
  c.p.elapsed+=40
  giveBack(c)
  assert.equal(c.message,'Returned $1.35')
  assert.equal(Math.round((before-a.city.data.cash)*100),135)
})
