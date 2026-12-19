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

import {action,clock,start} from '../src/household.ts'
import {CityState} from '../src/city-state.ts'
import {Response} from '../src/response.ts'
import {cityLink,householdLink,responseLink} from '../src/things/resident-model/live.ts'

test('Lester conversation and successful transitions leave one agreement, cancelled lift leaves custody intact',()=>{
  const t={year:2026,month:9,day:17,dayOfWeek:4,minute:1023}
  const h=start(t,town),s=createResidents(1023,town,undefined,undefined,h),sync=householdLink(s,h)
  clock(h,t);sync('hello');sync('ask')
  assert.ok(action(h,'accept',1));sync();sync('hello');sync('ask')
  assert.equal(s.edge('p0003','player').familiarity,2)
  assert.equal(s.recall('p0003',{kind:'books'}).length,1)
  assert.equal(action(h,'pickup',1),false);sync()
  assert.equal(s.possessions('p0003').find(x=>x.id==='books').holder,'p0003')
  assert.ok(action(h,'pickup',2));sync()
  assert.equal(s.possessions('player')[0].id,'books')
  assert.ok(action(h,'return',3));sync()
  assert.equal(s.recall('p0003')[0].outcome,'returned')
  assert.equal(s.current('p0001').obstacle,'work')
  assert.ok(accepts(s.save()))
})
test('one city receipt, victim precedence, migration, stale compatibility projection and pending references',()=>{
  const s=reset(),city=new CityState()
  city.data.people[1116]={trust:-1,hits:1,met:true}
  cityLink(s,city)
  city.incident('Assault',25,[1116,499,499],1116)
  const id=s.resolve('city',1116),w=s.resolve('city',499)
  assert.deepEqual([city.data.owed,city.data.reports,s.edge(id,'player').trust,city.remember(1116).hits,s.edge(w,'player').trust],[25,1,-3,2,-1])
  assert.equal(s.recall(w).length,1)
  const stale=structuredClone(city.data)
  assert.equal(s.commit('relationships',1,{[id]:s.get(id).revision},[{kind:'relationship',id,to:'player',delta:{trust:2}}]).status,'committed')
  assert.equal(city.remember(1116).trust,-1)
  const restored=createResidents(1023,town,s.save()),c=new CityState()
  c.data=stale;cityLink(restored,c)
  assert.equal(c.remember(1116).trust,-1)
  assert.equal(restored.recall(id).length,1)
  const pending=createResidents(1023,town,s.save()),empty=new CityState()
  cityLink(pending,empty)
  assert.equal(pending.recall(id)[0].pending,true)
  assert.equal(empty.data.owed,0)
  const missing=reset(),copy=new CityState()
  copy.data=stale;cityLink(missing,copy);copy.save()
  assert.equal(missing.recall(id).length,1)
  assert.equal(copy.data.owed,25)
})
test('response keeps original evidence when eligibility expires and correction names another source',()=>{
  const s=reset(),q=new Response({}),c=q.cases[0],[a,b]=q.witnesses
  const off=responseLink(s,q),id=s.forBody(a)
  q.report(c,a,'heard',c.place)
  const first=s.recall(id)[0]
  assert.equal(first.actor,null);assert.ok(q.recall(c,a,'heard'))
  q.now=60;assert.equal(q.recall(c,a,'heard'),undefined)
  q.report(c,b,'correction',c.place)
  assert.equal(s.recall(s.forBody(b))[0].corrects,first.sequence)
  assert.deepEqual(s.recall(id),[first]);assert.equal(s.edge(id,'player').met,false)
  assert.ok(accepts(s.save()));off();assert.equal(s.forBody(a),undefined)
})
