import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import baseline from '../tools/world/findings/spec-resident-model/baseline.json' with {type:'json'}
import {cases} from '../tools/things/resident-model/cases.mjs'
import {createResidents,accepts} from '../src/things/resident-model/index.ts'
import {working} from '../src/household.ts'

const reset=()=>createResidents(1023,town)
for(const n of [1,2,3])test('Lester resident case '+n,()=>{
  const api={service:reset(),working,isolated:createResidents,reset}
  cases({town,api,n,counts:baseline.counts})
  if(n===3){
    cases({town,api,n:'observe'})
    const data=api.service.save()
    assert.ok(accepts(data))
    api.service=createResidents(1023,town,data)
    cases({town,api,n:'restore'})
    for(const corrupt of [d=>d.events[0].sequence++,d=>d.marks.loan++,d=>d.rows.p0003.memories[0].actor='missing',d=>d.rows.p0003.anchors.thirst=[1023,181]]){
      const bad=structuredClone(data);corrupt(bad);assert.equal(accepts(bad),false)
    }
  }
})
test('atomic writes, ordered notifications, stale binding and death',()=>{
  const s=reset(),id='p0003',body={},seen=[]
  const release=s.bind(id,'door',body)
  release();s.bind(id,'home',body);release();assert.equal(s.forBody(body),id)
  const send=changes=>s.commit('owner',1,{[id]:0},changes).status
  const change={kind:'relationship',id,to:'player',delta:{trust:2}}
  assert.equal(send([change,{...change,delta:{interest:-1}}]),'invalid')
  assert.equal(s.edge(id,'player').trust,0)
  s.subscribe(id,()=>{seen.push(send([change]));throw Error()})
  s.subscribe(id,()=>seen.push(s.edge(id,'player').trust))
  assert.equal(send([change,{kind:'death',id}]),'committed')
  assert.deepEqual(seen,['invalid',2]);assert.equal(s.forBody(body),undefined)
  s.advanceTo(1100);assert.equal(s.needs(id).thirst,90)
  assert.throws(()=>s.bind(id,'back',body));s.stop();s.stop();assert.equal(send([change]),'disposed')
})
test('private impressions, overflow and stale multi-person edits survive restart',()=>{
  const s=reset(),a='p0003',b='p0004'
  const heard={kind:'observation',id:a,subject:b,actor:null,source:a,channel:'hearing',place:'Lester/0',event:'noise',outcome:'heard',objects:[]}
  const seen={...heard,id:b,actor:'player',source:b,channel:'sight',outcome:'seen'}
  const send=(serial,expected,changes)=>s.commit('perception',serial,expected,changes,'player').status
  assert.equal(send(1,{[a]:0,[b]:1},[heard,seen]),'stale')
  assert.equal(s.recall(a).length,0)
  assert.equal(send(1,{[a]:0,[b]:0},[heard,seen]),'committed')
  const e={kind:'relationship',id:b,to:a,delta:{trust:Number.MAX_SAFE_INTEGER}}
  assert.equal(send(2,{[b]:1},[e]),'committed')
  assert.equal(send(3,{[b]:2},[e]),'invalid')
  const restored=createResidents(1023,town,s.save())
  assert.equal(restored.recall(a)[0].actor,null)
  assert.equal(restored.recall(b)[0].actor,'player')
  assert.equal(restored.known(a,'player'),undefined)
  assert.equal(restored.edge(a,b).trust,0)
  assert.equal(restored.edge(b,a).trust,Number.MAX_SAFE_INTEGER)
  assert.equal(restored.commit('perception',2,{[b]:2},[e]).status,'duplicate')
})
test('partial relief and household changes survive reload',()=>{
  const s=reset(),id='p0003'
  s.advanceTo(4000)
  assert.equal(s.commit('visit',1,{[id]:0},[
    {kind:'relief',id,need:'hunger',amount:1},
    {kind:'move',id,household:'h0001'}
  ]).status,'committed')
  assert.equal(s.needs(id).hunger,359)
  const restored=createResidents(4000,town,s.save())
  assert.ok(restored.members('h0001').includes(id))
  assert.ok(!restored.members('h0002').includes(id))
  assert.equal(restored.needs(id).hunger,359)
})
