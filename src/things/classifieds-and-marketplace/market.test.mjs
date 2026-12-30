import test from 'node:test'
import assert from 'node:assert/strict'
import {market} from './service.ts'
import {panel} from './panel.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {createClock} from '../game-clock/index.ts'
import {example} from './supply.ts'
import {accepts,eligible,minute} from './market.ts'

function setup(){
  let t=Date.parse('2026-04-24T16:00:00Z')
  const clock=createClock(t),inv=createInventory(undefined,()=>{},new AbortController().signal)
  const online=new Set(),blocked=new Set()
  const service=market(undefined,{},{
    usable:(s,t)=>eligible(s,inv,t),free:()=>true,working:v=>v,
    available:(a,b)=>!blocked.has(a)&&!blocked.has(b),online:a=>!online.has(a)
  },()=>t,()=>{},()=>{})
  const session=actor=>service.session({actor,device:'Computer',connected:()=>true})
  function seed(kind,a){
    const s=example(inv,clock,t,kind,a),c=session(a)
    assert.ok(service.registerSource(s))
    return c.submit(c.command({op:'publish',target:s.id,expected:1}))
  }
  return {seed,session,service,online,blocked,now:()=>t,advance:n=>service.advance(t+=n*minute)}
}
for(const [kind,action,intent] of [['pet','Report sighting','sighting'],['job','Offer to help','work'],['sublet','Request viewing','viewing']]){
  test(`${kind}: closing and sending a specialized form preserves the enquiry draft`,t=>{
    const {seed,session,service,now}=setup(),id=seed(kind,'seller')
    const prior=Object.getOwnPropertyDescriptor(globalThis,'document')
    t.after(()=>{if(prior)Object.defineProperty(globalThis,'document',prior);else delete globalThis.document})
    let field,choices,client
    globalThis.document={createElement(tag){
      if(tag==='input')return field={style:{},focus(){}}
      return {style:{},append(){}}
    }}
    const city={panel:{querySelector:()=>({after(){}})},show(_,lines,list){choices=list;field=undefined},
      notify(){assert.fail('Unexpected Classifieds error')}}
    const ui=panel(city,()=>client=session('player'),now,()=>false)
    function choose(name){
      const option=choices.find(([label])=>label===name)
      assert.ok(option,name);option[1]()
    }
    function open(action){
      ui.open()
      choices[0][1]() // Only the seeded listing is present.
      choose(action)
      return field.value
    }
    function typeAndClose(value){
      field.value=value;field.oninput()
      ui.leave();client.release()
    }
    const question='Is this still current?',special='I can be there at noon.'
    assert.equal(open('Enquire'),'')
    typeAndClose(question)
    const template=open(action)
    if(kind==='pet')assert.match(template,/^Seen near .+ at /)
    else assert.equal(template,kind==='job'?'I can help with this job.':'Can I view the room?')
    typeAndClose(special)
    assert.equal(open('Enquire'),question)
    ui.leave();client.release()
    assert.equal(open(action),special)
    choose('Send')
    const [line]=service.save().chats[0].lines
    assert.equal(line.intent,intent);assert.equal(line.text,special)
    assert.equal(client.draft(id),question)
    ui.leave();client.release()
    assert.equal(open(action),template)
  })
}
test('anchored pages, close boundaries and revision checks',()=>{
  const {seed,session,service,advance}=setup(),a=session('player')
  for(let i=0;i<15;i++)seed('book','r'+i)
  const first=a.query()
  assert.equal(first.rows.length,12)
  seed('bike','latest')
  const remaining=a.query({},first.next).rows
  assert.equal(remaining.length,3)
  assert.equal(new Set([...remaining,...first.rows].map(p=>p.id)).size,15)
  assert.equal(a.query({search:'cOuRsE clean',max:29}).rows.length,0)
  assert.ok(accepts(service.save()))
  advance(7*1440)
  assert.equal(a.query().rows.length,0)
})
test('blocked delivery, closed thread privacy, receipt replay and hostile saves',()=>{
  const {seed,session,service,advance,online,blocked}=setup(),a=session('player'),b=session('seller')
  const target=seed('pet','seller')
  online.add('seller')
  const q=a.command({op:'send',target,expected:1,text:'At the library',intent:'sighting'})
  const id=a.submit(q)
  assert.equal(b.thread(id),null)
  blocked.add('player');online.clear();advance(1)
  assert.equal(b.thread(id),null)
  blocked.clear();advance(1);advance(5)
  assert.equal(a.submit(q),id)
  assert.throws(()=>a.submit({...q,text:'Changed'}))
  assert.equal(a.thread(id).lines.length,2)
  assert.equal(session('other').thread(id),null)
  const d=service.save()
  assert.ok(accepts(d))
  d.chats[0].buyer='other'
  assert.ok(!accepts(d))
})
test('seller edits preserve deadline, reject stale input and keep other parties out',()=>{
  const {seed,session,service,advance}=setup(),a=session('player'),b=session('seller')
  const target=seed('book','seller'),before=a.detail(target)
  advance(10)
  const edit={op:'edit',expected:1,target,copy:{title:'Cafe\u0301 book',description:'Bent cover',price:20}}
  assert.throws(()=>a.submit(a.command(edit)))
  b.submit(b.command(edit))
  assert.equal(a.detail(target).close,before.close)
  assert.equal(a.query({search:'CAFÉ bent'}).rows.length,1)
  assert.throws(()=>a.submit(a.command({op:'send',target,expected:1,text:'Old'})))
  const id=a.submit(a.command({op:'send',target,expected:2,text:'Still available?'}))
  b.submit(b.command({op:'send',target,expected:2,intent:id,text:'Yes'}))
  assert.equal(a.thread(id).lines.length,2)
  assert.equal(a.query().unread,1)
  a.submit(a.command({op:'read',target:id,expected:2,through:2}))
  assert.equal(a.query().unread,0)
  assert.ok(accepts(service.save()))
  const changed=service.save()
  changed.posts[0].revision++
  assert.equal(accepts(changed),false)
})
test('message limits count code points and rejected sends do not consume the serial',()=>{
  const {seed,session,service}=setup(),a=session('player'),target=seed('book','seller')
  const send=text=>a.submit(a.command({op:'send',target,expected:1,text}))
  for(const text of ['','\t','abc\u0000','🐾'.repeat(401)])assert.throws(()=>send(text))
  assert.ok(send('🐾'.repeat(400)))
  assert.equal(service.save().receipts.at(-1).command.serial,1)
  assert.ok(accepts(service.save()))
})
