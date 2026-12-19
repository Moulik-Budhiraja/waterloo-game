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

import {outcomes} from '../tools/things/relationships/outcomes.mjs'
import {CityState} from '../src/city-state.ts'
import {cityLink} from '../src/things/resident-model/live.ts'
for(const n of [5,6,7,8])test('relationships case '+n,()=>outcomes(n,town,createResidents,relationships,r=>{
  const city=new CityState({getItem:()=>null,setItem:()=>{}})
  cityLink(r,city)
  return city
}))

import {householdLink} from '../src/things/resident-model/live.ts'
import {action,clock,path,start,recover} from '../src/household.ts'
test('only a completed player delivery earns help, retry distinguishes expiry from withdrawal',()=>{
  const time={year:2026,month:8,day:17,dayOfWeek:4,minute:1023}
  for(const branch of ['expire','withdraw','decline','return','deliver']){
    const h=start(time,town),r=createResidents(0,town),s=relationships(r),publish=householdLink(r,h)
    clock(h,time);publish()
    const act=key=>{assert(action(h,key,h.revision));publish();publish()}
    if(branch!=='decline')act('accept')
    if(branch==='expire'){clock(h,{...time,minute:1027});publish()}
    else if(branch==='withdraw'||branch==='decline')act('decline')
    else{
      act('pickup')
      if(branch==='return')act('return')
      else{h.next=path.length;act('drop')}
    }
    if(branch!=='deliver'){
      clock(h,{...time,minute:1041})
      for(let i=0;i<30&&h.phase!=='delivered';i++){recover(h,100,true,()=>false);publish()}
      assert.equal(h.receipt.helper,'p0001')
    }
    const expected=branch==='deliver'?[0,4,2,0,1]:branch==='expire'?[0,-2,-2,0,0]:[0,0,0,0,0]
    assert.deepEqual(s.read('p0003','player').tuple,expected)
    assert.deepEqual(relationships(createResidents(0,town,r.save()),s.save()).read('p0003','player').tuple,expected)
  }
})

test('an attribution correction preserves later absolute trust and elapsed time across restart',()=>{
  const B='p0003',A='player',r=createResidents(0,town),s=relationships(r)
  const fact=(kind,i,minute=0)=>({actor:A,subject:B,observer:B,receipt:'r'+i,fact:'f'+i,kind,minute})
  const hit={...fact('dog',1),dog:'dog',ownerAtContact:B,damage:'bite',identified:true,evidence:'sight'}
  assert.equal(s.apply('owner',1,{[B]:0},[hit,{...fact('victim',2),receipt:'r1'}]).status,'committed')
  assert.deepEqual(s.read(B,A).tuple,[0,-6,-3,0,0])
  assert.equal(s.apply('owner',2,{[B]:1},[fact('apology',3),fact('visit',4)]).status,'committed')
  const next=createResidents(0,town,r.save()),t=relationships(next,s.save())
  const changes=[]
  const release=t.subscribe({id:A},event=>changes.push(event))
  next.advanceTo(10080);next.advanceTo(10080)
  assert.equal(changes.length,1)
  release();release()
  assert.equal(t.apply('owner',3,{[B]:2},[{...fact('retract',5,10080),evidence:'sight'}]).status,'committed')
  assert.deepEqual(t.read(B,A).tuple,[0,2,0,0,0])
  assert.equal(changes.length,1)
})

test('city scores cool through direct reads and missing city receipts stay pending',()=>{
  const r=createResidents(0,town),s=relationships(r),city=new CityState()
  cityLink(r,city)
  city.incident('Assault',25,[499,499,1116],1116)
  const id=r.resolve('city',1116)
  assert.equal(city.data.owed,25)
  r.advanceTo(10080)
  assert.equal(city.data.people[1116].trust,-1)
  const next=createResidents(0,town,r.save()),second=new CityState()
  cityLink(next,second)
  const service=relationships(next,s.save())
  assert.equal(next.recall(id)[0].pending,true)
  assert.deepEqual(service.read(id,'player').tuple,[0,0,0,0,0])
  assert.equal(second.remember(1116).trust,0)
})

import {consumers} from '../tools/things/relationships/consumers.mjs'
import baseline from '../tools/world/findings/spec-relationships/baseline.json' with {type:'json'}
test('all consumer contracts agree for players and offscreen residents',()=>{
  consumers(createResidents,relationships,baseline.consumers,town)
})
test('death ends an agreement without changing the last living stage or owed favours',()=>{
  const r=createResidents(0,town),s=relationships(r),a='p0001',b='p0002'
  assert.equal(r.commit('legacy',1,{[a]:0},[{kind:'relationship',id:a,to:b,delta:{favours:2,liking:4}}]).status,'committed')
  r.advanceTo(10080)
  assert.equal(r.commit('life-events-and-ageing',1,{[b]:0},[{kind:'death',id:b}]).status,'committed')
  r.advanceTo(30240)
  for(const t of [s,relationships(createResidents(0,town,r.save()),s.save())]){
    for(const [x,y] of [[a,b],[b,a]]){
      const e=t.read(x,y)
      assert.equal(e.stage,'partner')
      assert.equal(e.partner,false)
      assert.equal(e.frozenAt,10080)
    }
    assert.equal(t.read(a,b).liking,3)
    assert.equal(t.obligations(a,b,null,10).length,2)
    assert.equal(t.apply('visit',1,{[a]:1,[b]:1},[{kind:'visit',actor:a,subject:b,minute:30240,receipt:'1',fact:'1'}]).status,'invalid')
  }
})

test('withdrawn sources hide history until the same resident returns',()=>{
  const r=createResidents(0),s=relationships(r),id='p0003'
  r.register('provider',1,town)
  const visit={kind:'visit',actor:'player',subject:id,minute:0,receipt:'visit',fact:'visit'}
  assert.equal(s.apply('outing',1,{[id]:0},[visit]).status,'committed')
  r.register('provider',2,{people:[],households:[],edges:[],fleet:[],remove:[id]})
  assert.equal(s.read(id,'player'),undefined)
  assert.deepEqual(s.contacts('player'),[])
  assert.equal(s.apply('outing',2,{[id]:1},[{...visit,fact:'new',receipt:'new'}]).status,'invalid')
  r.register('provider',3,town)
  assert.deepEqual(s.read(id,'player').tuple,[1,2,1,0,0])
})

test('only watched directions cool and a released subscription stays silent',()=>{
  const r=createResidents(0,town),s=relationships(r),events=[]
  const off=s.subscribe({from:'p0003',to:'p0004'},event=>events.push(event))
  r.advanceTo(10079)
  assert.equal(events.length,0)
  r.advanceTo(10080)
  assert.deepEqual(events[0].changes,[{from:'p0003',to:'p0004',old:'acquaintance',new:'stranger'}])
  off();off()
  r.advanceTo(20160)
  assert.equal(events.length,1)
  assert.equal(s.save().rows.length,0)
})
