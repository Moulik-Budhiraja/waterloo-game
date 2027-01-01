import test from 'node:test'
import assert from 'node:assert/strict'
import dating from '../src/things/dating-and-romance/thing.ts'
import {links} from '../src/things/game-clock/live.ts'
import {bindLines} from '../src/things/localized-text-system/city.ts'

function browse(t,matches=[],cards={}){
  const cleanup=[]
  t.after(()=>{for(const fn of cleanup.reverse())fn()})
  const doc={createTextNode:textContent=>({textContent}),createElement:()=>({})}
  for(const [name,value] of Object.entries({window:new EventTarget(),document:doc,HTMLButtonElement:class {}})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    cleanup.push(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  const people=['a','b','c'].map(id=>({id,name:'Alex',languages:['en'],age:21,conditions:[],...cards[id]}))
  let instant=0,page
  const rosters=[]
  const off=()=>()=>{}
  const services={
    'resident-model':{get:id=>people.find(p=>p.id===id),participant:()=>true,current:()=>undefined,minute:()=>0,subscribe:off},
    relationships:{subscribe:off,snapshot:()=>[]},'messaging-backend':{attach:off,reserved:()=>[],reviewReady:()=>false,
      serial:()=>rosters.length,revision:()=>rosters.length,
      roster({batch}){rosters.push(batch);return {status:'committed'}}},
    'phone-network-and-numbers':{available:()=>true,status:()=>({charge:1})},
    'game-clock':{now:()=>({instant,date:'2026-09-17'}),participate:off,subscribe:off},
    'save-state':{snapshot:()=>({status:'ready'}),watch:off}
  }
  const messages=[]
  const city={open:true,state:{data:{}},panel:{querySelector:()=>page?.body},
    devices:{client:'Phone',a:{},inbox:()=>city.show(null,null,[]),conversations:{thread:key=>messages.push(key)}},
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
  const match=id=>{
    assert.equal(service.issue('player','like',id),'committed')
    assert.equal(service.issue(id,'like','player'),'committed')
  }
  matches.forEach(match)
  const choices=[]
  city.dating.inbox(choices);choices[0][1]()
  return {doc,service,people,match,rosters,messages,inbox:city.devices.inbox,page:()=>page,click:name=>page.buttons.find(([label])=>label===name)[1](),
    tick(ms){instant=ms;update({dt:0})}}
}

test('same-name match controls use shared ages, target the chosen match and leave unique names alone',t=>{
  const f=browse(t,['b','a','c'],{a:{name:'Isabel',age:53,duty:'between jobs'},b:{name:'Isabel',age:29,duty:'shop'},c:{name:'Jas'}})
  const labels=()=>f.page().buttons.map(([label])=>label)
  for(const action of ['Message','Unmatch','Block']){
    assert.deepEqual(labels().filter(label=>label.startsWith(action+' ')),['Isabel, 29','Isabel, 53','Jas'].map(name=>action+' '+name))
  }
  const matches=f.service.status('player').matches
  f.click('Message Isabel, 53')
  assert.deepEqual(f.messages,[matches.find(m=>m.target==='a').channel])
  f.click('Unmatch Isabel, 29')
  assert.deepEqual(f.service.status('player').reopen,['b'])
  assert.ok(labels().includes('Reopen with Isabel, 29'))
  f.click('Block Isabel, 53')
  assert.deepEqual(f.service.status('player').matches.map(m=>m.target),['c'])
  f.click('Reopen with Isabel, 53')
  assert.deepEqual(f.service.status('player').reopen,['b'])
  assert.ok(labels().includes('Reopen with Isabel'))
})

test('equal-age matches use routine, then stable ordinals independent of match order',t=>{
  const f=browse(t,['b','c','a'],{c:{duty:'shop'}})
  const labels=()=>f.page().buttons.map(([label])=>label)
  assert.deepEqual(labels().filter(n=>n.startsWith('Message ')),[
    'Message Alex, 21 · student #2','Message Alex, 21 · shop','Message Alex, 21 · student #1'])
  f.click('Block Alex, 21 · student #1')
  assert.deepEqual(f.service.status('player').reopen,['a'])
  assert.ok(labels().includes('Unmatch Alex, 21 · student #2'))
  assert.ok(labels().includes('Reopen with Alex, 21 · student #1'))
})

test('withdrawal without matches still goes straight to Join',t=>{
  const f=browse(t)
  f.click('Withdraw profile')
  assert.equal(f.service.status('player').enrolled,false)
  assert.match(f.page().buttons[0][0],/^Join/)
})

for(const action of ['Like','Pass'])test(`Keep profile preserves matches and cancels pending ${action} beats`,t=>{
  const f=browse(t,['a'])
  f.click(action)
  const before=f.service.save()
  f.click('Withdraw profile')
  const prompt=f.page()
  assert.deepEqual(prompt.buttons.map(([label,,risk])=>[label,!!risk]),[['Keep profile',false],['Confirm withdrawal',true]])
  assert.match(prompt.body.text,/ends all matches.*closes.*chats.*drafts.*Rejoining will not restore/)
  f.tick(334);f.tick(934)
  assert.equal(f.page(),prompt)
  f.click('Keep profile')
  prompt.buttons[1][1]()
  assert.deepEqual(f.service.save(),before)
  assert.equal(f.rosters.length,1)
  assert.ok(f.page().buttons.some(([label])=>label==='Message Alex'))
})

test('explicit withdrawal closes every match once and rejoining does not restore them',t=>{
  const f=browse(t,['a','b'])
  f.click('Withdraw profile')
  assert.equal(f.service.status('player').matches.length,2)
  const confirm=f.page().buttons[1][1]
  confirm();confirm()
  assert.equal(f.service.status('player').enrolled,false)
  assert.deepEqual(f.rosters.filter(g=>g.closed).map(g=>g.key),f.rosters.slice(0,2).map(g=>g.key))
  f.page().buttons[0][1]()
  assert.equal(f.service.status('player').enrolled,true)
  assert.equal(f.service.status('player').matches.length,0)
  f.click('Reopen with Alex, 21 · student #1')
  assert.deepEqual(f.service.status('player').reopen,['b'])
  assert.equal(f.service.issue('player','like','a'),'denied')
})

test('a departed withdrawal prompt cannot change the profile or replace the inbox',t=>{
  const f=browse(t,['a'])
  f.click('Withdraw profile')
  const prompt=f.page()
  f.inbox()
  const inbox=f.page()
  for(const [,run] of prompt.buttons)run()
  assert.equal(f.page(),inbox)
  assert.equal(f.service.status('player').matches.length,1)
})

test('a same-name replacement match invalidates withdrawal before the queued refresh',async t=>{
  const f=browse(t,['a'])
  f.click('Withdraw profile')
  const prompt=f.page()
  f.service.issue('a','unmatch','player')
  f.match('b')
  prompt.buttons[1][1]()
  await Promise.resolve()
  assert.notEqual(f.page(),prompt)
  assert.deepEqual(f.service.status('player').matches.map(m=>m.target),['b'])
  assert.equal(f.service.status('player').enrolled,true)
})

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
