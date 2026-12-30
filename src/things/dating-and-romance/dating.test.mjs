import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fixture} from '../phone-network-and-numbers/fixture.ts'
import {network} from '../phone-network-and-numbers/network.ts'
import {routing} from '../phone-network-and-numbers/routing.ts'
import {createResidents} from '../resident-model/index.ts'
import {relationships} from '../relationships/index.ts'
import {dating,hash,accepts} from './index.ts'
import {messaging} from '../messaging-backend/index.ts'
import {trial,cases} from '../../../tools/things/dating-and-romance/trials.mjs'
const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const game={phoneQA:{fixture,isolated:network,provider:routing},homes:{town},residents:{isolated:createResidents},
  relationshipProbe:{reset:relationships},messagingQA:{reset:messaging},datingQA:{reset:dating}}
for(const mode of cases)test(mode,()=>assert.ok(trial(mode,game)))
test('hash and state',()=>{
  assert.equal(hash(''),0)
  assert.equal(hash('é'),31*195+169)
  assert.equal(accepts({revision:0}),false)
})

function world(run){
  const U=Date.UTC(2026,8,17,21,3),f=fixture(U),r=createResidents(U/60000,town),social=relationships(r)
  const lines=network(r,undefined,[],()=>{}),route=routing(f.phone,lines,()=>'outside')
  const phone={...lines,...f.phone,...route,subscribe(a,fn){
    const unsubscribe=lines.subscribe(a,fn),off=a==='player'?f.phone.subscribe(fn):undefined
    return ()=>{unsubscribe();off?.()}
  }}
  let current,msg
  function restore(){
    const state=current?.save(),history=msg?.save()
    current?.stop();msg?.stop()
    if(state)assert.ok(accepts(state))
    msg=messaging(f.clock,r,social,phone,{},history)
    current=dating(r,social,msg,phone,f.clock,town,state)
    return {d:current,msg}
  }
  try{run({...restore(),restore,f,r,social})}
  finally{current.stop();msg.stop();route.stop();lines.stop();social.stop();r.stop();f.phone.stop();f.clock.stop()}
}
const A='player',B='p0003',preferences={enrolled:true,open:true,prompt:false,publish:true,activity:'walks'}
const neighbour='p0004'
function invite(d,guard=()=>true){
  const stages=[]
  assert.equal(d.issue(neighbour,'profile',neighbour,{...preferences,activity:d.status(A).activity,willing:true}),'committed')
  assert.ok(d.ask(A,neighbour,guard,stage=>stages.push(stage),true))
  return stages
}

test('a player question resolves once on active frames at a fixed instant',()=>world(({d,f,social})=>{
  const start=f.clock.now().instant,stages=invite(d)
  d.update(0);d.update(.233)
  assert.deepEqual(stages,[])
  d.update(.001);d.update(.332)
  assert.deepEqual(stages,['heard'])
  d.update(.001)
  assert.deepEqual(stages,['heard','yes'])
  assert.equal(f.clock.now().instant,start)
  assert.equal(Object.keys(d.save().gains).length,1)
  const after=social.read(A,neighbour).tuple.slice()
  d.update(1);f.advanceTo(start+1000);d.update(1)
  assert.deepEqual(stages,['heard','yes'])
  assert.deepEqual(social.read(A,neighbour).tuple,after)
}))

test('clock progress and frame delta do not count the same reply twice',()=>world(({d,f})=>{
  const start=f.clock.now().instant,stages=invite(d)
  let previous=0
  for(const ms of [200,400,566,567]){
    f.advanceTo(start+ms)
    d.update((ms-previous)/1000)
    previous=ms
    assert.deepEqual(stages,ms<234?[]:ms<567?['heard']:['heard','yes'])
  }
}))

for(const reason of ['guard','blur','ineligible'])test(`fixed-time conversation cancels on ${reason} without recording an answer`,()=>world(({d})=>{
  let current=true
  const stages=invite(d,()=>current)
  d.update(.3)
  assert.deepEqual(stages,['heard'])
  if(reason==='guard')current=false
  if(reason==='blur')d.cancel()
  if(reason==='ineligible')assert.equal(d.issue(A,'profile',A,{...preferences,incapable:true}),'committed')
  d.update(.3);d.update(1)
  assert.deepEqual(stages,reason==='blur'?['heard']:['heard','cancel'])
  assert.deepEqual(d.save().declined,[])
  assert.equal(Object.keys(d.save().gains).length,0)
  if(reason!=='ineligible')assert.ok(d.canAsk(A,neighbour))
}))

test('a resident invitation does not advance on fixed-time player frames',()=>world(({d})=>{
  const stages=[]
  assert.ok(d.ask(neighbour,A,()=>true,stage=>stages.push(stage),true))
  d.update(1)
  assert.deepEqual(stages,[])
  assert.equal(d.canAsk(A,neighbour),false)
}))

test('import, bounded discovery and once per local day across reload',()=>world(({d,restore})=>{
  assert.equal(town.people.filter(p=>d.partner(p.id)).length,1104)
  assert.equal(d.status(A).enrolled,false)
  assert.equal(d.issue(A,'profile',A,preferences),'committed')
  const first=d.profiles(A)
  assert.equal(first.rows.length,12)
  const second=d.profiles(A,first.cursor)
  assert.equal(new Set([...first.rows,...second.rows].map(p=>p.id)).size,24)
  d.update()
  const before=d.save()
  assert(Object.keys(before.days).length>0)
  const x=restore()
  x.d.update()
  assert.deepEqual(x.d.save().days,before.days)
}))
test('profile revisions, scoped grant restore and two independent reopens',()=>world(({d,restore})=>{
  for(const a of [A,B])d.issue(a,'profile',a,preferences)
  d.issue(A,'like',B)
  const previous=d.save().receipts.at(-1).command
  assert.equal(d.act(previous),'duplicate')
  assert.equal(d.act({...previous,op:'pass'}),'invalid')
  d.issue(B,'profile',B,{...preferences,activity:'coffee'})
  d.issue(B,'like',A)
  assert.equal(d.status(A).matches.length,0)
  d.issue(A,'like',B)
  const x=restore()
  assert.equal(x.msg.groups(A).length,1)
  assert.equal(x.d.issue(A,'unmatch',B),'committed')
  x.d.issue(A,'reopen',B)
  assert.equal(x.d.issue(A,'like',B),'denied')
  x.d.issue(B,'reopen',A)
  assert.equal(x.d.issue(A,'like',B),'committed')
}))

test('a pending match reply resumes with the same audience and deadline',()=>world(({d,restore,f,social})=>{
  for(const a of [A,B])d.issue(a,'profile',a,preferences)
  d.issue(A,'like',B);d.issue(B,'like',A)
  const U=f.clock.now().instant
  assert.equal(d.issue(A,'question',B),'committed')
  f.advanceTo(U+1034)
  const x=restore()
  f.advanceTo(U+1768)
  assert.equal(x.msg.save().lines.length,2)
  assert.equal(x.msg.save().lines[1].legs[0].delivered,U+1768)
  assert.deepEqual(social.read(A,B).tuple,[1,1,0,0,0])
}))
test('a participant cannot add a third member, join by discovery or reuse a closed roster',()=>world(({d,msg,f})=>{
  for(const a of [A,B])d.issue(a,'profile',a,preferences)
  d.issue(A,'like',B);d.issue(B,'like',A)
  const g=msg.save().groups[0],to=msg.groups(A)[0].key
  const producer='dating-and-romance'
  const stamp=()=>({instant:f.clock.now().instant,producer,serial:msg.serial(producer)+1,event:'fake',expected:msg.revision()})
  assert.equal(msg.roster({...stamp(),batch:{...g,revision:2,members:[...g.members,{...g.members[0],id:'p0004'}]}}).status,'invalid')
  assert.equal(msg.join({...stamp(),actor:A,to}).status,'invalid')
  assert.equal(msg.leave({...stamp(),actor:A,to}).status,'invalid')
  msg.unmatch(A,to)
  assert.equal(msg.groups(A).length,0)
  assert.notEqual(msg.roster({...stamp(),batch:g}).status,'committed')
}))
test('resident introductions require both prompts and do not send on behalf of the player',()=>world(({d,msg})=>{
  for(const a of [A,B])d.issue(a,'profile',a,{...preferences,prompt:true})
  d.issue(A,'like',B);d.issue(B,'like',A)
  d.update()
  const to=d.status(A).matches[0].channel
  const history=msg.history(A,to)
  assert.equal(history.length,1)
  assert.equal(history[0].from,B)
}))
