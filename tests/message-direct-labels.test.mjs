import test from 'node:test'
import assert from 'node:assert/strict'
import messages from '../src/things/messaging-backend/thing.ts'
import {network} from '../src/things/phone-network-and-numbers/network.ts'
import {links} from '../src/things/game-clock/live.ts'
import {english} from '../src/things/localized-text-system/screen.ts'

const A='player',B='p0095',C='p0233',D='p0003'
async function setup(t){
  const cleanup=[],instant=Date.UTC(2026,8,17,12),off=()=>()=>{}
  t.after(()=>{for(const fn of cleanup.reverse())fn()})
  const node=tag=>({tag,dataset:{},style:{},children:[],isConnected:true,querySelector:()=>null,closest:()=>null,
    append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},
    get textContent(){return this.children.map(n=>n.textContent??n).join('')},set textContent(s){this.children=[s]},
    focus(){doc.activeElement=this},getAttribute:()=>null,setAttribute(){},getBoundingClientRect:()=>({top:0,bottom:100})})
  const doc={createElement:node,createTextNode:textContent=>({textContent}),visibilityState:'visible'}
  for(const [name,value] of Object.entries({document:doc,HTMLButtonElement:class {},ResizeObserver:class {observe(){}disconnect(){}}})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    cleanup.push(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  const names={[B]:'Isabel',[C]:'Isabel',[D]:'Nora'}
  const r={walletOwners:()=>Object.keys(names),get:id=>({id,name:names[id],revision:1,conditions:[]}),known:(_,id)=>({name:names[id]}),
    current:()=>undefined,edge:()=>({trust:0,familiarity:2}),fact:()=>true,subscribe:off,resolve:()=>undefined}
  const directory=network(r,undefined,[],()=>{})
  cleanup.push(directory.stop)
  for(const id of [B,C,D])assert.equal(directory.exchange(directory.prepare(id,'meeting',instant)).left,'give')
  const phone={...directory,watch:off,busy:()=>false,status:()=>({charge:1,id:'phone',allowed:['sms']}),can:()=>'ok',admit:()=>({}),complete:()=>true,release:()=>{}}
  const label=id=>names[id]+' · '+phone.contact(A,id).number
  const clock={now:()=>({instant}),at:()=>({minuteOfDay:720}),boundary:()=>0,participate:off,subscribe:off}
  const services={'phone-network-and-numbers':phone,'game-clock':clock,'resident-model':r,'save-state':{snapshot:()=>({}),watch:off},
    'reputation-and-gossip':{news:{channel:off}},'personality-traits':{interest:()=>0},relationships:{decide:()=>({allowed:true})}}
  let page
  const panel={...node('panel'),querySelector:()=>page.body,querySelectorAll:()=>page.buttons,contains:n=>n===panel||page.buttons.includes(n)}
  const city={panel,open:true,close(){this.open=false},state:{data:{}},devices:{client:'Phone',a:{}},show(title,_,buttons){
    if(page)page.body.isConnected=false
    for(const button of buttons)Object.assign(button,node('button'))
    page={title:typeof title==='string'?title:english(title),body:node('p'),buttons}
    doc.activeElement=panel
  }}
  links.set(city,{homes:{s:{date:0}}});cleanup.push(()=>links.delete(city))
  const {service:s,update}=await messages.setup({city,get:k=>services[k],player:{grounded:false},people:{guidance:new Map(),selected:[]},signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn)})
  const app=city.devices.conversations
  function change(kind,to){
    assert.equal(phone.exchange({kind,from:A,to,serial:1,event:kind,producer:kind,instant,expected:phone.revision(),origin:'meeting',left:'withdraw',right:'accept'}).kind,kind)
    update()
  }
  return {s,app,doc,label,change,page:()=>page,buttons:()=>page.buttons.map(([name])=>name),click:name=>page.buttons.find(([text])=>text===name)[1](),
    receive:id=>assert.equal(s.command('send',{actor:id,to:A,body:'Hello',producer:'incoming',event:'note',serial:1,expected:s.revision(),instant}).status,'committed')}
}

test('empty and unread direct chats identify traded namesakes through compose and delivery',async t=>{
  const f=await setup(t),b=f.label(B),c=f.label(C)
  f.app.open()
  assert.deepEqual(f.buttons().slice(0,3),[b,c,'Nora'])
  f.receive(C);f.app.open()
  assert.deepEqual(f.buttons().slice(0,3),[c+' · 1 new',b,'Nora'])
  f.click(b)
  assert.equal(f.page().title,b)
  f.click('Write a message')
  assert.equal(f.page().body.textContent,b)
  const input=f.doc.activeElement
  input.value='For the first Isabel';input.oninput()
  f.click('Send')
  assert.equal(f.s.receipt(A,2).to,B)
  assert.equal(f.s.unread(A),1)
  assert.equal(f.page().title,b)
  f.app.thread(D)
  assert.equal(f.page().title,'Nora')
})

test('grant changes refresh the focused conversation list and the current thread title',async t=>{
  const f=await setup(t)
  f.receive(B);f.app.open()
  f.page().buttons[0].focus()
  f.change('remove',B)
  assert.equal(f.doc.activeElement,f.page().buttons[0])
  assert.equal(f.buttons()[0],'Isabel · 1 new')
  f.app.thread(C)
  assert.equal(f.page().title,f.label(C))
  f.change('block',C)
  assert.equal(f.page().title,'Isabel')
})

for(const kind of ['remove','block'])test(`${kind}: hide the number in an open composer without resetting the draft`,async t=>{
  const f=await setup(t),b=f.label(B),c=f.label(C)
  f.receive(B);f.app.thread(B);f.click('Write a message')
  const input=f.doc.activeElement
  input.value='Still editing';input.oninput();input.selectionStart=4
  assert.equal(f.page().body.textContent,b)
  f.change(kind,B)
  assert.equal(f.doc.activeElement,input)
  assert.equal(input.selectionStart,4)
  assert.equal(f.s.draftText(A,B),'Still editing')
  assert.ok(!f.page().body.textContent.includes(b))
  f.app.open()
  assert.deepEqual(f.buttons().slice(0,3),['Isabel',c,'Nora'])
  f.click('Isabel')
  assert.equal(f.page().title,'Isabel')
  assert.ok(!f.buttons().includes('Write a message'))
})
