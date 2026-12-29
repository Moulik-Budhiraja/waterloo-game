import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {padReader} from '../src/things/locomotion-gaits/drive.ts'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=()=>document.createElement()'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

const device=(index,id,x,y)=>({index,id,connected:true,mapping:'standard',axes:[x,y]})

function fixture(t,hasFocus){
  const reader=padReader()
  const node=()=>Object.assign(new EventTarget(),{after(){},firstElementChild:{style:{}},classList:{toggle(){}}})
  const browser={window:new EventTarget(),document:Object.assign(new EventTarget(),{hidden:false,hasFocus,createElement:node})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const cam={arrows(){},interrupt(){}}
  const controls=new Controls(cam,()=>controls.blocked||!controls.permits('look'),()=>{},()=>{})
  controls.activity=createActivity(()=>controls.clear())
  registerOwners(controls.activity)
  controls.padReset=reader.reset
  function sample(axis,x=0){
    controls.pad=()=>reader.sample([device(0,'A',x,axis)])
    return controls.tick(1/60,cam).forward
  }
  return {controls,sample}
}

test('anchored vehicle entry sees fresh pad movement without permitting walking',t=>{
  const {controls,sample}=fixture(t,()=>true)
  controls.clear()
  assert.ok(controls.activity.begin('enter',{owner:'transport',target:'lot/4'}))
  assert.equal(sample(-1),0)
  assert.equal(controls.padDeflection>.2,false,'held through reset')
  sample(0)
  sample(.21,.21)
  assert.equal(controls.padDeflection>.2,false,'threshold applies to each normalized axis')
  assert.equal(sample(-1),0)
  assert.equal(controls.padDeflection>.2,true)
  sample(0,-1)
  assert.equal(controls.input.right,0)
  assert.equal(controls.padDeflection>.2,true)
  controls.touching=true
  sample(-1)
  assert.equal(controls.padDeflection>.2,false,'touch owns the movement sample')
  controls.touching=false
  sample(1)
  assert.equal(controls.padDeflection>.2,true)
  window.dispatchEvent(new Event('blur'))
  assert.equal(controls.padDeflection>.2,false)
  sample(-1)
  assert.equal(controls.padDeflection>.2,false)
})

test('first connection and fresh snapshots of a held controller keep moving',()=>{
  const {sample}=padReader()
  assert.deepEqual(sample([null]),[0,0])
  for(let i=0;i<3;i++)assert.deepEqual(sample([device(0,'A',0,-1),device(1,'B',1,0)]),[0,1])
})

test('a deflected second pad taking over must center even when both ids match',()=>{
  const {sample}=padReader(),a=device(0,'same',0,-1),b=device(1,'same',0,1)
  assert.deepEqual(sample([a,b]),[0,1])
  assert.deepEqual(sample([{...a,connected:false},b]),[0,0])
  assert.deepEqual(sample([null,b]),[0,0])
  assert.deepEqual(sample([null,device(1,'same',.05,0)]),[0,0])
  assert.deepEqual(sample([null,b]),[0,-1])
})

for(const gap of [false,true])test(gap?'same pad reconnecting after loss needs neutral':'different id replacing a pad in the same slot needs neutral',()=>{
  const {sample}=padReader(),id=gap?'A':'B',held=device(0,id,0,-1)
  assert.deepEqual(sample([device(0,'A',0,-1)]),[0,1])
  if(gap)assert.deepEqual(sample([null]),[0,0])
  assert.deepEqual(sample([held]),[0,0])
  assert.deepEqual(sample([device(0,id,0,0)]),[0,0])
  assert.deepEqual(sample([held]),[0,1])
})

for(const restored of [false,true])test(`visible unfocused ${restored?'pageshow':'startup'} ignores the pad without a blur event`,t=>{
  let focused=restored
  const {sample}=fixture(t,()=>focused)
  if(restored){
    window.dispatchEvent(new Event('pagehide'))
    focused=false
    window.dispatchEvent(new Event('pageshow'))
  }
  assert.equal(sample(0),0)
  assert.equal(sample(-1),0)
  focused=true
  window.dispatchEvent(new Event('focus'))
  assert.equal(sample(0),0)
  assert.equal(sample(-1),1)
})

for(const refocus of [false,true])test(`neutral then forward ${refocus?'after refocus resumes walking':'while blurred keeps the player still'}`,t=>{
  let focused=true,axis=-1
  const {sample}=fixture(t,()=>focused),forward=()=>sample(axis)
  assert.equal(forward(),1)
  focused=false
  window.dispatchEvent(new Event('blur'))
  assert.equal(forward(),0)
  if(refocus){focused=true;window.dispatchEvent(new Event('focus'))}
  axis=0
  assert.equal(forward(),0)
  axis=-1
  assert.equal(forward(),refocus?1:0)
  if(!refocus){
    focused=true
    window.dispatchEvent(new Event('focus'))
    assert.equal(forward(),0,'neutral while blurred must not rearm a held stick')
    axis=0
    assert.equal(forward(),0)
    axis=-1
    assert.equal(forward(),1)
  }
})
