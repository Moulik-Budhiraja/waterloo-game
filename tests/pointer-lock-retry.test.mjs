import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const inputURL=new URL('../src/input.ts',import.meta.url).href
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL===inputURL&&specifier==='./hud.ts')return {shortCircuit:true,url:'data:text/javascript,export const el=id=>document.getElementById(id)'}
  return next(specifier,context)
}})
const {Controls}=await import(inputURL).finally(()=>hooks.deregister())

function fixture(t){
  let requests=0,timeout
  const scene=Object.assign(new EventTarget(),{requestPointerLock(){requests++}})
  const browser={innerWidth:800,innerHeight:600,
    window:Object.assign(new EventTarget(),{setTimeout(fn,ms){assert.equal(ms,1000);timeout=fn;return 0}}),
    document:Object.assign(new EventTarget(),{body:{classList:{toggle(){}}},pointerLockElement:null,
      getElementById:id=>id==='scene'?scene:{after(){}},createElement:()=>({}),
      exitPointerLock(){this.pointerLockElement=null}})}
  Object.assign(globalThis,browser)
  t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
  const rotations=[]
  const controls=new Controls({views:{active:false},camera:{aspect:1},rotate:(x,y)=>rotations.push([x,y])},()=>false,()=>{},()=>{})
  function move(movementX,movementY){
    const event=Object.assign(new Event('mousemove'),{buttons:0,movementX,movementY})
    Object.defineProperty(event,'target',{value:scene})
    document.dispatchEvent(event)
  }
  function click(){
    window.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'mouse'}))
    scene.dispatchEvent(Object.assign(new Event('mousedown'),{button:0}))
    window.dispatchEvent(Object.assign(new Event('mouseup'),{button:0}))
  }
  function grant(){
    document.pointerLockElement=scene
    document.dispatchEvent(new Event('pointerlockchange'))
  }
  click()
  assert.equal(controls.pointerState(),'pending')
  assert.equal(requests,1)
  timeout()
  assert.equal(controls.pointerState(),'unlocked')
  function retry(){
    assert.equal(requests,1)
    click()
    assert.equal(requests,2)
    assert.equal(controls.pointerState(),'pending')
    grant()
    assert.equal(controls.pointerState(),'locked')
  }
  return {controls,click,grant,move,rotations,retry,requests:()=>requests}
}

test('timeout restores canvas look but serializes lock requests until a late error',t=>{
  const f=fixture(t)
  f.move(20,10) // Ignore the entry delta.
  f.move(3,-2)
  assert.deepEqual(f.rotations,[[3,-2]])
  f.click()
  assert.equal(f.requests(),1)
  assert.equal(f.controls.pointerState(),'unlocked')
  document.dispatchEvent(new Event('pointerlockerror'))
  f.retry()
})

test('a late grant is relinquished before a fresh click retries',t=>{
  const f=fixture(t)
  f.grant()
  assert.equal(document.pointerLockElement,null)
  assert.equal(f.controls.pointerState(),'unlocked')
  f.retry()
})
