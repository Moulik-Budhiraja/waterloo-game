import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'
import {Group,Vector2} from 'three'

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

test('window blur stops dispensing and the nozzle can be replaced without another charge',t=>{
  const events=new EventTarget()
  const document={createElement:()=>({style:{},dataset:{}}),body:{append(){}}}
  for(const [key,value] of Object.entries({document,addEventListener:events.addEventListener.bind(events)})){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else delete globalThis[key]})
  }
  const root=new Group()
  for(const name of ['bike','PlayerHelmet','IgnitionKey'])root.add(Object.assign(new Group(),{name}))
  const p={x:203.49,y:0,z:-774.67,elapsed:0},clear={blocked:()=>false}
  const phys={height:()=>0,walls:clear,outdoor:clear},posts=[]
  let saved
  const data={cash:45,keys:['plaza-motorcycle'],cycles:{leg:2,fuel:1,charge:100,guest:2,elapsed:0,
    inventory:{helmet:true},licensed:true,lease:false,debt:0,met:true,hasHelmet:false}}
  const city={data,save(){saved=structuredClone(data);return true},money:{post(reason,delta,party){
    posts.push([reason,delta,party]);data.cash+=delta/100;return true
  }}}
  const c=new Cycles(root,p,phys,{},{},()=>true,()=>[],city,{bones:{Head:new Group()}})
  const press=()=>events.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyF'}))
  press();press();press()
  assert.equal(c.nozzle,3)
  c.step(.01,{})
  c.step(.002,{}) // One more millilitre within the same paid cent.
  events.dispatchEvent(new Event('blur'))
  assert.equal(c.nozzle,4)
  assert.equal(saved.cycles.delivered,6)
  assert.ok(Math.abs(saved.cycles.fuel-1.006)<1e-12)
  assert.equal(saved.cash,44.99)
  const purchased=saved.cycles.fuel
  for(let i=0;i<10;i++)assert.equal(c.step(.01,{}),false)
  press()
  assert.equal(c.nozzle,0)
  c.step(.01,{})
  assert.deepEqual([c.delivered,c.fuel,data.cash],[6,purchased,44.99])
  assert.deepEqual(posts,[['Fuel',-1,'plaza']])
})

function emptyBike(cents=16){
  const c=pump(cents)
  c.city.save=()=>true
  c.p.teleport=(x,y,z)=>Object.assign(c.p,{x,y,z})
  return Object.assign(c,{active:1,mounted:true,helmet:true,fuel:0,leg:2,guest:1,people:()=>[],nozzle:0,delivered:150,
    vehicles:[null,{at:new Vector2(),yaw:0}],phys:{height:()=>0,blocked:()=>false,wet:()=>false},
    changed(){},checkpoint(){}})
}

for(const travel of [false,true])for(const refuse of [false,true])
  test(`${travel?'travel release':'local recovery'} with emergency fuel payment ${refuse?'refused':'accepted'}`,()=>{
    const c=emptyBike()
    c.city.refuse=refuse
    if(travel)assert.equal(c.releaseForTravel(),true)
    else c.recover()
    assert.equal(c.mounted,false)
    assert.equal(c.active,-1)
    assert.equal(c.leg,1)
    assert.equal(c.posts.length,1)
    const [{reason,delta,party,journey}]=c.posts
    assert.deepEqual([reason,delta,party],['Fuel',-16,'plaza'])
    assert.deepEqual([journey.fuel,journey.leg,journey.delivered],[.1,1,150])
    assert.equal(c.resident.cents,refuse?16:0)
    assert.equal(c.fuel,refuse?0:.1)
    assert.equal(c.city.data.cycles.fuel,c.fuel)
    assert.equal(c.city.data.cycles.leg,1)
  })

test('emergency fuel requires sixteen cents and still works without a wallet',()=>{
  const short=emptyBike(15)
  short.recover()
  assert.equal(short.posts.length,0)
  assert.deepEqual([short.mounted,short.fuel,short.resident.cents],[false,0,15])
  const standalone=emptyBike()
  delete standalone.city.money
  standalone.recover()
  assert.deepEqual([standalone.mounted,standalone.fuel,standalone.resident.cents],[false,.1,0])
})

test('after empty recovery only an explicit plaza retry buys emergency fuel once',()=>{
  const c=emptyBike(15),feedback=[]
  Object.assign(c.resident,{title:true,licensed:true})
  c.resident.inventory.helmet=true
  c.bike={};c.life={};c.feedback=(...args)=>feedback.push(args)
  c.recover()
  c.act(true)
  assert.match(c.message,/Not enough cash.*\$0\.16/)
  assert.equal(c.posts.length,0)
  c.resident.cents=100
  c.act(false)
  assert.equal(c.posts.length,0)
  assert.equal(c.mounted,false)
  c.city.refuse=true
  c.act(true)
  assert.equal(c.message,'Fuel payment failed. Try again.')
  assert.equal(c.fuel,0)
  assert.equal(c.resident.cents,100)
  c.city.refuse=false
  c.act(true)
  assert.deepEqual(feedback.at(-1),['cycles','cycleExtra','select'])
  assert.equal(c.posts.at(-1).journey.fuel,.1)
  assert.equal(c.city.data.cycles.fuel,.1)
  c.act(true)
  assert.equal(c.posts.length,2)
  assert.equal(c.resident.cents,84)
  assert.equal(c.fuel,.1)
  c.act(false)
  assert.equal(c.helmet,true)
})

test('empty motorcycle at leg 2 still uses the ordinary pump',()=>{
  const c=emptyBike(100)
  c.mounted=false;c.active=-1;c.bike={};c.life={}
  Object.assign(c.resident,{title:true,licensed:true})
  c.act(true)
  assert.equal(c.nozzle,1)
  assert.equal(c.posts.length,0)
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
