import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import baseline from '../tools/world/findings/spec-resident-model/baseline.json' with {type:'json'}
import {cases} from '../tools/things/resident-model/cases.mjs'
import {createResidents,accepts,seed} from '../src/things/resident-model/index.ts'
import {working} from '../src/household.ts'

const reset=()=>createResidents(1023,town)

test('game seeds use UTF-8 bytes for ASCII IDs, Unicode and lone surrogates',()=>{
  const all=String.fromCharCode(...Array.from({length:128},(_,i)=>i))
  for(const id of ['',all,'guest/warriors/baseball/2/sport/pace','René/🏀','a\ud800z','\udc00']){
    let expected=2166136261
    for(const b of new TextEncoder().encode(id))expected=Math.imul(expected^b,16777619)>>>0
    assert.equal(seed(id),expected)
  }
})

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
test('checkpoint keys stay sorted and detached across generated people and unordered restores',()=>{
  const s=reset(),initial=s.save()
  const base=initial.keys.slice()
  initial.keys.reverse()
  assert.deepEqual(s.save().keys,base)
  for(const residents of [s,createResidents(1023,town,initial)]){
    const id=residents.role('city',17123),home=residents.get(id).household,wallet=JSON.stringify(['wallet',id])
    assert.equal(residents.commit('game',1,{[id]:0},[
      {kind:'relationship',id,to:'player',delta:{trust:1}},
      {kind:'skill',id,key:'sport/basketball',value:52}
    ],'player').status,'committed')
    const expected=[...new Set([...base,id,home,wallet])].sort(),saved=residents.save()
    assert.deepEqual(saved.keys,expected)
    assert.ok(accepts(saved))
    saved.keys.length=0
    assert.deepEqual(residents.save().keys,expected)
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

import {catalogue,identify,patron,sources} from '../src/things/resident-model/sources.ts'
import {actors} from '../src/things/resident-model/bodies.ts'
import {scale,benchmark} from '../tools/things/resident-model/scale.mjs'
import {load} from '../tools/world/wishlist.mjs'
import {readFileSync,readdirSync} from 'node:fs'

test('role keys survive reordering, signed buildings and replacement drivers',()=>{
  const crowd={walks:{paths:[1,2].map(tag=>({tag,path:[[1,2],[tag,5]],companionSeed:tag}))},seats:{cells:new Map()},riders:[]}
  const r=reset()
  catalogue(r,crowd)
  const a=r.resolve('city',1),b=r.resolve('city',2)
  crowd.walks.paths.reverse().forEach((m,i)=>m.tag=i+1)
  catalogue(r,crowd)
  assert.equal(r.resolve('city',2),a);assert.equal(r.resolve('city',1),b)
  assert.notEqual(patron(r,500,7,1,0,'counter'),patron(r,500,-7,1,0,'counter'))
  const driver=r.driver(800001)
  assert.equal(r.commit('city',1,{[driver]:0},[{id:driver,kind:'relationship',to:'player',delta:{trust:-2}}]).status,'committed')
  const next=createResidents(1023,town,r.save()),other=next.driver(800001)
  assert.notEqual(other,driver)
  assert.equal(next.edge(other,'player').trust,0)
  assert.equal(next.edge(driver,'player').trust,-2)
})

test('each authored source releases on departure, reconnects on return and excludes the player',()=>{
  const scene={},r=reset(),crowd={walks:{paths:[]},seats:{cells:new Map()},riders:[]}
  const link=sources(r,crowd,scene,new CityState())
  const roles=[['town','p0005'],['response','unit'],['care','Mina'],['residence','[-7,3]',undefined,'student',-7],
    ['yard',8,undefined,'office',8],['porter','[4,1]'],['eng-ping','E7/partner'],['lawn',2],['dish','server'],
    ...['seller','buyer','stranger'].map(k=>['fleet',k]),['trail','[1,2,3,0]'],['duty','[1,2,0]'],['city',9000000054]]
  const actor={group:{visible:true,parent:scene}},ref=new WeakRef(actor)
  actors.add(ref)
  try{
    for(const source of roles){
      actor.residentSource=source
      const id=identify(r,source)
      link.sync();assert.equal(r.forBody(actor),id)
      actor.group.visible=false;link.sync();assert.equal(r.current(id).present,false)
      actor.group.visible=true;link.sync();assert.equal(r.forBody(actor),id)
    }
    actor.residentSource=['player','car'];link.sync();assert.equal(r.forBody(actor),undefined)
    assert.equal(r.needs('player'),undefined)
    assert.equal(r.get(r.resolve('care','Mina')).household,r.get(r.resolve('care','Jules')).household)
  }finally{link.stop();actors.delete(ref)}
})

test('audit human constructors and all direct provider notifications',()=>{
  const files=readdirSync('src',{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>f.endsWith('.ts')&&/new Person\(/.test(readFileSync('src/'+f,'utf8')))
  // Each isolated actor has a fixture identity, never a town record.
  const desk='things/home-electronics/qa'
  const fixture=readFileSync('src/'+desk+'.ts','utf8')
  assert.equal(fixture.match(/new Person\(/g)?.length,1)
  assert.match(fixture,/new Person\(avatar\.model,2\)\.identify\('electronics-fixture','A'\)/)
  const visitor='things/door-handling/visitors-qa'
  assert.match(readFileSync('src/'+visitor+'.ts','utf8'),/\.identify\('door-fixture',id\)/)
  const riders='things/grt-bus-fleet/assisted',melee='things/melee-punching/fixture'
  const speaker='things/recipe-discovery/fixture',meeting='things/recipe-discovery/meetings'
  for(const [file,identity] of [[riders,".identify('grt-assist-fixture','R')"],[melee,".identify('melee',id)"],
    [speaker,".identify('study-speaker',id)"]]){
    const source=readFileSync('src/'+file+'.ts','utf8')
    assert.equal(source.match(/new Person\(/g)?.length,1)
    assert.ok(source.includes(identity),file)
    assert.doesNotMatch(source,/\.resident\(/)
  }
  const tutor=readFileSync('src/'+meeting+'.ts','utf8')
  assert.equal(tutor.match(/new Person\(/g)?.length,1)
  assert.match(tutor,/new Person\(ctx\.avatar\.model,Number\(r\.get\(q\.id\)!\.appearance\.palette\)\)\.resident\(\['town',q\.id\]\)/)
  assert.deepEqual(files.sort(),['cabins','crowd','eng-ping','fleet-world','home-life','main','neighbours','pet-walk','picnic-view','porter-practice','response-view','shift',visitor,desk,riders,melee,speaker,meeting,'trail','west-lawn-game','yard-life'].map(f=>f+'.ts').sort())
  const r=reset(),id='p0003',providers=load().filter(i=>i.deps.includes('resident-model'))
  assert.ok(providers.length>=56)
  for(const {id:provider} of providers){
    let count=0
    const off=r.subscribe(id,()=>count++)
    assert.equal(r.commit(provider,1,{[id]:r.get(id).revision},[{id,provider,kind:'fact',key:'receipt',version:1,value:true}]).status,'committed')
    assert.equal(r.fact(id,provider,'receipt'),true);assert.equal(count,1);off()
  }
})
test('two cities and term enrolments, capacity, death and lazy elapsed time',()=>{
  assert.equal(scale({isolated:createResidents}),440500)
})
test('warm town lookup budget',()=>benchmark(reset(),town.people.map(p=>p.id)))

test('recycled driver number does not inherit the prior receipt or compatibility row',()=>{
  const r=reset(),city=new CityState(),n=800012
  const original=r.driver(n)
  cityLink(r,city)
  city.incident('Assault',25,[499],n)
  assert.equal(r.recall(original).length,1)
  const restored=createResidents(1023,town,r.save()),next=restored.driver(n),c=new CityState()
  c.data=structuredClone(city.data)
  cityLink(restored,c)
  assert.equal(c.remember(n).hits,0)
  assert.equal(restored.recall(next).length,0)
  assert.equal(restored.recall(original).length,1)
  assert.equal(restored.edge(next,'player').trust,0)
  assert.equal(c.data.owed,25)
})

test('explicit source aliases, removal and reinstatement preserve a changed person',()=>{
  const r=createResidents(1023),id='p0003'
  const data={...town,aliases:[['counter','shop',id]]}
  r.register('provider',1,data)
  assert.equal(r.role('counter','shop'),id)
  assert.equal(r.commit('owner',1,{[id]:0},[{kind:'skill',id,key:'serve',value:2}]).status,'committed')
  const body={}
  r.bind(id,'counter',body)
  r.register('provider',2,{people:[],households:[],edges:[],fleet:[],remove:[id]})
  assert.equal(r.forBody(body),undefined)
  assert.throws(()=>r.bind(id,'counter',body))
  assert.equal(r.current(id).absent,true)
  r.register('provider',3,data)
  assert.equal(r.current(id).absent,false)
  assert.equal(r.get(id).revision,1)
  assert.ok(accepts(r.save()))
})

test('group, object and place filters and durable relationship adoption',()=>{
  const r=reset(),id='p0003',calls=[]
  for(const filter of [{group:'h0002'},{object:r.get(id).wallet},{place:565144326},{place:1}])r.subscribe(filter,()=>calls.push(filter))
  const change={kind:'relationship',id,to:'player',delta:{trust:1}}
  assert.equal(r.commit('local',1,{[id]:0},[change]).status,'committed')
  assert.equal(calls.length,3)
  const batch=r.adoption('relationships')
  assert.deepEqual(batch.records,[{id,sequence:1}])
  const edge=r.edge(id,'player'),owner={edge:()=>({...edge,trust:4})}
  assert.throws(()=>r.attach('relationships',batch.through,'pending',owner))
  assert.equal(r.edge(id,'player').trust,1)
  const off=r.attach('relationships',batch.through,'durable',owner)
  assert.equal(r.edge(id,'player').trust,4)
  assert.equal(r.commit('local',2,{[id]:1},[change]).status,'invalid')
  assert.ok(accepts(r.save()))
  assert.equal(createResidents(1023,town,r.save()).adoption('relationships').records.length,0)
  off()
})

test('appointment wins over ambient body and cleanup releases callbacks and bindings',()=>{
  const scene={},r=reset(),city=new CityState(),crowd={walks:{paths:[]},seats:{cells:new Map()},riders:[],encounters:{active:new Map()}}
  const ambient={group:{visible:true,parent:scene},residentSource:['city',9000000054]}
  const booked={group:{visible:true,parent:scene},residentSource:['town','p0054']}
  const refs=[ambient,booked].map(a=>new WeakRef(a))
  refs.forEach(a=>actors.add(a))
  const link=sources(r,crowd,scene,city)
  try{
    link.sync()
    assert.equal(r.forBody(booked),'p0054')
    assert.equal(ambient.group.visible,false)
    assert.equal(r.forBody(ambient),undefined)
    booked.group.parent=null
    ambient.group.visible=true
    link.sync()
    assert.equal(r.forBody(ambient),'p0054')
    assert.equal(r.forBody(booked),undefined)
    cityLink(r,city)
    city.residents.line(9000000054,'bag-dropped');city.save()
    assert.equal(crowd.encounters.missingBag(9000000054),true)
    city.residents.line(9000000054,'bag-returned');city.save()
    assert.equal(crowd.encounters.missingBag(9000000054),false)
  }finally{link.stop();refs.forEach(a=>actors.delete(a))}
  assert.equal(crowd.encounters.missingBag,undefined)
  assert.equal(crowd.residentPatron,undefined)
  assert.equal(r.forBody(ambient),undefined)
})
test('after a reload somebody with a record does not keep the rest of their family from being read',()=>{
  const near=new Set(town.households.slice(0,6).map(h=>h.id)),far=town.households.find(h=>!near.has(h.id)&&h.members.length>1)
  const only=ids=>{const people=town.people.filter(p=>ids.has(p.household)),own=new Set(people.map(p=>p.id))
    return structuredClone({people,households:town.households.filter(h=>ids.has(h.id)),fleet:town.fleet.filter(v=>ids.has(v.household)),edges:town.edges.filter(([a,,b])=>own.has(a)&&own.has(b))})}
  const page=()=>only(new Set([far.id])),[one,two]=far.members,s=createResidents(1023,only(near))
  assert.equal(s.identityPage(page()),true)
  assert.equal(s.commit('t',1,{[one]:0},[{kind:'skill',id:one,key:'sport/basketball',value:40}]).status,'committed')
  const again=createResidents(1023,only(near),s.save())
  assert.ok(again.get(one));assert.equal(again.get(two),undefined)
  assert.equal(again.identityPage(page()),true);assert.equal(again.identityPage(page()),false)
  assert.ok(again.get(two));assert.equal(again.get(one).values[JSON.stringify(['skill','sport/basketball'])],40)
  assert.deepEqual(again.household(far.id).members,[...far.members].sort());assert.ok(accepts(again.save()))
  // A stranger with the same ID is still refused.
  const other=page();other.households[0].id='elsewhere';for(const p of other.people)p.household='elsewhere';for(const v of other.fleet)v.household='elsewhere'
  assert.throws(()=>again.register('family/elsewhere',1,other),/Duplicate/)
})

test('immutable resident views follow both accepted edits and replacement population pages',()=>{
  const r=createResidents(10),id='reader'
  const batch=name=>({people:[{...town.people[2],id,name,household:'lodge'}],
    households:[{id:'lodge',members:[id],vehicles:[],incomeBand:1}],fleet:[],edges:[]})
  r.register('page',1,batch('Alice'))
  const old=r.get(id),seen=[]
  r.subscribe(id,()=>seen.push(r.get(id)))
  const value={days:[1,2]},key=JSON.stringify(['fact','calendar','days'])
  const fact={kind:'fact',provider:'calendar',id,key:'days',version:1,value}
  assert.equal(r.commit('calendar',1,{[id]:0},[fact]).status,'committed')
  value.days.push(3)
  const saved=r.get(id)
  assert.equal(saved.revision,1)
  assert.equal(saved,seen[0])
  assert.equal(saved,r.get(id))
  assert.throws(()=>saved.values[key].value.days.push(4),TypeError)
  assert.deepEqual(saved.values[key].value.days,[1,2])
  assert.equal(old.revision,0)
  assert.equal(r.commit('calendar',2,{[id]:0},[fact]).status,'stale')
  assert.equal(r.commit('calendar',2,{[id]:1},[{...fact,version:0}]).status,'invalid')
  assert.equal(r.get(id),saved)
  r.register('page',2,batch('Bea'))
  const changed=r.get(id)
  assert.equal(changed.name,'Bea')
  assert.equal(saved.name,'Alice')
  assert.deepEqual(changed.values,saved.values)
  assert.equal(r.commit('calendar',2,{[id]:1},[fact]).status,'committed')
  assert.equal(seen[1].revision,2)
  assert.deepEqual(seen[1].values[key].value.days,[1,2,3])
  assert.deepEqual(saved.values[key].value.days,[1,2])
  r.stop()
})

test('live conditions can change or disappear without a revision or clock tick',()=>{
  const r=createResidents(10),id=r.role('work',1)
  const local={kind:'condition',id,key:'past',end:16}
  assert.equal(r.commit('damage-model',1,{[id]:0},[local]).status,'committed')
  const own=r.get(id),rows=[{key:'now',start:10,end:null}]
  let projected,calls=0
  const release=r.attach('damage-model',1,'durable',{conditions(){calls++;return projected}})
  assert.deepEqual(r.get(id),own)
  projected=rows
  const before=r.get(id)
  rows[0].end=11
  assert.equal(before.conditions[0].end,null)
  assert.equal(r.get(id).conditions[0].end,11)
  projected=[]
  assert.deepEqual(r.get(id).conditions,[])
  projected=undefined
  assert.deepEqual(r.get(id),own)
  projected=rows
  release()
  assert.deepEqual(r.get(id),own)
  assert.equal(calls,5)
  r.stop()
})

test('current duty, activity and presence stay live between edits',()=>{
  const r=createResidents(10),id=r.role('work',1)
  const shift={provider:'calendar',key:'day',start:11,end:14,primary:true,duty:'cook',place:'kitchen'}
  const activity={decision:'wait',reason:'bus',place:'stop',goal:'work',obstacle:'',start:10,end:12}
  const changes=[{kind:'assignment',id,value:shift},{kind:'activity',id,value:activity}]
  assert.equal(r.commit('calendar',1,{[id]:0},changes).status,'committed')
  const p=r.get(id),initial=r.current(id)
  assert.equal(initial.duty,p.duty)
  assert.ok(Object.isFrozen(initial.activity))
  assert.equal(initial.destination,'stop')
  const release=r.bind(id,'driver',{})
  r.advanceTo(11)
  assert.equal(r.current(id).duty,'cook')
  assert.equal(r.current(id).role,'driver')
  release()
  r.advanceTo(12)
  const changed=r.current(id)
  assert.equal(changed.present,false)
  assert.equal(changed.destination,'kitchen')
  assert.equal(changed.activity,undefined)
  assert.ok(Object.isFrozen(changed))
  r.advanceTo(14)
  assert.equal(r.current(id).duty,p.duty)
  assert.equal(r.commit('calendar',2,{[id]:1},[{kind:'death',id}]).status,'committed')
  assert.equal(r.get(id).death,14)
  assert.equal(p.death,undefined)
  assert.deepEqual(createResidents(14,undefined,r.save()).get(id),r.get(id))
  r.stop()
})

test('mutable internals in optional profile fields still get independent copies',()=>{
  const id='visitor',r=createResidents(10)
  const person={...town.people[2],id,household:'lodge',extra:{notes:new Map([['visit',1]])}}
  r.register('page',1,{people:[person],households:[{id:'lodge',members:[id],vehicles:[],incomeBand:1}],fleet:[],edges:[]})
  assert.equal(r.commit('walk',1,{[id]:0},[{kind:'skill',id,key:'pace',value:3}]).status,'committed')
  r.get(id).extra.notes.set('visit',2)
  assert.equal(r.get(id).extra.notes.get('visit'),1)
  r.stop()
})

test('in-memory saves can share a fact with a table that another resident changes',()=>{
  const first=createResidents(10),id=first.role('work',1)
  const fact={kind:'fact',provider:'calendar',id,key:'visits',version:1,value:{}}
  assert.equal(first.commit('calendar',1,{[id]:0},[fact]).status,'committed')
  const saved=first.save(),key=JSON.stringify(['fact','calendar','visits'])
  saved.rows[id].values[key].value=saved.marks
  const r=createResidents(10,undefined,saved),other=r.role('work',2)
  const before=r.get(id)
  assert.equal(r.commit('calendar',2,{[other]:0},[{...fact,id:other}]).status,'committed')
  assert.equal(before.values[key].value.calendar,1)
  assert.equal(r.get(id).values[key].value.calendar,2)
  r.stop()
  first.stop()
})
