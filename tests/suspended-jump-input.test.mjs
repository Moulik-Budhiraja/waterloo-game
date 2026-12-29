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

for(const rider of [false,true])test(`only full HUD suspension blocks Space for ${rider?'bicycle hops':'walking jumps'}`,t=>{
  const browser={window:new EventTarget(),HTMLElement:class {},HTMLButtonElement:class {},
    document:Object.assign(new EventTarget(),{hasFocus:()=>true,createElement:()=>({
      addEventListener(){},after(){},classList:{toggle(){}},firstElementChild:{style:{}}
    })})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const cam={arrows(){},interrupt(){}}
  const controls=new Controls(cam,()=>controls.blocked||!controls.permits('look'),()=>{},()=>{})
  const activity=controls.activity=createActivity()
  registerOwners(activity)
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
