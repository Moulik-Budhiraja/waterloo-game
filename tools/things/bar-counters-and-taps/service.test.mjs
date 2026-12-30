import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {station,tap,rack,well} from '../../../src/things/bar-counters-and-taps/service.ts'
import {describe} from '../../../src/things/bar-counters-and-taps/index.ts'
import thing from '../../../src/things/bar-counters-and-taps/thing.ts'
import {checkpoints} from '../../../src/things/feature-modules/storage.ts'
import {setup} from '../furniture-asset-contract/trials.mjs'

function reset(change={},stock={},exchange){
  const grant={actor:'R',duty:true,hands:2,level:1,clear:true,supported:true,distance:0,...tap,
    pressure:true,powered:true,electric:false,drain:true,recipe:'pint-4',alcohol:false,approved:false,consent:true,recipient:'guest',...change}
  const s=station({batch:'B',line:1136,glass:'G',fill:0,holder:null,ice:200,cover:0,scooped:0,
    rack:['A','B','C',null,'D','E','F','H'],prepared:false,successor:null,serial:0,...stock},()=>grant,exchange)
  const events=[]
  s.subscribe(e=>events.push([e.name,e.ms]))
  const begin=(task='draw')=>s.request(grant.actor,task,s.save().serial+1)
  return {s,grant,events,begin}
}
for(const actor of ['R','player'])test('4 metered '+actor,()=>{
  const {s,begin,events}=reset({actor})
  assert.equal(begin(),'accepted')
  let prev=0
  for(const [t,fill] of [[50,0],[100,0],[450,0],[600,0],[616,0],[617,1],[5428,284],[10255,567],[10256,568],[10556,568]]){
    s.step(t-prev);prev=t
    if(t===50)assert.equal(begin(),'busy')
    assert.equal(s.view().fill,fill)
    assert.equal(s.view().line,1136-fill)
    assert.equal(s.view().flow,t>=600&&t<10256)
  }
  assert.deepEqual(events.filter(([k])=>['aligned','contact','commit','prepared','finish'].includes(k)),
    [['aligned',300],['contact',450],['commit',600],['prepared',10256],['finish',10556]])
  assert.equal(begin('handoff'),'recipient')
  assert.equal(s.save().glass,'G')
  assert.equal(s.save().fill+320,888)
})
test('4 revalidate contact, rights, and single acknowledged exchange',()=>{
  for(const [change,stock] of [[{duty:false}],[{alcohol:true}],[{level:2}],[{hands:0}],[{clear:false}],[{electric:true,powered:false}],[{},{glass:null}],[{},{line:567}]]){
    const {s,begin,events}=reset(change,stock),before=s.save()
    assert.notEqual(begin(),'accepted');assert.deepEqual(s.save(),before);assert.deepEqual(events,[])
  }
  const miss=reset()
  miss.begin();miss.s.step(449);miss.s.lostGlass();miss.s.step(101)
  assert.deepEqual(miss.events.slice(-2),[['miss',450],['finish',550]])
  assert.equal(miss.s.save().line,1136)
  let count=0
  const {s,begin,grant}=reset({}, {},(g,b,r,to)=>{count++;assert.deepEqual([g,b,r,to],['G','B','B/2','guest']);return 'order-4'})
  begin();s.step(10556);grant.consent=false
  assert.equal(begin('handoff'),'recipient');assert.equal(s.save().glass,'G')
  grant.consent=true;begin('handoff');s.step(600);begin('handoff')
  assert.equal(count,1);assert.equal(s.save().glass,null);assert.equal(s.save().successor,'order-4')
})
test('5 interruption, failed write, retry, resume and equal time priority',()=>{
  const {s,begin}=reset()
  begin();s.step(5429);s.stop()
  assert.deepEqual([s.view().fill+320,s.view().line,s.view().flow],[604,852,false])
  let bytes,fail=true
  const open=checkpoints({read:()=>bytes,write:(_,b)=>{if(fail)throw Error('disk');bytes=b}})
  const store=open(thing,()=>{})
  assert.throws(()=>store.write(s.save()),/disk/)
  fail=false;store.write(s.save());s.release()
  assert.throws(()=>s.step(1),{name:'AbortError'})
  const next=reset({},open(thing,()=>{}).saved)
  assert.equal(next.s.request('R','draw',1),'serial')
  next.begin();next.s.step(5428)
  assert.equal(next.s.view().fill,568);assert.equal(next.s.view().serial,2)
  assert.equal(next.events.filter(([n])=>n==='prepared').length,1)
  for(const revoke of [true,false]){
    const a=reset();a.begin();a.s.step(617,revoke);a.s.stop()
    assert.equal(a.s.save().fill,revoke?0:1)
  }
})
test('3,5 actual high stool uses shared occupancy, level, glass, break and repair',()=>{
  const f=setup(),{api,damage}=f
  f.handle.release()
  const d=describe(JSON.parse(readFileSync('public/assets/things/bar-counters-and-taps/high-seat/manifest.json')))
  const {id,keys}=api.bind(api.define(d.asset,d.data).definition,{...f.placement,key:'Molly/6',provider:'bar-counters-and-taps'},f.hooks)
  const proof={profile:'adult',minute:780,stance:true,clear:true,level:true,reach:true,actor:'R',target:'sit',confirmed:true}
  const req=(actor='R')=>({...f.request(actor),id,expected:api.read(id,'H').revision})
  for(const override of [{clear:false},{level:false}])assert.equal(api.reserve(req(),{...proof,...override}).reason,'blocked')
  const token=api.reserve(req(),proof).token
  assert.ok(token);assert.equal(api.reserve(req('P'),proof).reason,'occupied')
  assert.ok(api.contact(token,proof).ok)
  const hit=f.hit(keys.base,100)
  damage.applyBatch([hit]);damage.applyBatch([hit])
  assert.equal(f.state.exit.length,1);api.release(token,'exit')
  const producer='furniture-asset-contract',target=keys.base
  for(const [method,update] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
    const serial=damage.next(producer)
    assert.equal(damage[method]({target,revision:damage.readPart(target).revision,producer,actor:'R',authorizedBy:id,incident:'fix',serial,job:'replace',receipt:'fix'+serial,...update}).status,'accepted')
  }
  assert.deepEqual(api.read(id,'H').occupants,[])
})
test('6 take, place, interrupted lid, blocked stroke, scoop and power',()=>{
  const a=reset(rack,{glass:null,rack:['A','B','C','G','D','E','F','H']})
  a.begin('take');a.s.step(450);assert.equal(a.s.save().rack.filter(Boolean).length,7);assert.equal(a.s.save().holder,'R')
  a.s.step(150);Object.assign(a.grant,tap);a.begin('place');a.s.step(600);assert.equal(a.s.save().holder,null)
  const b=reset({...well,obstruction:{u:4.0877,v:-.2,y:.921,half:.01}})
  assert.equal(b.begin('open'),'sweep')
  const c=reset(well)
  c.begin('open');c.s.step(650);assert.equal(c.s.save().cover,.5);c.s.stop()
  c.begin('open');c.s.step(650);assert.equal(c.s.save().cover,1)
  for(const spare of [99,100]){
    const d=reset({...well,spare},{cover:1})
    assert.equal(d.begin('scoop'),spare===99?'capacity':'accepted')
    d.s.step(600);assert.equal(d.s.view().watts,72);d.s.circuit(false);d.s.step(250)
    assert.deepEqual([d.s.view().watts,d.s.save().ice,d.s.save().scooped],[0,spare===99?200:100,spare===99?0:100])
  }
})
