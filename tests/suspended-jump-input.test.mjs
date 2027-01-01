import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=()=>document.createElement()'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

function setup(t,window=new EventTarget()){
  const browser={window,HTMLElement:class {},HTMLButtonElement:class {},
    document:Object.assign(new EventTarget(),{hasFocus:()=>true,createElement:()=>({
      addEventListener(){},after(){},classList:{toggle(){}},firstElementChild:{style:{}}
    })})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const cam={arrows(){},interrupt(){}}
  const controls=new Controls(cam,()=>controls.blocked||!controls.permits('look'),()=>{},()=>{})
  const activity=controls.activity=createActivity()
  registerOwners(activity)
  return {cam,controls,activity}
}

test('Space released on the interaction prompt ends a gameplay hold before UI suppression',t=>{
  // Node EventTarget has no ancestor phases. Dispatch window keyup listeners
  // in capture then bubble order, keeping registration order within each phase.
  const capture=[],bubble=[]
  class KeyboardWindow extends EventTarget{
    addEventListener(type,listener,options){
      if(type!=='keyup')return super.addEventListener(type,listener,options)
      const phase=options===true||options?.capture?capture:bubble
      phase.push(listener)
    }
  }
  const {cam,controls}=setup(t,new KeyboardWindow())
  const prompt=new HTMLButtonElement()
  window.addEventListener('keyup',e=>{
    if(e.target===prompt&&e.code==='Space'){e.preventDefault();e.stopImmediatePropagation()}
  },{capture:true})
  const press=()=>window.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code:'Space'}))
  press()
  const input=controls.tick(1/60,cam)
  assert.equal(input.jumpHeld,true)
  input.jump=false // gameplay consumed the initial edge
  let stopped=false
  const release=Object.assign(new Event('keyup',{cancelable:true}),{code:'Space',stopImmediatePropagation(){stopped=true}})
  Object.defineProperty(release,'target',{value:prompt})
  for(const listener of [...capture,...bubble]){
    listener(release)
    if(stopped)break
  }
  assert.ok(stopped&&release.defaultPrevented)
  assert.equal(controls.tick(1/60,cam).jumpHeld,false)
  press()
  const fresh=controls.tick(1/60,cam)
  assert.ok(fresh.jump&&fresh.jumpHeld)
})

for(const rider of [false,true])test(`only full HUD suspension blocks Space for ${rider?'bicycle hops':'walking jumps'}`,t=>{
  const {cam,controls,activity}=setup(t)
  if(rider)activity.sync('transport',{support:{role:'rider',id:'cycle-0'}})
  function mode(value){
    controls.suspended=value!=='play'
    controls.hudFullySuspended=value==='suspended'
    controls.clear()
  }
  function space(type='keydown',repeat=false){
    window.dispatchEvent(Object.assign(new Event(type),{code:'Space',repeat}))
  }
  function sample(){
    const {jump,jumpHeld}=controls.tick(1/60,cam)
    return [jump,jumpHeld]
  }
  const button=new HTMLButtonElement()
  const activation=new Event('keydown',{cancelable:true})
  Object.defineProperty(activation,'target',{value:button})
  window.dispatchEvent(Object.assign(activation,{code:'Space'}))
  assert.equal(activation.defaultPrevented,false)
  assert.deepEqual(sample(),[false,false])
  space()
  assert.deepEqual(sample(),[true,true])
  space('keyup')

  mode('suspended')
  space()
  assert.equal(controls.keys.has('Space'),false)
  assert.deepEqual(sample(),[false,false])
  mode('recovery')
  space('keydown',true)
  assert.deepEqual(sample(),[false,false])
  space('keyup')
  space()
  assert.deepEqual(sample(),[true,true])
  space('keyup')
  mode('play')
  space()
  assert.deepEqual(sample(),[true,true])
})

test('keys released under Command stop when Command comes up, and Shift stays',t=>{
  const {controls}=setup(t)
  controls.grab=false // W would ask for the pointer
  document.body={classList:{toggle(){}}}
  const edges=[]
  controls.arbitration={enabled:true,edge:(...e)=>edges.push(e)}
  const key=(type,code,meta=false)=>window.dispatchEvent(Object.assign(new Event(type),{code,key:code.startsWith('Meta')?'Meta':code,metaKey:meta}))
  key('keydown','KeyW');key('keydown','ShiftLeft');key('keydown','KeyE')
  key('keydown','MetaLeft',true)
  assert.deepEqual([...controls.keys],['KeyW','ShiftLeft'])
  // macOS reports no keyup for a letter released while Command is down.
  key('keyup','MetaLeft')
  assert.deepEqual([...controls.keys],['ShiftLeft'])
  assert.deepEqual(edges,[['interact',true,'KeyE'],['interact',false,'KeyE']])
  key('keydown','KeyW')
  assert(controls.keys.has('KeyW'))
})

test('a key still held when Command comes up carries on with its next repeat',t=>{
  const {controls}=setup(t)
  controls.grab=false
  document.body={classList:{toggle(){}}}
  const key=(type,code,repeat=false)=>window.dispatchEvent(Object.assign(new Event(type),{code,key:code.startsWith('Meta')?'Meta':code,repeat}))
  const screenshot=()=>{key('keydown','KeyW');key('keydown','MetaLeft');key('keyup','MetaLeft')}
  screenshot()
  assert(!controls.keys.has('KeyW'))
  key('keydown','KeyW',true)
  assert(controls.keys.has('KeyW'))
  // Released, or given up by a menu, it does not come back by itself.
  key('keyup','KeyW');key('keydown','KeyW',true)
  assert(!controls.keys.has('KeyW'))
  screenshot();controls.clear();key('keydown','KeyW',true)
  assert(!controls.keys.has('KeyW'))
})
