import test from 'node:test'
import assert from 'node:assert/strict'
import {chooser} from '../src/things/laser-cutting-and-cnc/editor.ts'
import {products} from '../src/things/crafting-system/catalogue.ts'
import {library,owner} from '../src/things/laser-cutting-and-cnc/library.ts'
import {inspector} from '../src/things/laser-cutting-and-cnc/view.ts'
import {key,rpc,square,stocks,triangle,birchRoute,layout,router,woodshop} from '../src/things/laser-cutting-and-cnc/stencil.ts'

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
async function editor(t,count=0,id=rpc,lang='en-CA',others=[]){
 const stock=router(id)?birchRoute:stocks[0]
 const old={document:globalThis.document,window:globalThis.window,cancelAnimationFrame:globalThis.cancelAnimationFrame}
 const controller=new AbortController(),cleanup=[]
 globalThis.window=new EventTarget()
 globalThis.document={documentElement:{lang},head:element(),body:element(),createElement:element}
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
 const preview={route:key(stock),plan:{},units:[],shortages:[],stolen:[],seconds:30,waste:390,failure:20,quality:40,points:1}
 let sheet=1
 const jobs=[]
 const craft={registerResults:()=>()=>{},list:()=>[preview,...others],result:id=>products.find(p=>p.id===id),selection:()=>preview.route,select:()=>true,
  preview:()=>({...preview,plan:{sheet,drawing:book.current('player',id,stock)}}),
  nextStart:()=>jobs.length+1,start:plan=>jobs.push(plan)}
 const book=library(ctx,craft,{},()=>{},()=>{})
 for(let i=1;i<=count;i++)assert.equal(book.saveDrawing('player',id,stock,square).slot,i)
 const resolver={register(p){providers.set(p.id,p);return ()=>providers.delete(p.id)}}
 chooser(ctx,resolver,craft,{},book,{},{})
 async function open(){
  assert(providers.get(owner).begin({},{id}))
  await Promise.resolve()
 }
 await open()
 const find=(id,node=mount)=>node.dataset?.cut===id?node:node.children?.map(n=>find(id,n)).find(Boolean)
 const click=id=>{
  const button=find(id)
  assert(button&&!button.disabled,id)
  button.onclick({detail:0})
 }
 return {find,click,open,book,jobs,mount,preview,keys:page.keys,changeStock:()=>sheet++}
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

for(const [lang,id,expected] of [
 ['en-CA',woodshop,'Bed 1,500 × 1,200 × 300 mm'],
 ['fr-CA',woodshop,'Plateau 1 500 × 1 200 × 300 mm'],
 ['en-CA',rpc,'Bed 736.6 × 431.8 mm'],
 ['fr-CA',rpc,'Plateau 736,6 × 431,8 mm']
])test('editor and inspector show every bed dimension at '+id+' in '+lang,async t=>{
 const {mount,preview}=await editor(t,0,id,lang)
 const detail=mount.children[0].children[1].children[0]
 const resolver={current:()=>({interact:{key:'crafting-system/'+encodeURIComponent(id)+'/work',revision:1}})}
 const read=()=>({preview,stock:'sheet',owner:'player',drawing:{width:160,depth:100,opening:square},bed:layout(id).bed})
 const view=inspector({get(){}},resolver,read,{machines:()=>[],offer:()=>preview})
 t.after(view.dispose)
 view.update()
 const bill=document.body.children[0].children[3]
 assert.deepEqual([detail.textContent.split('\n')[2],bill.children[2].textContent],[expected,expected])
})

for(const [lang,expected] of [
 ['en-CA','cable clip · Cut and fold a sheet offcut'],
 ['fr-CA','Attache de câble · Découper au laser · Chute de polypropylène']
])test('the cutter names its other designs in '+lang,async t=>{
 const route=JSON.stringify(['cable-clip','laser'])
 const clip={route,product:'cable-clip',name:'cable clip',verb:'Laser cut',method:'Cut and fold a sheet offcut',units:[],shortages:[],stolen:[]}
 const {find}=await editor(t,0,rpc,lang,[clip])
 assert.equal(find(route).textContent,expected)
})

test('Backspace cannot change the drawing while choosing which slot to replace',async t=>{
 const {click,keys,find,jobs}=await editor(t,32)
 click('triangle')
 click('save')
 assert(find('undo').disabled)
 assert(find('birch').disabled)
 keys({code:'Backspace',preventDefault(){},stopImmediatePropagation(){}})
 click('cancel')
 assert.equal(find('run').disabled,false)
 click('run')
 assert.deepEqual(jobs[0].drawing.opening,triangle)
})

test('keypad shortcuts cannot clear the draft or start an unselected laser job',async t=>{
 const {keys,find,click,jobs}=await editor(t)
 click('triangle')
 // With one available stock, New and Run are the third and sixth buttons.
 // A key left unhandled here invokes that numbered button in the menu.
 for(const code of ['Numpad3','Numpad6','Digit3','Digit6']){
  const e=Object.assign(new Event('keydown',{cancelable:true}),{code,key:code.at(-1)})
  assert.equal(keys(e),true,code)
  assert(e.defaultPrevented)
 }
 assert.equal(jobs.length,0)
 assert.equal(find('run').disabled,false)
 click('run')
 assert.deepEqual(jobs[0].drawing.opening,triangle)
})

test('keypad Enter adds one point at the laser cursor and ignores repeats',async t=>{
 const {keys,find,click}=await editor(t)
 const old=globalThis.requestAnimationFrame
 globalThis.requestAnimationFrame=()=>1
 t.after(()=>{if(old)globalThis.requestAnimationFrame=old;else delete globalThis.requestAnimationFrame})
 click('new')
 const press=repeat=>keys({code:'NumpadEnter',key:'Enter',repeat,preventDefault(){},stopImmediatePropagation(){}})
 assert(find('undo').disabled)
 assert(press(false))
 assert(press(true))
 assert.equal(find('undo').disabled,false)
 click('undo')
 assert(find('undo').disabled)
})
