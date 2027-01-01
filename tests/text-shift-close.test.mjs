import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {world} from './wallet-world.mjs'
import {liveSources} from '../src/things/messaging-backend/live.ts'
import {messaging,pair} from '../src/things/messaging-backend/index.ts'
import {owners} from '../src/things/game-clock/owners.ts'
import {start as home} from '../src/household.ts'
import {payShift,roster,shiftPage} from '../src/shifts.ts'
import {fixture} from '../src/things/phone-network-and-numbers/fixture.ts'
import {network} from '../src/things/phone-network-and-numbers/network.ts'
import {routing} from '../src/things/phone-network-and-numbers/routing.ts'
import {createResidents} from '../src/things/resident-model/index.ts'
import {relationships} from '../src/things/relationships/index.ts'
import {trials} from '../tools/things/messaging-backend/trials.mjs'

const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const game={phoneQA:{fixture,isolated:network,provider:routing},homes:{town},residents:{isolated:createResidents},
  relationshipProbe:{reset:relationships},messagingQA:{reset:messaging}}
const day=86400000,me='player'
// Ask about tomorrow's roster, after closing unless told otherwise, then accept that shift by text at 11:00. The clock, roster, wallet and messages are the shipped ones.
function accepted(run,asked='22:00'){
  trials(7,game,(_,setup)=>{
    const x=setup({grants:false,start:Date.parse('2026-09-17T'+asked+':00-04:00')}),a=world(),c=a.city,now=x.clock.now(),lead=x.r.role('staff','lead','Shift lead','shop',9000000001)
    x.r.alias(9000000001,lead);x.phone.sync()
    c.data.employment={...roster(now.dayKey,now.minuteOfDay),phase:'finished',modules:3,available:true}
    const at={here:false,busy:false,people:town.people,customer:9000000018}
    const press=key=>{
      const p=shiftPage(c,{...at,day:job().day,minute:job().minute}),f=[...p.fields].find(([,v])=>v.key==='shifts.button.'+key)
      assert.ok(f,key+' in '+[...p.fields.values()].map(v=>v.key))
      p.choices.get(f[0])()
    }
    const job=()=>c.data.employment
    press('check-tomorrow-s-roster')
    const shiftDay=new Date(job().day*day).toISOString().slice(0,10),from=now.instant
    const h=home(now,town)
    const host={state:c,workers:town.people,atTill:()=>at.here,drive:{car:null},out:false,p:{elapsed:0},
      crowd:{encounters:{active:new Map()},flee:new Map()}}
    owners(x.clock,host,h,()=>false)
    // Asking for tomorrow's roster also moves the game's clock to that morning.
    const morning=x.clock.boundary(shiftDay,660)-from
    x.advance(morning)
    let binding
    const bind=()=>{
      const live=liveSources(host,h,x.r,x.phone,x.clock)
      x.access.current=live.current
      binding=live.bind(x.s);binding.update()
    }
    bind()
    x.exchange('trade',lead,me);binding.update();x.advance(morning+3604)
    x.issue('read',{message:1},'committed',me,lead)
    x.issue('respond',{decision:'accept',parent:1},'committed',me,lead)
    const state=()=>[x.s.plan(me,1).seats[0].status,x.s.hasActivePlan(me,pair(me,lead)),job().misses]
    assert.deepEqual([job().phase,...state()],['booked','booked',true,0])
    // Play moves on, then the frame after it lets messages look again.
    const settle=()=>{binding.update();x.s.refresh()}
    const until=(date,minute)=>{x.advance(x.clock.boundary(date,minute)-from);settle()}
    try{run({x,a,at,job,press,state,settle,until,bind,unbind:()=>binding.stop(),from,shiftDay})}
    finally{binding.stop();a.stop();x.close()}
  })
}
const cents=a=>[Math.round(a.city.data.cash*100),a.s.balance('["player","cash","purse"]')]

test('one skip past midnight closes a missed text shift and counts one miss',()=>accepted(({x,a,job,state,settle,bind,unbind})=>{
  x.advance(2*day);settle()
  assert.deepEqual([job().phase,...state()],['finished','missed',false,1])
  unbind();x.reload();bind()
  x.advance(8*day);settle()
  assert.deepEqual(state(),['missed',false,1])
  assert.deepEqual(cents(a),[4500,4500])
}))

test('a save already stuck on booked closes as it loads without a second miss',()=>accepted(({x,a,job,state,bind,unbind})=>{
  unbind()
  x.advance(8*day);x.s.refresh()
  assert.deepEqual([job().phase,...state()],['finished','booked',true,1])
  const before=structuredClone(job())
  x.reload(structuredClone(x.s.save()));bind()
  assert.deepEqual(state(),['missed',false,1])
  assert.deepEqual(job(),before)
  a.city.save()
  const b=a.reload()
  assert.equal(b.city.data.employment.misses,1)
  assert.deepEqual(cents(b),[4500,4500])
  b.stop()
}))

for(const late of [false,true])test(`a worked text shift reports completed ${late?'after the roster has moved to another day':'while its last wage is still being paid'}`,()=>
  accepted(({x,a,at,job,press,state,until,bind,unbind,shiftDay,from})=>{
    until(shiftDay,840)
    at.here=true
    press('sign-in');press('ask-for-order');press('ring-up-order');press('work-until-18-00');until(shiftDay,1080)
    press('take-meal-break');until(shiftDay,1110)
    at.customer=9000000021
    press('resume-shift');press('ask-for-order');press('ring-up-order')
    assert.deepEqual(state(),['booked',true,0])
    if(late)unbind()
    const {post}=a.city.money
    let during
    a.city.money.post=(...args)=>{
      if(!late){x.s.refresh();during=state()[0]}
      return post(...args)
    }
    press('work-until-22-00')
    a.city.money.post=post
    assert.deepEqual([job().phase,job().paid],['finished',450])
    if(late){
      x.advance(x.clock.boundary(shiftDay,1320)+8*day-from)
      assert.deepEqual(state(),['booked',true,0])
      bind()
    }else{
      assert.notEqual(during,'missed')
      until(shiftDay,1320)
    }
    assert.deepEqual(state(),['completed',false,0])
    assert.deepEqual(cents(a),[18000,18000])
    const b=a.reload()
    assert.deepEqual([b.city.data.employment.misses,b.city.data.employment.paid,...cents(b)],[0,450,18000,18000])
    b.stop()
  }))

test('skipping only to 15:00 still reports the miss once, and an early call-out still cancels',()=>{
  accepted(({a,state,until,shiftDay})=>{
    until(shiftDay,900)
    assert.deepEqual(state(),['missed',false,1])
    assert.deepEqual(cents(a),[4500,4500])
  })
  accepted(({press,state,until,shiftDay})=>{
    press('call-out')
    until(shiftDay,841)
    assert.deepEqual(state(),['cancelled',false,0])
  })
})

test('leaving for good after serving is a missed text shift, even when one skip passes midnight',()=>accepted(({x,a,at,job,press,state,until,settle,shiftDay})=>{
  until(shiftDay,840)
  at.here=true
  press('sign-in');press('ask-for-order');press('ring-up-order')
  job().attended=30;at.here=false
  x.advance(3*day);settle()
  assert.deepEqual([job().phase,...state()],['finished','missed',false,1])
  payShift(a.city)
  assert.deepEqual(cents(a),[5400,5400])
}))

for(const meal of [false,true])test(`calling out ${meal?'at the meal':'after serving'} is a missed text shift, even once the roster has moved on`,()=>
  accepted(({a,at,job,press,state,settle,until,shiftDay})=>{
    until(shiftDay,840)
    at.here=true
    press('sign-in');press('ask-for-order');press('ring-up-order')
    if(meal){press('work-until-18-00');until(shiftDay,1080);press('take-meal-break')}
    else{job().attended=30;at.here=false}
    press('call-out')
    // Both presses fit between two looks at the messages.
    press('check-tomorrow-s-roster');settle()
    assert.deepEqual([job().phase,...state()],['vacancy','missed',false,0])
    payShift(a.city)
    assert.deepEqual(cents(a),meal?[11700,11700]:[5400,5400])
  }))

for(const half of [false,true])for(const late of [false,true])test(`${half?'the first half and an hour more':'an hour served'}, then a skip to closing, is a ${half?'completed':'missed'} text shift${late?' after the roster has moved on':''}`,()=>
  accepted(({x,a,at,job,press,state,until,bind,unbind,shiftDay,from})=>{
    until(shiftDay,840)
    at.here=true
    press('sign-in');press('ask-for-order');press('ring-up-order')
    if(half){
      press('work-until-18-00');until(shiftDay,1080);press('take-meal-break');until(shiftDay,1110)
      at.customer=9000000021
      press('resume-shift');press('ask-for-order');press('ring-up-order')
    }
    job().attended=60
    if(late)unbind()
    until(shiftDay,1320)
    assert.equal(job().phase,'finished')
    if(late){x.advance(x.clock.boundary(shiftDay,1320)+8*day-from);bind()}
    assert.deepEqual(state(),[half?'completed':'missed',false,0])
    payShift(a.city)
    assert.deepEqual(cents(a),half?[13500,13500]:[6300,6300])
  }))

test('asking for tomorrow’s roster in the afternoon still brings the text and its shift',()=>accepted(({a,state,until,shiftDay})=>{
  until(shiftDay,840)
  assert.deepEqual(state(),['booked',true,0])
  assert.deepEqual(cents(a),[4500,4500])
},'15:00'))
