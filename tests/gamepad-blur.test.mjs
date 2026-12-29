import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {pad} from '../src/things/locomotion-gaits/drive.ts'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=()=>document.createElement()'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

for(const refocus of [false,true])test(`neutral then forward ${refocus?'after refocus resumes walking':'while blurred keeps the player still'}`,t=>{
  let focused=true,neutral=false,axis=-1
  const node=()=>Object.assign(new EventTarget(),{after(){},firstElementChild:{style:{}},classList:{toggle(){}}})
  const browser={window:new EventTarget(),document:Object.assign(new EventTarget(),{hidden:false,hasFocus:()=>focused,createElement:node})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const cam={arrows(){},interrupt(){}}
  const controls=new Controls(cam,()=>controls.blocked||!controls.permits('look'),()=>{},()=>{})
  controls.activity=createActivity(()=>controls.clear())
  registerOwners(controls.activity)
  // Mirror the gait binding for a connected standard pad that keeps reporting axes.
  controls.padReset=()=>{neutral=true}
  controls.pad=()=>{
    const v=pad(0,axis)
    if(!v[0]&&!v[1])neutral=false
    return neutral?[0,0]:v
  }
  const forward=()=>controls.tick(1/60,cam).forward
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
