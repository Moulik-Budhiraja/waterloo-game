import test from 'node:test'
import assert from 'node:assert/strict'
import {row} from '../src/things/settings-menu/rows.ts'

const task=()=>new Promise(resolve=>setTimeout(resolve,0))
function slider(t){
  let input,capture,value=20
  const commits=[],win=new EventTarget()
  const doc=Object.assign(new EventTarget(),{hidden:false,createElement(tag){
    const node={dataset:{},htmlFor:new Set(),append(){},setAttribute(){},
      focus(){doc.activeElement=this},getBoundingClientRect:()=>({left:0,width:116}),
      setPointerCapture(id){capture=id},hasPointerCapture:id=>capture===id,
      releasePointerCapture(){capture=undefined}}
    if(tag==='input')input=node
    return node
  }})
  for(const [key,obj] of Object.entries({window:win,document:doc})){
    const old=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value:obj})
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
  }
  const r=row({type:'range',id:'test.level',label:{literal:'Level'},min:0,max:100,step:1},{
    text:{format:(_,v)=>String(v),resolve:()=>({text:''})},active:()=>true,waiting:()=>false,
    read:()=>value,commit(_,v){commits.push(v);value=v;return 'applied'},test(){},log(){}
  })
  r.refresh()
  win.addEventListener('blur',()=>r.cancel())
  function pointer(type,pointerId,level){
    const e=Object.assign(new Event(type,{cancelable:true}),{pointerId,clientX:level+8,isPrimary:true,button:0})
    win.dispatchEvent(e) // Window capture precedes the range's own handler.
    input['on'+type](e)
  }
  return {r,win,doc,commits,pointer,native(v){input.valueAsNumber=v;input.oninput()}}
}

test('blur without pointer release allows keyboard input and a fresh slider drag',async t=>{
  const {r,win,commits,pointer,native}=slider(t)
  pointer('pointerdown',1,60)
  assert.equal(r.preview(),60)
  win.dispatchEvent(new Event('blur'))
  assert.equal(r.preview(),undefined)
  await task()
  native(21)
  assert.deepEqual(commits,[21])
  pointer('pointerdown',2,70)
  pointer('pointerup',1,90)
  await task()
  assert.equal(r.preview(),70)
  native(90)
  pointer('pointerup',2,75)
  await task()
  assert.deepEqual(commits,[21,75])
})

for(const type of ['blur','pagehide','visibilitychange'])test(`${type} releases an already cancelled press`,async t=>{
  const {r,win,doc,pointer,native,commits}=slider(t)
  pointer('pointerdown',1,60)
  r.cancel()
  if(type==='visibilitychange'){
    doc.hidden=true
    doc.dispatchEvent(new Event(type))
    doc.hidden=false
  }else win.dispatchEvent(new Event(type))
  await task()
  native(21)
  assert.deepEqual(commits,[21])
})

test('Escape cancellation ignores native slider input until the pressed pointer releases',async t=>{
  const {r,commits,pointer,native}=slider(t)
  pointer('pointerdown',3,60)
  assert.equal(r.cancel(),true)
  await task()
  native(60)
  pointer('pointerup',3,80)
  native(80)
  assert.deepEqual(commits,[])
  await task()
  native(21)
  assert.deepEqual(commits,[21])
})
