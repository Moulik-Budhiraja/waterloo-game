import test from 'node:test'
import assert from 'node:assert/strict'
import {bindMap,invalidatePresses} from '../src/things/ui-framework/map.ts'

function mapKeyboard(t){
  const controller=new AbortController(),pins=[]
  const element=()=>Object.assign(new EventTarget(),{style:{},append(){},focus(){},setAttribute(){}})
  const full=element(),overlay=Object.assign(element(),{parentElement:{children:[]}})
  const nodes={overlay,weather:{hidden:true},resume:element(),credit:element(),updated:element()}
  const rect={left:30,top:40,x:30,y:40,width:200,height:160}
  full.getBoundingClientRect=()=>rect
  for(const [name,value] of Object.entries({document:{body:{children:[]},activeElement:full,createElement:element},HTMLInputElement:class {}})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  t.after(()=>controller.abort())
  const hud={full,chart:element(),dropPin:(x,y)=>pins.push([x,y])}
  // HUD owns the click request; bindMap must only update the cursor.
  full.addEventListener('click',e=>hud.dropPin(e.clientX,e.clientY))
  const map=bindMap({hud,signal:controller.signal,onCleanup(){}},id=>nodes[id]??element(),()=>{},()=>{})
  function key(code,repeat=false){
    const e=Object.assign(new Event('keydown',{cancelable:true}),{code,repeat})
    map.keyboard(e)
    return e.defaultPrevented
  }
  return {full,overlay,pins,key,map,element,hud,nodes}
}

test('keypad Enter preserves destination and input defaults and pins once on the map cursor',t=>{
  const {full,pins,key,map,element}=mapKeyboard(t)
  document.activeElement=element()
  assert.equal(key('NumpadEnter'),false)
  assert.equal(key('NumpadEnter',true),true)
  document.activeElement=new HTMLInputElement()
  assert.equal(key('NumpadEnter'),false)
  assert.equal(key('NumpadEnter',true),false)
  assert.deepEqual(pins,[])
  document.activeElement=full
  key('ArrowRight')
  assert.equal(key('NumpadEnter'),true)
  assert.equal(key('NumpadEnter',true),true)
  assert.deepEqual(pins,[[131,120]])
  const leave=map.subview(()=>{},e=>e.code==='NumpadEnter')
  assert.equal(key('NumpadEnter'),true)
  assert.equal(pins.length,1)
  leave()
})

test('keyboard pinning and arrows continue from the last delivered map click',t=>{
  const {full,overlay,pins,key}=mapKeyboard(t)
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

function mapPresses(t){
  const controller=new AbortController(),presses=new Map()
  const element=()=>Object.assign(new EventTarget(),{style:{},append(){},focus(){},setAttribute(){},closest:()=>null})
  const full=element(),depart=element(),weather={hidden:true}
  const overlay=Object.assign(element(),{parentElement:{children:[]},contains:n=>n===full||n===depart})
  const nodes={overlay,weather,depart},hud={full,chart:element()}
  globalThis.document={body:{children:[]},createElement:element}
  t.after(()=>{controller.abort();delete globalThis.document})
  let revision=0
  const map=bindMap({hud,signal:controller.signal,onCleanup(){}},id=>nodes[id]??element(),
    keep=>{revision=invalidatePresses(presses,revision,keep)},()=>{})
  function down(id,button=full){
    const press={button,revision,released:false}
    presses.set(id,press)
    return press
  }
  return {presses,down,depart,overlay,weather,map,event:hud.mapEvent,revision:()=>revision}
}

test('pin completion preserves current canvas pointer identities and release checks, not Depart or stale presses',t=>{
  const {presses,down,depart,event,revision}=mapPresses(t)
  const held=down(1),released=down(2),before=revision()
  released.released=true
  down(3,depart).released=true
  down(4).revision--
  down(5);presses.delete(5) // Cancelled pointer.
  event('pin')
  assert.equal(revision(),before+1)
  assert.deepEqual([...presses.keys()],[1,2])
  assert.equal(presses.get(1),held)
  assert.equal(presses.get(2),released)
  assert.equal(held.revision,revision())
  assert.equal(released.revision,revision())
  assert.equal(held.released,false)
  assert.equal(released.released,true)
})

test('pin completion cannot revive a canvas press across map invalidation or during a child view or travel',t=>{
  const {presses,down,overlay,weather,map,event}=mapPresses(t)
  const check=()=>{event('pin');assert.equal(presses.size,0)}
  down(1);overlay.dispatchEvent(new Event('scroll'));check()
  down(2);event('close');event('open');check()
  down(3);const close=map.subview(()=>{});check()
  down(4);check();close()
  down(5);event('travel');check()
  down(6);check();event('cancel')
  down(7);event('clear');check()
  weather.hidden=false;down(8);check()
  weather.hidden=true;down(9);event('pin')
  assert.deepEqual([...presses.keys()],[9])
})

test('Tab on the map page reaches the button of the update notice, which goes back when the map closes',t=>{
  const {overlay,hud,nodes,key,element}=mapKeyboard(t),{resume,credit,updated}=nodes
  const button=n=>Object.assign(n,{tabIndex:0,matches:()=>false,closest:()=>null,getClientRects:()=>[{}],focus(){document.activeElement=n}})
  const reload=button(element())
  button(resume)
  overlay.append=(...added)=>{for(const n of added)n.parentNode=overlay}
  overlay.after=n=>{n.parentNode='page'}
  overlay.querySelectorAll=()=>updated.parentNode===overlay?[resume,reload]:[resume]
  hud.mapEvent('open')
  assert.ok(document.activeElement===resume)
  assert.equal(key('Tab'),true)
  assert.ok(document.activeElement===reload,'Tab did not reach Reload')
  key('Tab')
  assert.ok(document.activeElement===resume)
  hud.mapEvent('close')
  assert.ok(updated.parentNode==='page'&&credit.parentNode==='page')
})
