import test from 'node:test'
import assert from 'node:assert/strict'
import {chooser} from '../src/things/laser-cutting-and-cnc/editor.ts'
import {library,owner} from '../src/things/laser-cutting-and-cnc/library.ts'
import {key,rpc,square,stocks,triangle} from '../src/things/laser-cutting-and-cnc/stencil.ts'

function element(){
 return {
  children:[],dataset:{},style:{},
  append(...nodes){this.children.push(...nodes)},
  prepend(...nodes){this.children.unshift(...nodes)},
  replaceChildren(...nodes){this.children=nodes},
  contains(node){return this.children.includes(node)},
  getContext:()=>new Proxy({},{get:()=>()=>{}}),
  focus(){document.activeElement=this},
  scrollTo(){},setAttribute(){},remove(){}
 }
}
async function editor(t,count=0){
 const old={document:globalThis.document,window:globalThis.window,cancelAnimationFrame:globalThis.cancelAnimationFrame}
 const controller=new AbortController(),cleanup=[]
 globalThis.window=new EventTarget()
 globalThis.document={documentElement:{lang:'en-CA'},head:element(),createElement:element}
 globalThis.cancelAnimationFrame=()=>{}
 t.after(()=>{
  controller.abort()
  while(cleanup.length)cleanup.pop()()
  for(const [key,value] of Object.entries(old))if(value===undefined)delete globalThis[key];else globalThis[key]=value
 })
 const mount=element(),providers=new Map()
 let page
 const ui={
  register(_,entry){page=entry;return ()=>{}},
  present(_,id,model){model.preview(mount);return true},
  dismiss(){page.close()}
 }
 const ctx={id:owner,signal:controller.signal,checkpoint(){},onCleanup:fn=>cleanup.push(fn),get:k=>k==='ui-framework'?ui:undefined}
 const preview={route:key(stocks[0]),plan:{},units:[],shortages:[],stolen:[],seconds:30,waste:390,failure:20,quality:40,points:1}
 let sheet=1
 const jobs=[]
 const craft={registerResults:()=>()=>{},list:()=>[preview],selection:()=>preview.route,select:()=>true,
  preview:()=>({...preview,plan:{sheet,drawing:book.current('player',rpc,stocks[0])}}),
  nextStart:()=>jobs.length+1,start:plan=>jobs.push(plan)}
 const book=library(ctx,craft,{},()=>{},()=>{})
 for(let i=1;i<=count;i++)assert.equal(book.saveDrawing('player',rpc,stocks[0],square).slot,i)
 const resolver={register(p){providers.set(p.id,p);return ()=>providers.delete(p.id)}}
 chooser(ctx,resolver,craft,{},book,{},{})
 async function open(){
  assert(providers.get(owner).begin({},{id:rpc}))
  await Promise.resolve()
 }
 await open()
 const find=(id,node=mount)=>node.dataset?.cut===id?node:node.children?.map(n=>find(id,n)).find(Boolean)
 const click=id=>{
  const button=find(id)
  assert(button&&!button.disabled,id)
  button.onclick({detail:0})
 }
 return {find,click,open,book,jobs,changeStock:()=>sheet++}
}

test('cancelling replacement at 32 drawings restores the draft and the machine controls',async t=>{
 const {find,click,book}=await editor(t,32)
 click('triangle')
 const before=book.drawings('player')
 click('save')
 assert(find('run').disabled)
 click('cancel')
 assert.deepEqual(book.drawings('player'),before)
 for(const id of ['run','pin','save','undo','new'])assert.equal(find(id).disabled,false,id)
 click('save')
 click('slot-32')
 assert.equal(book.slot('player',32).revision,2)
 assert.deepEqual(book.slot('player',32).opening,triangle)
})

test('switching windows during a press does not lock out the next drawing gesture',async t=>{
 const {find,book}=await editor(t)
 const down=(id,pointerId)=>find(id).onpointerdown({isPrimary:true,pointerId,button:0,preventDefault(){}})
 down('triangle',1)
 down('save',2)
 assert.equal(book.drawings('player').length,0)
 window.dispatchEvent(new Event('blur'))
 down('save',3)
 assert.equal(book.drawings('player').length,1)
 assert.deepEqual(book.slot('player',1).opening,triangle)
 const release=Object.assign(new Event('pointerup',{cancelable:true}),{pointerId:3})
 window.dispatchEvent(release)
 assert(release.defaultPrevented)
 down('save',4)
 assert.equal(book.drawings('player').length,2)
})

test('a stale Run followed by Back leaves the previous drawing selected',async t=>{
 const {click,book,jobs,changeStock}=await editor(t,1)
 const pinned=book.current('player',rpc,stocks[0])
 click('triangle')
 changeStock()
 click('run')
 assert.equal(jobs.length,0)
 click('back')
 assert.deepEqual(book.current('player',rpc,stocks[0]),pinned)
})

test('a fresh Run after reviewing changed stock starts only the revised job',async t=>{
 const {click,jobs,changeStock}=await editor(t,1)
 click('triangle')
 changeStock()
 click('run')
 click('run')
 assert.equal(jobs.length,1)
 assert.equal(jobs[0].sheet,2)
 assert.deepEqual(jobs[0].drawing.opening,triangle)
})

test('a replaced drawing slot must be reviewed even when the new opening looks the same',async t=>{
 const {click,book,jobs}=await editor(t,1)
 click('slot-1')
 const replacement=book.saveDrawing('player',rpc,stocks[0],square,1)
 click('run')
 assert.equal(jobs.length,0)
 assert.deepEqual(book.current('player',rpc,stocks[0]),replacement)
})

test('reopening the cutter keeps the saved slot and revision on the job',async t=>{
 const {click,book,jobs,open}=await editor(t)
 click('triangle')
 click('save')
 const saved=book.slot('player',1)
 click('back')
 await open()
 click('run')
 assert.equal(jobs.length,1)
 assert.deepEqual(jobs[0].drawing,saved)
})
