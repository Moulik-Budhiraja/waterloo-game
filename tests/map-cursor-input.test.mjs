import test from 'node:test'
import assert from 'node:assert/strict'
import {bindMap} from '../src/things/ui-framework/map.ts'

test('keyboard pinning and arrows continue from the last delivered map click',t=>{
  const controller=new AbortController(),pins=[]
  const element=()=>Object.assign(new EventTarget(),{style:{},append(){},focus(){},setAttribute(){}})
  const full=element(),overlay=Object.assign(element(),{parentElement:{children:[]}})
  const nodes={overlay,weather:{hidden:true},resume:element()}
  const rect={left:30,top:40,x:30,y:40,width:200,height:160}
  full.getBoundingClientRect=()=>rect
  globalThis.document={body:{children:[]},activeElement:full,createElement:element}
  globalThis.HTMLInputElement=class {}
  t.after(()=>{controller.abort();delete globalThis.document;delete globalThis.HTMLInputElement})
  const hud={full,chart:element(),dropPin:(x,y)=>pins.push([x,y])}
  // HUD owns the click request; bindMap must only update the cursor.
  full.addEventListener('click',e=>hud.dropPin(e.clientX,e.clientY))
  const map=bindMap({hud,signal:controller.signal,onCleanup(){}},id=>nodes[id]??element(),()=>{},()=>{})
  const key=code=>map.keyboard({code,stopImmediatePropagation(){},preventDefault(){}})
  key('ArrowLeft')
  overlay.dispatchEvent(Object.assign(new Event('pointerdown'),{clientX:50,clientY:60}))
  key('Enter')
  assert.deepEqual(pins,[[129,120]])
  full.dispatchEvent(Object.assign(new Event('click'),{clientX:180,clientY:80}))
  key('Enter')
  key('ArrowRight')
  key('Enter')
  assert.deepEqual(pins,[[129,120],[180,80],[180,80],[181,80]])
})
