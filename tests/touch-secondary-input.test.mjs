import test from 'node:test'
import assert from 'node:assert/strict'
import {Controls} from '../src/input.ts'

function controls(t){
  class Node extends EventTarget{
    classList={toggle(){}}
    firstElementChild={style:{transform:''}}
    after(){}
    setPointerCapture(id){this.capture=id}
    getBoundingClientRect(){return {x:0,y:0,width:100,height:100}}
  }
  const nodes=new Map()
  const get=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id)}
  globalThis.document=Object.assign(new EventTarget(),{getElementById:get,createElement:()=>new Node()})
  globalThis.window=new EventTarget()
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  const c=new Controls({},()=>false,()=>{},()=>{})
  c.permits=()=>true
  const press=(id,button)=>get(id).onpointerdown({pointerId:7,button,pointerType:'mouse',clientX:90,clientY:50,preventDefault(){}})
  return {c,get,press}
}

test('right-clicking Jump does not jump or capture the next press',t=>{
  const {c,get,press}=controls(t)
  press('jump',2)
  assert.equal(c.input.jump,false)
  assert.equal(get('jump').capture,undefined)
  press('jump',0)
  assert.equal(c.input.jump,true)
})

test('a pen barrel button cannot trigger a replacement Jump control',t=>{
  const {c,get}=controls(t),events=[]
  c.bindVertical({enabled:()=>true,input:e=>events.push(e.phase)})
  get('jump').onpointerdown({pointerId:3,button:2,pointerType:'pen',preventDefault(){}})
  assert.deepEqual(events,[])
})

test('middle-clicking the stick never moves the player or displaces the thumb',t=>{
  const {c,get,press}=controls(t)
  press('stick',1)
  assert.equal(c.touching,false)
  assert.equal(c.stickX,0)
  assert.equal(get('stick').firstElementChild.style.transform,'')
  press('stick',0)
  assert.equal(c.stickX,1)
})

test('a secondary press on an assigned stick cannot leave the thumb off centre',t=>{
  const {c,get,press}=controls(t),events=[]
  c.bindGrip(get('stick'),{enabled:()=>true,input:e=>events.push(e.phase)})
  press('stick',2)
  assert.equal(get('stick').firstElementChild.style.transform,'')
  assert.deepEqual(events,[])
  press('stick',0)
  assert.deepEqual(events,['down'])
})
