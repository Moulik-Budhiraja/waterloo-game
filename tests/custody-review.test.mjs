import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners,reconcile} from '../src/things/player-activity-state/live.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function review(t,stamp){
  class Element{
    dataset={};children=[];classList={contains:()=>false,add(){},remove(){}}
    append(...nodes){this.children.push(...nodes)}
    replaceChildren(...nodes){this.children=nodes}
    contains(node){return this===node||this.children.some(child=>child.contains?.(node))}
    querySelector(tag){return this.children.find(child=>child.tag===tag)??null}
    setAttribute(){} removeAttribute(){} getAttribute(){return null} focus(){}
  }
  class Button extends Element{}
  const createElement=tag=>Object.assign(tag==='button'?new Button():new Element(),{tag})
  for(const [name,value] of Object.entries({HTMLButtonElement:Button,document:{createElement,createTextNode:textContent=>({textContent}),body:new Element(),documentElement:{lang:'en-CA'}}})){
    const prior=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{value,configurable:true})
    t.after(()=>{if(prior)Object.defineProperty(globalThis,name,prior);else delete globalThis[name]})
  }
  const state=new CityState({getItem:()=>null,setItem(){}}),activity=createActivity()
  registerOwners(activity)
  if(stamp){
    const sender={id:1,x:45,z:43,place:'Arts'}
    state.order({id:3,x:247,z:-244,place:'Plaza'},sender)
    state.handoff(sender.id)
  }
  state.custody.start({index:12,pose:{x:57,z:-432},officer:{x:56,z:-432},trail:[],bag:false})
  const panel=Object.assign(new Element(),{hidden:true})
  const city=Object.assign(Object.create(Connections.prototype),{state,activity,panel,devices:{},crowd:{},p:{elapsed:0},clear(){}})
  const sync=()=>reconcile(activity,undefined,undefined,undefined,{receipt:!!state.custody.receipt},state.custody.held?'detained':'free')
  const button=name=>panel.querySelector('div').children.find(b=>b.dataset.control===name)
  sync();city.review()
  button('Review escape').onclick()
  button('Try escape').onclick()
  const release=button(stamp?'Check in':'Wait for release')
  assert.ok(release)
  city.reviewTick(1/60);sync()
  assert.ok(panel.contains(release))
  assert.equal(activity.can('menuChoice',{owner:'custody'}).allowed,true)
  assert.equal(activity.can('move',{owner:'walker'}).allowed,false)
  return {state,city,activity,release,sync}
}

for(const stamp of [true,false])test(stamp?'successful escape keeps Check in usable through reconciliation without reopening':'failed escape keeps review focused and Wait for release usable',t=>{
  const {state,city,activity,release,sync}=review(t,stamp)
  assert.equal(state.custody.receipt.escaped,stamp)
  assert.equal(activity.read().restraint,stamp?'free':'detained')
  assert.equal(activity.read().focus.page,stamp?'check-in':'custody-review')
  if(!stamp)assert.equal(Math.ceil(state.custody.receipt.remaining),25)
  release.onclick();sync()
  assert.equal(state.custody.receipt,undefined)
  assert.equal(state.data.work,undefined)
  assert.equal(city.open,false)
  assert.equal(activity.can('move',{owner:'walker'}).allowed,true)
  const history=[...state.data.history]
  release.onclick()
  assert.deepEqual(state.data.history,history)
})
