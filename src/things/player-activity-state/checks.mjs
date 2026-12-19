import test from 'node:test'
import assert from 'node:assert/strict'
import {createActivity} from './index.ts'

function fixture(){
  const a=createActivity()
  a.register('walker',{move:0,run:0,jump:0,dive:0,grab:0,look:0,interact:0})
  a.register('life',{sit:0,stand:0,shiftSeat:0,use:1})
  a.register('transport',{control:0,exit:0,enter:0})
  a.register('custody',{review:0,escape:0,move:0})
  a.register('phone',{openMenu:0,closeMenu:0,menuChoice:0,use:1})
  a.register('map',{travel:0,openMenu:0})
  a.register('bag',{pickup:1,drop:0,throw:0})
  a.register('combat',{fight:1})
  a.register('world',{})
  return a
}
test('ordered publication, stale offers, observer isolation and duplicate samples',()=>{
  const a=fixture(),order=[]
  a.subscribe(e=>{assert.equal(a.read(),e.current);order.push('a'+e.current.revision);a.sync('walker',{physical:'running'})})
  a.subscribe(()=>{throw Error('observer')})
  const off=a.subscribe(e=>order.push('b'+e.current.revision))
  a.sync('walker',{physical:'walking'})
  off()
  assert.deepEqual(order,['a1','b1','a2','b2'])
  assert.equal(a.can('move',{owner:'walker',revision:0}).reason,'stale')
  assert.equal(a.sync('bag',{physical:'idle'}),false)
  assert.equal(a.read().revision,2)
  assert(Object.isFrozen(a.read()))
})
test('passenger seat, menu, rebuild, stand, reverse speed and failed exit',()=>{
  const a=fixture(),owner='transport',support={role:'passenger',id:'A'}
  a.sync(owner,{support})
  a.sync('life',{seat:'B'})
  a.sync('phone',{focus:{owner:'phone',page:'home'}})
  const s=a.read()
  assert.equal(s.body,'seated')
  assert.equal(a.can('jump',{owner:'walker'}).reason,'focus')
  a.sync(owner,{support:{...support,seat:'B'}})
  assert.equal(a.read().seat,'B')
  a.sync('phone',{focus:null})
  a.sync('life',{seat:null})
  assert.equal(a.read().body,'riding')
  a.sync(owner,{support:null})
  const token=a.begin('enter',{owner,target:'C'})
  a.commit(token,{support:{role:'driver',id:'C'},finish:true})
  for(const speed of [-.56,.56])assert(!a.can('exit',{owner,speed}).allowed)
  for(const speed of [-.55,0,.55])assert(a.can('exit',{owner,speed}).allowed)
  assert(!a.begin('exit',{owner,world:false}))
  assert.equal(a.read().body,'driving')
  a.sync(owner,{support:null})
  a.sync(owner,{support:{role:'rider',id:'D'}})
  assert(a.can('control',{owner}).allowed)
  a.sync(owner,{support:null})
  assert.equal(a.read().body,'idle')
})
test('contact is once only and custody interrupts preparation or recovery',()=>{
  for(const early of [true,false]){
    const a=fixture(),token=a.begin('fight',{owner:'combat',target:'resident'})
    let hits=0
    const contact=()=>a.commit(token,{effect:()=>!!++hits})
    if(early)a.sync('custody',{restraint:'detained'})
    contact();contact()
    a.sync('custody',{restraint:'detained'})
    assert.equal(hits,early?0:1)
    assert(!a.read().action)
    assert(a.can('review',{owner:'custody'}).allowed)
    a.sync('custody',{restraint:'free'})
    assert(a.can('move',{owner:'walker'}).allowed)
  }
})
test('one load, failed drop, household carry and satchel free hand',()=>{
  for(const kind of ['satchel','books']){
    const a=fixture(),owner='bag',hands={owner,id:'S',kind,hands:kind==='books'?2:1}
    const t=a.begin('pickup',{owner})
    a.commit(t,{hands});a.finish(t)
    assert(!a.can('pickup',{owner}).allowed)
    assert.equal(a.can('fight',{owner:'combat'}).allowed,kind==='satchel')
    assert(!a.can('travel',{owner:'map'}).allowed)
    assert(!a.begin('drop',{owner,world:false}))
    assert.deepEqual(a.read().hands,hands)
    a.commit(a.begin('drop',{owner}),{hands:null,finish:true})
    assert(!a.read().hands)
  }
})
test('late completion after cancellation or disposal has no effect',()=>{
  const a=fixture(),start=()=>a.begin('travel',{owner:'map'})
  const first=start()
  a.cancel(first,'abort')
  const next=start(),s=a.read()
  assert.notEqual(first,next)
  assert(!a.commit(first,{effect:()=>assert.fail()}))
  assert.equal(a.read(),s)
  a.dispose()
  assert(!a.commit(next,{effect:()=>assert.fail()}))
  assert.notEqual(fixture().read().session,s.session)
})
test('use events and recovery keep identity across gait changes',()=>{
  const a=fixture(),credits=[]
  a.subscribe(e=>{if(e.use)credits.push(e.use.token)})
  const request={owner:'life',subtype:'read',target:'book',movement:'free'}
  const first=a.begin('use',request)
  a.sync('walker',{physical:'walking'})
  a.commit(first);a.commit(first);a.recover(first)
  assert(!a.begin('use',request))
  a.finish(first)
  const second=a.begin('use',{...request,instant:true})
  assert.deepEqual(credits,[first,second])
})
test('focus choices revalidate hands and world, custody wins over simultaneous focus',()=>{
  const a=fixture(),owner='phone',focus={owner,page:'home'}
  a.sync('bag',{hands:{kind:'books',id:'bundle',hands:2,owner:'bag'}})
  a.sync(owner,{focus})
  assert.equal(a.can('menuChoice',{owner,choice:'use',world:false}).reason,'hands')
  a.sync('bag',{hands:null})
  assert.equal(a.can('menuChoice',{owner,choice:'use',world:false}).reason,'world')
  a.sync(owner,{focus:null})
  a.settle([{owner,facts:{focus}},{owner:'custody',facts:{restraint:'detained'}}])
  assert(!a.read().focus)
  assert.equal(a.can('move',{owner:'walker'}).reason,'restraint')
  a.sync('world',{status:{receipt:true}})
  a.sync('custody',{restraint:'free'})
  assert(a.can('move',{owner:'walker'}).allowed)
  assert(!a.can('enter',{owner:'transport'}).allowed)
})
test('withdrawn travel permission prevents a late charge',()=>{
  const a=fixture(),token=a.begin('travel',{owner:'map'})
  a.sync('world',{status:{wanted:true}})
  assert(!a.commit(token,{effect:()=>assert.fail()}))
  assert(a.cancel(token,'denied'))
  assert(!a.read().action)
})
test('satchel owner reverses once before contact and rechecks the first aim after recovery',()=>{
  const a=fixture(),token=a.begin('pickup',{owner:'bag',subtype:'satchel',target:'S',movement:'cancel-on-move'})
  let pending
  for(const time of [.2,.25]){
    if(a.can('fight',{owner:'combat'}).allowed)pending??=time
    a.cancel(token,'reverse',true)
  }
  assert.equal(pending,.2)
  assert(!a.commit(token,{effect:()=>assert.fail()}))
  assert(a.finish(token))
  assert(a.begin('fight',{owner:'combat',target:String(pending)}))
  assert(!a.read().hands)
  assert(!a.begin('fight',{owner:'combat'}))
})
test('registered family, hand count, interruption, release and stale listener cleanup',()=>{
  const a=fixture()
  assert.equal(a.can('fight',{owner:'combat',hands:0}).reason,'unavailable')
  assert.equal(a.can('move',{owner:'walker',family:'fight'}).reason,'unavailable')
  assert.equal(a.can('unknown',{owner:'walker'}).reason,'unavailable')
  const off=a.register('shop',{work:1})
  const token=a.begin('work',{owner:'shop'})
  off()
  assert(!a.read().action)
  assert(!a.commit(token,{effect:()=>assert.fail()}))
  a.sync('world',{status:{down:true}})
  assert(a.can('look',{owner:'walker'}).allowed)
  assert.equal(a.can('move',{owner:'walker'}).reason,'recovery')
})

import {registerOwners,route,reconcile,allowed} from './live.ts'

function game(){
  const a=createActivity()
  registerOwners(a)
  return a
}

test('live input families fail closed while suspended, including programmatic requests',()=>{
  const a=game()
  const entries={
    walker:['look','move','run','jump','interact'],life:['stand','sit','shiftSeat','use','pickup','throw'],
    combat:['fight'],bag:['pickup','drop','throw'],transport:['enter','control','exit'],
    custody:['review','escape','move','run'],recovery:['travel','use'],map:['travel','menuChoice','openMenu','closeMenu'],
    phone:['menuChoice','openMenu','closeMenu'],lift:['menuChoice','openMenu','closeMenu'],
    work:['work'],household:['use','drop'],picnic:['use'],devices:['use'],practice:['use'],pets:['use'],return:['use']
  }
  const before=a.read()
  a.suspend(true)
  for(const [owner,intents] of Object.entries(entries))for(const intent of intents){
    assert.equal(a.can(intent,{owner}).allowed,false,owner+'/'+intent)
    assert(!a.begin(intent,{owner,instant:true}))
  }
  for(const intent of entries.walker)assert(!route(a,intent))
  assert.equal(a.read(),before)
})
test('steering and brake replace gait and jump, focus consumes both, dismount preserves phone',()=>{
  for(const role of ['driver','rider','passenger']){
    const a=game(),support={id:'A',role}
    reconcile(a,support,undefined,undefined,{},'free')
    assert(route(a,'move'))
    assert.equal(route(a,'jump'),role!=='passenger')
    assert(!a.can('jump',{owner:'walker'}).allowed)
    assert(!allowed(a,'fight','combat',1))
    a.sync('phone',{focus:{owner:'phone',page:'home'}})
    assert(!route(a,'move'))
    assert(!route(a,'interact'))
    reconcile(a,undefined,undefined,undefined,{},'free')
    assert(a.read().focus)
    a.sync('phone',{focus:null})
    assert.equal(a.read().body,'idle')
  }
})
test('paired world samples are silent and menu choices revalidate actual hands and duty',()=>{
  const a=game(),hands={owner:'household',id:'bundle',kind:'books',hands:2}
  const sample=()=>reconcile(a,undefined,undefined,hands,{household:true,shift:true},'free')
  sample()
  const s=a.read()
  sample()
  assert.equal(a.read(),s)
  a.sync('phone',{focus:{owner:'phone',page:'car'}})
  assert(!allowed(a,'enter','transport'))
  assert(!allowed(a,'work','work'))
  a.sync('phone',{focus:null})
  assert(route(a,'jump'))
})
test('map travel remains reserved until commit and may be refused at landing',()=>{
  const a=game()
  a.sync('map',{focus:{owner:'map',page:'map'}})
  const token=a.begin('travel',{owner:'map'})
  assert(token)
  assert(!a.can('menuChoice',{owner:'map'}).allowed)
  a.sync('world',{status:{wanted:true}})
  assert(!a.commit(token))
  a.cancel(token,'failed')
  assert.equal(a.read().focus.owner,'map')
})
