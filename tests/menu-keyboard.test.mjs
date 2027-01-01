import test from 'node:test'
import assert from 'node:assert/strict'
import ui from '../src/things/ui-framework/thing.ts'

function menu(t){
  class Element extends EventTarget{
    classes=new Set()
    children=[]
    classList={toggle(){},add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),contains:k=>this.classes.has(k)}
    dataset={};style={};hidden=true;tabIndex=0
    setAttribute(){}
    removeAttribute(){}
    append(){}
    contains(n){return n===this}
    querySelectorAll(){return []}
    getBoundingClientRect(){return {x:0,y:0,width:0,height:0}}
    getClientRects(){return [1]}
    closest(){return null}
    matches(){return false}
    focus(){document.activeElement=this}
  }
  class Button extends Element{}
  class Input extends Element{}
  const nodes=new Map()
  function get(id){
    if(!nodes.has(id))nodes.set(id,Object.assign(new Element(),{id}))
    return nodes.get(id)
  }
  const body=get('body'),overlay=get('overlay'),resume=new Button(),full=get('full'),handset=new Button()
  nodes.set('resume',resume).set('phone',handset)
  const globals={window:new EventTarget(),location:new URL('https://example.test/'),
    document:Object.assign(new EventTarget(),{body,fonts:new EventTarget(),createElement:()=>new Element(),getElementById:get}),
    Element,HTMLElement:Element,HTMLButtonElement:Button,HTMLInputElement:Input,innerHeight:600,
    ResizeObserver:class{observe(){}}}
  Object.assign(globalThis,globals)
  const ctrl=new AbortController()
  t.after(()=>{ctrl.abort();for(const name of Object.keys(globals))delete globalThis[name]})
  let key
  const controls={clear(){},installFilter(fn){key=fn}}
  const hud={lift:{dialog:get('lift'),stops:get('stops'),prompt:get('act')},chart:get('chart'),full}
  const city={panel:get('phonePanel')}
  const {service}=ui.setup({hud,controls,signal:ctrl.signal,onCleanup(){},city})
  overlay.hidden=false
  overlay.contains=n=>[resume,full].includes(n)
  overlay.querySelectorAll=()=>[resume,full]
  resume.focus()
  function press(code,keyValue,repeat=false){
    const e=Object.assign(new Event('keydown',{cancelable:true}),{code,key:keyValue,repeat})
    Object.defineProperty(e,'target',{value:document.activeElement})
    key(e)
    return e
  }
  function release(code){
    const e=Object.assign(new Event('keyup',{cancelable:true}),{code})
    Object.defineProperty(e,'target',{value:document.activeElement})
    window.dispatchEvent(e)
    return e
  }
  return {resume,full,press,release,hud,overlay,city,get,handset,service}
}

test('releasing Space over the map canvas clears the button held before Tab',t=>{
  const {resume,full,press,release}=menu(t)
  press('Space')
  assert.ok(resume.classList.contains('ui-held'))
  press('Tab')
  assert.equal(document.activeElement,full)
  release('Space')
  assert.equal(resume.classList.contains('ui-held'),false)
  press('Tab')
  assert.equal(document.activeElement,resume)
  assert.equal(release('Space').defaultPrevented,true)
  press('Space')
  assert.equal(release('Space').defaultPrevented,false)
})

test('keypad Enter activates map and lift buttons once and places a pin at the cursor',t=>{
  const {full,press,hud,overlay,resume}=menu(t)
  assert.equal(press('NumpadEnter','Enter').defaultPrevented,false)
  assert.equal(press('NumpadEnter','Enter',true).defaultPrevented,true)
  full.focus()
  full.getBoundingClientRect=()=>({x:10,y:20,width:300,height:300})
  const pins=[]
  hud.dropPin=(x,y)=>pins.push([x,y])
  press('NumpadEnter','Enter')
  press('NumpadEnter','Enter',true)
  assert.deepEqual(pins,[[160,170]])
  overlay.hidden=true;hud.lift.visible=true;resume.focus()
  assert.equal(press('NumpadEnter','Enter').defaultPrevented,false)
  assert.equal(press('NumpadEnter','Enter',true).defaultPrevented,true)
})

test('keypad numbers use map and floor shortcuts only when producing digits',t=>{
  const {press,hud,overlay}=menu(t)
  const chosen=[]
  overlay.querySelector=selector=>({click:()=>chosen.push(selector)})
  press('Numpad1','End')
  press('Numpad1','1')
  press('Numpad0','0')
  press('Numpad0','0',true)
  assert.deepEqual(chosen,['nav [data-place="0"]','nav [data-place="9"]'])
  overlay.hidden=true;hud.lift.visible=true
  hud.lift.stops.querySelectorAll=()=>[{dataset:{stop:'10'},click:()=>chosen.push(10)}]
  press('Numpad0','Insert')
  press('Numpad0','0')
  assert.deepEqual(chosen.slice(2),[10])
})

test('phone shortcuts accept keypad digits without repeating a selection',t=>{
  const {overlay,city,press}=menu(t)
  overlay.hidden=true
  const selections=[]
  const choices=[1,2].map(i=>Object.assign(new HTMLButtonElement(),{click:()=>selections.push(i)}))
  city.panel.querySelectorAll=()=>choices
  city.surface('Phone')
  choices[0].focus()
  assert.equal(press('NumpadEnter','Enter').defaultPrevented,false)
  press('Numpad2','ArrowDown')
  press('Numpad2','2')
  press('Numpad2','2',true)
  press('Digit1','1')
  assert.deepEqual(selections,[2,1])
})

test('dismissing a lift on touch without a click cannot suppress later mouse drags',t=>{
  const {hud,overlay,full}=menu(t)
  overlay.hidden=true
  const lift=hud.lift
  lift.close=()=>{lift.visible=false;lift.changed('close')}
  function pointer(type,id,pointerType){
    const event=Object.assign(new Event(type,{cancelable:true}),{pointerId:id,pointerType})
    Object.defineProperty(event,'target',{value:full})
    window.dispatchEvent(event)
    return event
  }
  let moves=0
  window.addEventListener('mousemove',()=>moves++)
  const drag=()=>window.dispatchEvent(Object.assign(new Event('mousemove'),{buttons:1}))
  lift.visible=true
  pointer('pointerdown',7,'touch')
  assert.equal(lift.visible,false)
  assert.equal(pointer('pointerup',7,'touch').defaultPrevented,true)
  // A touch gesture can end without producing any compatibility click.
  pointer('pointerdown',1,'mouse')
  drag()
  assert.equal(moves,1)
  pointer('pointerup',1,'mouse')
  lift.visible=true
  pointer('pointerdown',1,'mouse')
  drag()
  assert.equal(moves,1)
  pointer('pointerup',1,'mouse')
  pointer('pointerdown',1,'mouse')
  drag()
  assert.equal(moves,2)
})

test('Space activates the focused Phone button in play',t=>{
  const {overlay,handset,press,release}=menu(t)
  overlay.hidden=true
  handset.focus()
  assert.equal(press('Space').defaultPrevented,false)
  // The browser clicks a button on keyup, unless that keyup is prevented.
  assert.equal(release('Space').defaultPrevented,false)
  press('Space');document.activeElement=document.getElementById('scene')
  handset.focus()
  assert.equal(release('Space').defaultPrevented,false)
  assert.equal(release('Space').defaultPrevented,true)
})

test('closing a panel opened with the mouse gives the keys back to the scene',t=>{
  const {overlay,handset,city,get,press}=menu(t)
  overlay.hidden=true
  handset.isConnected=true
  handset.closest=q=>q.includes('button')?handset:null
  Object.defineProperty(Event.prototype,'target',{configurable:true,get(){return this.type==='pointerdown'?handset:document.activeElement}})
  t.after(()=>Reflect.deleteProperty(Event.prototype,'target'))
  for(const keyboard of [false,true]){
    if(keyboard)press('Tab')
    else window.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerId:1,pointerType:'mouse',button:0}))
    handset.focus()
    press('KeyW') // A held key repeats during the click.
    city.surface('Phone')
    assert.equal(document.activeElement,city.panel)
    city.surface()
    assert.equal(document.activeElement,keyboard?handset:get('scene'))
  }
})

test('the readouts keep their corner when the player switches the small map off',t=>{
  const {service,get}=menu(t),map=get('map'),body=get('body')
  const corner={x:12,y:300,width:114,height:114},shown=new Map()
  map.getBoundingClientRect=()=>({...corner})
  map.parentElement=get('hud')
  globalThis.getComputedStyle=n=>({visibility:shown.get(n)??'visible'})
  t.after(()=>{delete globalThis.getComputedStyle})
  assert.deepEqual(service.read().radar,corner)
  shown.set(map,'hidden')
  assert.equal(service.read().radar,undefined)
  body.classList.add('hide-map')
  assert.deepEqual(service.read().radar,corner)
  assert.equal(service.read().occupied.map,undefined)
  map.classList.add('ui-covered')
  assert.equal(service.read().radar,undefined)
  map.classList.remove('ui-covered');shown.set(map.parentElement,'hidden')
  assert.equal(service.read().radar,undefined)
})
