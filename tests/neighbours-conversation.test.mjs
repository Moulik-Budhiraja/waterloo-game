import test from 'node:test'
import assert from 'node:assert/strict'
import {action,carry,clock,path,start} from '../src/household.ts'
import {noraDialogue,noraGreeting} from '../src/neighbours.ts'
import {fixed} from '../src/things/localized-text-system/screen.ts'

function conversation(agreed=false,minute=1026,available=()=>true){
  const local={year:2026,month:12,day:17,dayOfWeek:4,minute}
  const s=start(local),notices=[]
  clock(s,local)
  if(agreed)assert.ok(action(s,'accept',s.revision))
  let body,closed=0
  const city={open:false,panel:{dataset:{},querySelector:q=>q==='p'?body:null,contains:q=>body===q},
    show(title,text,choices,page){this.open=true;this.panel.dataset.page=page;body={text}},
    close(){this.open=false;closed++},notify:q=>notices.push(q.key)}
  const dialogue=noraDialogue(s,city)
  const greeting=noraGreeting(s,s.revision,available,city)
  dialogue.show(fixed('neighbours.dialogue.hi-nice-to-see-you'),[],true)
  function openRequest(){clock(s,{...local,minute:1022})}
  function expire(preApplied=false){
    const target=preApplied?structuredClone(s):s
    clock(target,{...local,minute:1027})
    if(preApplied)Object.assign(s,target)
    dialogue.update()
  }
  return {s,city,notices,dialogue,greeting,openRequest,expire,closed:()=>closed}
}

for(const decision of ['accept','decline'])test(`17:01 greeting follows the new request and permits ${decision} at its current revision`,()=>{
  const f=conversation(false,1021),before=f.greeting.revision
  assert.equal(f.s.phase,'planned')
  const original=f.city.panel.querySelector('p')
  f.openRequest()
  assert.equal(f.greeting.valid(),true,'How’s it going before the next frame')
  f.dialogue.update()
  assert.equal(f.city.panel.querySelector('p'),original)
  assert.equal(f.greeting.valid(),true,'number topic remains eligible')
  assert.equal(f.s.phase,'offered')
  assert.equal(f.greeting.revision,before+1)
  assert.equal(action(f.s,decision,before),false)
  assert.ok(action(f.s,decision,f.greeting.revision))
  assert.equal(f.s.phase,decision==='accept'?'agreed':'retry')
  assert.equal(f.greeting.eligible(),false)
  assert.equal(f.closed(),0)
  assert.deepEqual(f.notices,[])
})

for(const replacement of [false,true])test(`17:01 greeting across both boundaries preserves ${replacement?'a replacement':'the expiry guard'}`,()=>{
  const f=conversation(false,1021)
  if(replacement)f.city.show(null,null,[],f.city.panel.dataset.page)
  f.openRequest();f.dialogue.update()
  assert.ok(f.city.open)
  f.expire(true)
  assert.equal(f.greeting.eligible(),false)
  assert.equal(f.city.open,replacement)
  assert.equal(f.closed(),replacement?0:1)
  assert.equal(f.notices.length,replacement?0:1)
})

test('opening the request does not waive proximity or unrelated revision checks',()=>{
  let nearby=true
  const f=conversation(false,1021,()=>nearby)
  nearby=false;f.openRequest()
  assert.equal(f.greeting.eligible(),false)
  nearby=true
  assert.equal(f.greeting.eligible(),true)
  f.s.revision++
  assert.equal(f.greeting.valid(),false)
  assert.equal(f.closed(),1)
  assert.equal(f.s.phase,'offered')
})

for(const agreed of [false,true])for(const initial of [true,false]){
  test(`17:07 dismisses Nora's ${agreed?'agreed':'offered'} ${initial?'greeting':'follow-up'} once`,()=>{
    const f=conversation(agreed)
    if(!initial)f.dialogue.show(fixed(agreed?'neighbours.dialogue.the-box-is-by-the-door-are-you-still-able-t':
      'neighbours.dialogue.ivo-missed-our-pickup-he-s-still-on-a-call'),[])
    f.dialogue.update()
    assert.ok(f.city.open&&f.greeting.eligible())
    assert.equal(f.closed(),0)
    f.expire(agreed)
    assert.equal(f.s.phase,'retry')
    assert.equal(f.s.inventory.books,'p0003')
    assert.equal(f.greeting.eligible(),false)
    assert.equal(f.city.open,false)
    f.dialogue.update()
    assert.equal(f.closed(),1)
    assert.deepEqual(f.notices,['neighbours.notice.the-situation-has-changed-talk-to-nora-agai'])
  })
}

for(const mode of ['closed','other page','replacement'])test(`Nora deadline leaves ${mode} alone`,()=>{
  const f=conversation(true)
  if(mode==='closed')f.city.close()
  else f.city.show(null,null,[],mode==='replacement'?f.city.panel.dataset.page:'phone-home')
  const count=f.closed()
  f.expire(true)
  assert.equal(f.city.open,mode!=='closed')
  assert.equal(f.closed(),count)
  assert.deepEqual(f.notices,[])
})

test('completed pickup is not expired by the request deadline',()=>{
  const f=conversation(true)
  f.city.close()
  assert.ok(action(f.s,'pickup',f.s.revision))
  f.expire()
  assert.equal(f.s.phase,'carrying')
  assert.equal(f.s.inventory.books,'player')
  assert.deepEqual(f.notices,[])
})

test('Nora still rejects a stale activation before the next dialogue update',()=>{
  const f=conversation()
  clock(f.s,{year:2026,month:12,day:17,dayOfWeek:4,minute:1027})
  assert.equal(f.greeting.valid(),false)
  f.dialogue.update()
  assert.equal(f.closed(),1)
  assert.equal(f.notices.length,1)
})

test('Nora’s next-day thanks keeps both conversation guards current exactly once',()=>{
  const thursday={year:2026,month:12,day:17,dayOfWeek:4,minute:1022}
  const s=start(thursday)
  clock(s,thursday)
  assert.ok(action(s,'accept',s.revision))
  assert.ok(action(s,'pickup',s.revision))
  for(const point of path.slice(1))carry(s,point,true)
  assert.ok(action(s,'drop',s.revision))
  clock(s,{...thursday,day:18,dayOfWeek:5,minute:600})

  let nearby=true,closed=0,notified=0
  const city={close(){closed++},notify(){notified++}}
  const greet=revision=>noraGreeting(s,revision,()=>nearby,city)
  const before=s.revision
  const stale=greet(before-1)
  assert.equal(stale.thanks,false)
  assert.equal(stale.eligible(),false)
  assert.equal(s.receipt.seen,false)

  const first=greet(before)
  assert.equal(first.thanks,true)
  assert.equal(s.phase,'thanked')
  assert.equal(s.receipt.seen,true)
  assert.equal(s.revision,before+1)
  assert.equal(first.valid(),true,'Trade numbers')
  assert.equal(first.eligible(),true,'Ask about going out')
  assert.deepEqual([closed,notified],[0,0])

  nearby=false
  assert.equal(first.eligible(),false)
  assert.equal(first.valid(),false)
  assert.deepEqual([closed,notified],[1,1])
  nearby=true
  const again=greet(s.revision)
  assert.equal(again.thanks,false)
  assert.equal(s.revision,before+1)
  assert.equal(again.valid(),true)
  assert.equal(again.eligible(),true)
  s.revision++
  assert.equal(again.eligible(),false)
  assert.equal(again.valid(),false)
  assert.deepEqual([closed,notified],[2,2])
})
