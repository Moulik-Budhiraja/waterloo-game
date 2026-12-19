import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import {createResidents} from '../src/things/resident-model/index.ts'
import {accepts,relationships,settle} from '../src/things/relationships/index.ts'
import {cases} from '../tools/things/relationships/cases.mjs'
for(const n of [1,3,4])test('relationships case '+n,()=>cases(n,town,createResidents,relationships))
test('one promise, two openings, recovery and atomic rejection',()=>{
  const r=createResidents(0,town),s=relationships(r),id='p0003'
  const send=(serial,kind,fact)=>s.apply('dialogue',serial,{[id]:r.get(id).revision},[{kind,actor:'player',subject:id,minute:0,receipt:fact,fact,encounter:fact}]).status
  assert.equal(send(1,'opening','a'),'committed')
  assert.equal(send(2,'opening','b'),'committed')
  assert.equal(send(3,'promise','a'),'invalid')
  assert.equal(send(3,'promise','c'),'committed')
  assert(accepts(s.save()))
  for(const saved of [undefined,s.save()]){
    const t=relationships(createResidents(0,town,r.save()),saved)
    assert.deepEqual(t.read(id,'player').tuple,[2,1,0,0,0])
    assert.deepEqual(t.read('player',id).tuple,[2,0,0,0,0])
  }
  const M=Number.MAX_SAFE_INTEGER
  assert.equal(settle({...s.read(id,'player'),liking:M},M).liking,M-893571354637)
})
test('a missing checkpoint replays new receipts over the original legacy score',()=>{
  const id='p0003',r=createResidents(0,town)
  const change={kind:'relationship',id,to:'player',delta:{trust:-1,favours:Number.MAX_SAFE_INTEGER}}
  r.commit('legacy',1,{[id]:0},[change])
  const data=r.save()
  delete data.events[0].social
  delete data.legacyEdges
  const next=createResidents(0,town,data),s=relationships(next)
  assert.equal(next.commit('city',1,{[id]:1},[{...change,delta:{trust:2}}]).status,'committed')
  const restored=relationships(createResidents(0,town,next.save()))
  assert.deepEqual(restored.read(id,'player'),s.read(id,'player'))
  assert.equal(restored.read(id,'player').trust,1)
  assert.equal(restored.obligations(id,'player',Number.MAX_SAFE_INTEGER-1,100).length,1)
  assert.throws(()=>restored.obligations(id,'player',null,101))
})
test('an inventory rejection discards the whole social draft',()=>{
  const r=createResidents(0,town),s=relationships(r),id='p0003'
  const wallet=r.possessions(id).find(i=>i.owner===id)
  let reject=true,published=0,prepared=0
  r.attachPossessions({item:()=>undefined,prepare(){
    prepared++
    if(reject)throw Error('Inventory unavailable')
    return ()=>{published++;assert.equal(s.read(id,'player').trust,1)}
  }})
  const commit=()=>r.commit('mixed',1,{[id]:0},[
    {kind:'relationship',id,to:'player',delta:{trust:1}},
    {kind:'possession',id,item:wallet.id,from:id,holder:'player',revision:wallet.revision}])
  assert.equal(commit().status,'invalid')
  assert.equal(prepared,1)
  assert.equal(s.read(id,'player').trust,0)
  assert.equal(published,0)
  reject=false
  assert.equal(commit().status,'committed')
  assert.equal(published,1)
})
