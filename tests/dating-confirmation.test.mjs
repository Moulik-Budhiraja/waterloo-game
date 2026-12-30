import test from 'node:test'
import assert from 'node:assert/strict'
import dating from '../src/things/dating-and-romance/thing.ts'
import {links} from '../src/things/game-clock/live.ts'
import {bindLines} from '../src/things/localized-text-system/city.ts'

function browse(t){
  const cleanup=[]
  t.after(()=>{for(const fn of cleanup.reverse())fn()})
  const doc={createTextNode:textContent=>({textContent}),createElement:()=>({})}
  for(const [name,value] of Object.entries({window:new EventTarget(),document:doc,HTMLButtonElement:class {}})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    cleanup.push(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  const people=['a','b','c'].map(id=>({id,name:'Alex',languages:['en'],age:21,conditions:[]}))
  let instant=0,page
  const off=()=>()=>{}
  const services={
    'resident-model':{get:id=>people.find(p=>p.id===id),participant:()=>true,current:()=>undefined,minute:()=>0,subscribe:off},
    relationships:{subscribe:off},'messaging-backend':{attach:off,reviewReady:()=>false},
    'phone-network-and-numbers':{available:()=>true,status:()=>({charge:1})},
    'game-clock':{now:()=>({instant,date:'2026-09-17'}),participate:off,subscribe:off},
    'save-state':{snapshot:()=>({status:'ready'}),watch:off}
  }
  const city={open:true,state:{data:{}},panel:{querySelector:()=>page?.body},
    devices:{client:'Phone',a:{},inbox:()=>city.show(null,null,[])},
    show(_,text,buttons){
      if(page)page.body.isConnected=false
      const body={isConnected:true,dataset:{},querySelector:()=>null,
        replaceChildren(...nodes){this.text=nodes.map(n=>n.textContent).join('')}}
      if(text)bindLines(body,text)
      page={body,buttons,scrollTop:0};doc.activeElement=city.panel
    }}
  links.set(city,{homes:{town:{people,edges:[]}}})
  cleanup.push(()=>links.delete(city))
  const {service,update}=dating.setup({city,get:key=>services[key],signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn)})
  for(const id of ['player','a','b','c'])assert.equal(service.issue(id,'profile',id,
    {open:true,enrolled:true,activity:'walks',publish:true,prompt:false}),'committed')
  const choices=[]
  city.dating.inbox(choices);choices[0][1]()
  return {doc,service,people,page:()=>page,click:name=>page.buttons.find(([label])=>label===name)[1](),
    tick(ms){instant=ms;update({dt:0})}}
}

for(const action of ['Like','Pass'])test(`${action} keeps the focused control and scroller through both confirmation beats`,t=>{
  const f=browse(t),label=action==='Like'?'Liked':'Passed'
  f.click(action)
  const page=f.page(),back=page.buttons.at(-1)
  f.doc.activeElement=back;page.scrollTop=120
  for(const [ms,prefix] of [[333,label],[334,'Saved · '+label],[933,'Saved · '+label],[934,'Alex, 21']]){
    f.tick(ms)
    assert.equal(f.page(),page)
    assert.ok(page.body.text.startsWith(prefix),page.body.text)
    assert.equal(f.doc.activeElement,back)
    assert.equal(page.scrollTop,120)
  }
  back[1]()
  assert.notEqual(f.page(),page)
})

test('a changed profile with the same displayed name gets new controls',t=>{
  const f=browse(t)
  f.click('Pass')
  const page=f.page(),next=f.service.profiles('player').rows[0]
  f.people.find(p=>p.id===next.id).conditions.push({key:'combat',start:0,end:null})
  f.tick(334)
  assert.notEqual(f.page(),page)
  f.click('Pass')
  assert.equal(f.service.profiles('player').rows.length,0)
})

test('a second decision supersedes the first timer and Back leaves the inbox untouched',t=>{
  const f=browse(t)
  f.click('Like');f.tick(700);f.click('Pass')
  f.tick(934)
  assert.match(f.page().body.text,/^Passed/)
  f.tick(1034)
  assert.match(f.page().body.text,/^Saved · Passed/)
  f.click('Back')
  const inbox=f.page()
  f.tick(1634)
  assert.equal(f.page(),inbox)
})
