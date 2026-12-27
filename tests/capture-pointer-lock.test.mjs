import test from 'node:test'
import assert from 'node:assert/strict'
import {getEventListeners} from 'node:events'
import {runInNewContext} from 'node:vm'
import {Controls} from '../src/input.ts'
import {Chase} from '../src/camera.ts'
import capture from '../src/things/capture-harness/thing.ts'
import {boundary} from '../src/things/capture-harness/browser.mjs'
import follow from '../src/things/third-person-camera/thing.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

function take(t){
 class Element extends EventTarget{
  classList={toggle(){}}
  firstElementChild={style:{}}
  style={}
  after(){}
 }
 const nodes=new Map(),cleanup=[],ticks=[]
 const document=Object.assign(new EventTarget(),{
  hasFocus:()=>true,body:new Element(),createElement:()=>new Element(),
  getElementById(id){
   if(!nodes.has(id))nodes.set(id,new Element())
   return nodes.get(id)
  },
  exitPointerLock(){this.pointerLockElement=null}
 })
 const scene=document.getElementById('scene')
 scene.requestPointerLock=()=>{}
 const chase=new Chase()
 const clock={advance(tick){ticks.push(tick);chase.follow.present()},drain(){},animations(){}}
 // Capture freezes window timers. Only the browser's real lock event or
 // the independent deadline can settle the request before the next update.
 const window=Object.assign(new EventTarget(),{__take:clock,setTimeout:()=>0})
 const globals={document,window,location:new URL('http://localhost/?qa'),HTMLElement:Element,innerWidth:640,innerHeight:400}
 Object.assign(globalThis,globals)
 t.after(()=>{
  try{while(cleanup.length)cleanup.pop()()}
  finally{for(const name of Object.keys(globals))delete globalThis[name]}
 })
 const controls=new Controls(chase,()=>false,()=>{},()=>{})
 controls.activity=createActivity()
 registerOwners(controls.activity)
 const ui={read:()=>({owner:'play'}),subscribe:()=>()=>{}}
 const ctx={id:follow.id,camera:chase.camera,controls,avatar:{model:{visible:true}},signal:new AbortController().signal,
  onCleanup:fn=>cleanup.push(fn),get:key=>key==='ui-framework'?ui:{readMotion:()=>({heading:0})}}
 capture.setup(ctx)
 follow.setup(ctx)
 chase.follow.present()
 const walk={p:{},controls,chase,traffic:{visible:[]},crowd:{selected:[]},waterloo:{value:{}},life:{}}
 const timers=[]
 const sample=runInNewContext('('+boundary+')',{walk,document,__take:clock,capture:window.capture,AbortController,
  AbortSignal:{timeout(ms){assert.equal(ms,1000);const timer=new AbortController();timers.push(timer);return timer.signal}}})
 const listeners=()=>['pointerlockchange','pointerlockerror'].map(type=>getEventListeners(document,type).length)
 const initial=listeners()
 return {controls,ticks,scene,timers,read:async tick=>(await sample({tick,views:[]})).observations[follow.id],
  press:()=>window.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyW'})),
  grant(element=scene){document.pointerLockElement=element;document.dispatchEvent(new Event('pointerlockchange'))},
  deny:()=>document.dispatchEvent(new Event('pointerlockerror')),
  released(){
   assert.deepEqual(listeners(),initial)
   for(const timer of timers)assert.equal(getEventListeners(timer.signal,'abort').length,0)
  }}
}

test('an input after tick zero waits for browser ownership before the first camera update',async t=>{
 const a=take(t)
 assert.equal((await a.read(0)).lock,'unlocked')
 a.press()
 assert.equal(a.controls.pointerState(),'pending')
 const first=a.read(1)
 assert.deepEqual(a.ticks,[])
 a.grant({})
 assert.equal(a.controls.pointerState(),'pending')
 assert.deepEqual(a.ticks,[])
 a.grant()
 assert.equal((await first).lock,'locked')
 assert.equal((await a.read(2)).lock,'locked')
 assert.deepEqual(a.ticks,[1,2])
 assert.equal(a.timers.length,1)
 a.released()
})

test('a grant before the capture boundary needs no wait',async t=>{
 const a=take(t)
 a.press()
 a.grant()
 assert.equal((await a.read(1)).lock,'locked')
 assert.equal(a.timers.length,0)
 a.released()
})

test('switching from keyboard to touch releases the scene lock before the button hit test',t=>{
 const a=take(t)
 const down=pointerType=>window.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType}))
 a.press()
 a.grant()
 down('mouse')
 assert.equal(document.pointerLockElement,a.scene)
 down('touch')
 assert.equal(document.pointerLockElement,null)
 document.dispatchEvent(new Event('pointerlockchange'))
 assert.equal(a.controls.pointerState(),'free')
 const other={}
 a.grant(other)
 down('pen')
 assert.equal(document.pointerLockElement,other)
 a.released()
})

test('a pending keyboard lock cannot take the screen from a touch gesture',t=>{
 const a=take(t)
 a.press()
 window.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'touch'}))
 a.grant()
 assert.equal(document.pointerLockElement,null)
 assert.equal(a.controls.pointerState(),'unlocked')
 a.released()
})

test('a denied scene click records the real fallback and a later request can succeed',async t=>{
 const a=take(t)
 a.scene.dispatchEvent(Object.assign(new Event('mousedown'),{button:0}))
 const first=a.read(1)
 assert.deepEqual(a.ticks,[])
 a.deny()
 assert.equal((await first).lock,'unlocked')
 a.press()
 const next=a.read(2)
 assert.deepEqual(a.ticks,[1])
 a.grant()
 assert.equal((await next).lock,'locked')
 a.released()
})

test('promise-only rejection and unavailable pointer lock preserve unlocked play',async t=>{
 const a=take(t),request=Promise.withResolvers()
 a.scene.requestPointerLock=()=>request.promise
 a.press()
 const first=a.read(1)
 request.reject(Error('denied'))
 await Promise.resolve()
 assert.equal(a.controls.pointerState(),'unlocked')
 a.timers[0].abort()
 assert.equal((await first).lock,'unlocked')
 a.scene.requestPointerLock=undefined
 a.press()
 assert.equal((await a.read(2)).lock,'unlocked')
 assert.equal(a.timers.length,1)
 a.released()
})

test('a missing browser response fails the take without advancing or leaving live callbacks',async t=>{
 const a=take(t)
 a.press()
 const first=a.read(1)
 a.timers[0].abort()
 await assert.rejects(first,/Pointer lock still pending before tick 1/)
 assert.deepEqual(a.ticks,[])
 a.released()
 a.controls.clear()
 a.grant()
 assert.equal(a.controls.pointerState(),'unlocked')
 assert.deepEqual(a.ticks,[])
})
