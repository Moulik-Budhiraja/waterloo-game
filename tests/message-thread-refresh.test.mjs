import test from 'node:test'
import assert from 'node:assert/strict'
import {conversationView,invitationExpiry,inviteAction,planAction,threadView,visit} from '../src/things/messaging-backend/thread-view.ts'

for(const group of [false,true]){
  const caption=group?'Invite group here in 30 min':'Invite here in 30 min'
  for(const delay of [10,31])test(`${caption} uses the activation minute and location after ${delay} quiet minutes`,()=>{
    const noon=Date.UTC(2026,8,17,12),sent=[]
    let now=noon,point={key:'outside',level:0,x:1,y:0,z:2},place='our meeting point here'
    const button=inviteAction(group,()=>visit(point,place,now),(op,command)=>sent.push([op,command]),assert.fail)
    assert.equal(button.caption,caption)
    assert.equal(sent.length,0)
    now+=delay*60000+43999
    point={key:'room/123',level:2,x:5,y:3,z:7};place='This building, level 2'
    button.click()
    const start=noon+(delay+30)*60000
    assert.deepEqual(sent,[['send',{offer:{point,place,activity:'a visit',start,alternatives:[start+3600000]}}]])
  })
  test(`${caption} checks eligibility at draw and refuses without sending if it changes`,()=>{
    let eligible=false,refused=0
    const draw=()=>inviteAction(group,()=>eligible?visit({key:'outside',level:0,x:0,y:0,z:0},'here',0):undefined,
      assert.fail,()=>{refused++})
    assert.equal(draw(),undefined)
    assert.equal(refused,0)
    eligible=true
    const button=draw()
    eligible=false
    button.click()
    assert.equal(refused,1)
    assert.equal(draw(),undefined)
  })
}

for(const action of [{decision:'accept'},{decision:'decline'},{decision:'counter'},{intent:'clarify'}]){
  test(`offscreen invitation: ${action.decision??action.intent} reveals before an explicit reply`,t=>{
    const {page}=setup(t)
    const {viewport,spans}=page([[7,80],[8,160]],['plan','text'],500)
    const question={id:7},fields={parent:7,...action},events=[]
    assert.ok(spans[0].getBoundingClientRect().bottom<viewport.getBoundingClientRect().top)
    const click=planAction(fields,question,reason=>{
      events.push(reason)
      viewport.scrollTop=60
      if(spans[0].getBoundingClientRect().top>=viewport.getBoundingClientRect().top)question.read=123
    },(op,command)=>events.push([op,command]))
    click()
    assert.deepEqual(events,['unread'])
    assert.equal(viewport.scrollTop,60)
    click()
    assert.deepEqual(events,['unread',['respond',fields]])
  })
}

test('unread invitation does not intercept a new invite or a booked-plan change',()=>{
  const sent=[],question={id:7}
  for(const fields of [{offer:{activity:'a visit'}},{plan:5,guest:'player',decision:'delay'}]){
    planAction(fields,question,assert.fail,(op,command)=>sent.push([op,command]))()
    assert.deepEqual(sent.pop(),['send',fields])
  }
})

test('an open page refreshes once per invitation deadline even without a hold or a message event',t=>{
  const {page}=setup(t)
  const lines=[{plan:{hold:false,terms:{deadline:90}}},{},{plan:{hold:false,terms:{deadline:30}}}]
  const current=page([[1,80],[2,140],[3,200]],['accept','decline','clarify','back'],100)
  const expired=invitationExpiry(lines,10)
  assert.equal(expired(29),false)
  assert.equal(expired(30),true)
  assert.equal(expired(31),false)
  const next=page([[1,80],[2,140],[3,200]],['back'])
  next.view.restore(current.view.capture())
  assert.equal(next.viewport.scrollTop,100)
  const again=invitationExpiry(lines,30)
  assert.equal(again(89),false)
  assert.equal(again(91),true)
  assert.equal(again(92),false)
  assert.equal(invitationExpiry(lines,91),undefined)
  assert.equal(invitationExpiry([],10),undefined)
})

function setup(t){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  const doc={activeElement:null}
  Object.defineProperty(globalThis,'document',{value:doc,configurable:true})
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else delete globalThis.document
  })
  const panel={querySelector:()=>null,querySelectorAll:()=>buttons}
  let buttons
  function page(rows,keys,top=0){
    const viewport={scrollTop:top,clientHeight:100,scrollHeight:600,getBoundingClientRect:()=>({top:40,bottom:140})}
    const spans=rows.map(([,y])=>({getBoundingClientRect(){
      const top=40+y-viewport.scrollTop
      return {top,bottom:top+60}
    }}))
    buttons=keys.map(()=>({focus(options){assert.equal(options.preventScroll,true);doc.activeElement=this}}))
    doc.activeElement=panel
    const view=threadView(panel,viewport,keys,rows.map(([id])=>({id})),spans)
    return {view,viewport,buttons,spans}
  }
  function list(rows,top=0){
    const keys=rows.map(([key])=>key)
    const {viewport,buttons,spans}=page(rows,keys,top)
    buttons.forEach((button,i)=>Object.assign(button,spans[i],{textContent:rows[i][2]}))
    return {view:conversationView(panel,viewport,keys),viewport,buttons}
  }
  return {doc,page,panel,list}
}

test('Conversations keeps the visible focused peer through reordering and unread label changes, even from the bottom',t=>{
  const {doc,list}=setup(t)
  const old=list([['thread/a',480,'Alex'],['thread/b',540,'Alex']],500)
  doc.activeElement=old.buttons[1]
  const position=old.view.capture()
  const next=list([['thread/b',100,'Alex · 1 new'],['thread/a',480,'Alex']])
  next.view.restore(position)
  assert.equal(doc.activeElement,next.buttons[0])
  assert.equal(next.viewport.scrollTop,60)
  assert.equal(next.buttons[0].getBoundingClientRect().top,old.buttons[1].getBoundingClientRect().top)
})

test('Conversations anchors a surviving visible row without transferring Join focus to a thread or overriding new focus',t=>{
  const {doc,panel,list}=setup(t)
  const old=list([['join/g',100,'Join group'],['thread/a',160,'Alex'],['back',220,'Back']],130)
  doc.activeElement=old.buttons[0]
  const position=old.view.capture()
  const next=list([['thread/g',100,'Group'],['thread/a',240,'Alex'],['back',300,'Back']])
  next.view.restore(position)
  assert.equal(next.viewport.scrollTop,210)
  assert.equal(doc.activeElement,panel)
  doc.activeElement=next.buttons[1]
  const again=next.view.capture()
  const later=list([['thread/a',180,'Alex'],['back',240,'Back']])
  doc.activeElement=later.buttons[1]
  later.view.restore(again)
  assert.equal(doc.activeElement,later.buttons[1])
})

test('dirty refresh keeps a surviving visible message at its offset and follows the same control, not its index',t=>{
  const {doc,page}=setup(t)
  const old=page([[7,100],[8,160],[9,220]],['text','older','back'],130)
  doc.activeElement=old.buttons[1]
  const position=old.view.capture()
  const next=page([[8,80],[9,140],[10,260]],['answer/10','text','older','back'])
  next.view.restore(position)
  assert.equal(next.spans[0].getBoundingClientRect().top,old.spans[1].getBoundingClientRect().top)
  assert.ok(next.spans[2].getBoundingClientRect().top>=140)
  assert.equal(doc.activeElement,next.buttons[2])
})

test('refresh follows the bottom, never transfers a reply to a different question or steals new focus',t=>{
  const {doc,page,panel}=setup(t)
  const old=page([[1,200]],['answer/1','text'],499.75)
  doc.activeElement=old.buttons[0]
  const position=old.view.capture()
  const next=page([[1,200],[2,300]],['answer/2','text'])
  next.view.restore(position)
  assert.equal(next.viewport.scrollTop,next.viewport.scrollHeight)
  assert.equal(doc.activeElement,panel)
  next.viewport.scrollTop=120
  doc.activeElement=next.buttons[1]
  const scrolled=next.view.capture()
  const later=page([[3,300]],['answer/3','text'])
  doc.activeElement=later.buttons[0]
  later.view.restore(scrolled)
  assert.equal(later.viewport.scrollTop,120)
  assert.equal(doc.activeElement,later.buttons[0])
})
