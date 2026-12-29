import test from 'node:test'
import assert from 'node:assert/strict'
import ui from '../src/things/ui-framework/thing.ts'

function menu(t){
  class Element extends EventTarget{
    classes=new Set()
    classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),contains:k=>this.classes.has(k)}
    dataset={};style={};hidden=true;tabIndex=0
    setAttribute(){}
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
  const body=get('body'),overlay=get('overlay'),resume=new Button(),full=get('full')
  nodes.set('resume',resume)
  const globals={window:new EventTarget(),location:new URL('https://example.test/'),
    document:Object.assign(new EventTarget(),{body,fonts:new EventTarget(),createElement:()=>new Element(),getElementById:get}),
    Element,HTMLElement:Element,HTMLButtonElement:Button,HTMLInputElement:Input,innerHeight:600,
    ResizeObserver:class{observe(){}}}
  Object.assign(globalThis,globals)
  const ctrl=new AbortController()
  t.after(()=>{ctrl.abort();for(const name of Object.keys(globals))delete globalThis[name]})
  let key
  const controls={installFilter(fn){key=fn}}
  const hud={lift:{dialog:get('lift'),stops:get('stops'),prompt:get('act')},chart:get('chart'),full}
  ui.setup({hud,controls,signal:ctrl.signal,onCleanup(){},city:{panel:get('phonePanel')}})
  overlay.hidden=false
  overlay.contains=n=>[resume,full].includes(n)
  overlay.querySelectorAll=()=>[resume,full]
  resume.focus()
  function press(code){
    const e=Object.assign(new Event('keydown',{cancelable:true}),{code})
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
  return {resume,full,press,release,hud}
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
