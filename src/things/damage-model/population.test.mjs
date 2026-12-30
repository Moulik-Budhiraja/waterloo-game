import assert from 'node:assert/strict'
import test from 'node:test'
import {animal,impactDose} from './body.ts'
import {accepts,DamageModel} from './model.ts'
import {contact,impacts,region} from './impacts.ts'
import {dogKey,population} from './population.ts'
import {createResidents} from '../resident-model/index.ts'
import {Encounters} from '../../encounters.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'

const dog=animal('dog:fern',20),person={key:'resident:1',kind:'resident',owner:'resident',maximum:100}
function fixture(reg=dog){
  const m=new DamageModel()
  const unload=m.registerBody(reg)
  const hit=(dose,cause='explicit',zone='torso')=>m.contact(reg.key,'source',cause,{dose,zone})
  const body=()=>m.readBody(reg.key)
  const skip=n=>m.calendar(n*60000)
  return {m,body,hit,skip,unload}
}
function aid(m,key,cause='firstAid'){
  const serial=m.next('legacy'),receipt='completed/'+serial
  return {serial,producer:'legacy',actor:'medic',cause,receipt,incident:receipt,target:key,revision:m.readBody(key).revision}
}
test('animal capacity is based on adult mass; handler swaps preserve the same companion',()=>{
  for(const [kg,maximum] of [[0,40],[9.999,40],[10,60],[49.999,60],[50,100],[4000,100]]){
    const def=animal('test',kg)
    assert.equal(def.maximum,maximum)
    const {hit,body}=fixture(def)
    hit(maximum*3/4-1);assert(!body().low)
    hit(1);assert(body().low)
    hit(maximum/4);assert(!body().low)
  }
  for(const kg of [NaN,Infinity,-1])assert.throws(()=>animal('test',kg))
  assert.equal(dogKey({tag:42,companionSeed:5}),dogKey({tag:96,companionSeed:5}))
  assert.notEqual(dogKey({tag:42,companionSeed:5}),dogKey({tag:42,companionSeed:6}))
})
test('offscreen dog preserves the hour remainder, treatment and full health with a wound',()=>{
  const {m,unload,hit,body,skip}=fixture()
  hit(20,'bite','leftArm');unload();skip(59)
  assert.equal(body().hp,40)
  const restored=new DamageModel(m.save())
  restored.calendar(60000)
  restored.registerBody(dog)
  const b=restored.readBody(dog.key)
  assert.equal(b.hp,41);assert.equal(b.wounds[0].work,2820);assert.equal(b.wounds[0].kind,'cut')
  assert.throws(()=>restored.registerBody(dog))
  const care=aid(restored,dog.key)
  assert.equal(restored.recover(care).status,'accepted')
  restored.calendar(1409*60000)
  const healed=restored.readBody(dog.key)
  assert.equal(healed.hp,60);assert(healed.injured);assert(!healed.healthy);assert.equal(healed.wounds[0].work,2)
  restored.calendar(60000)
  assert(restored.readBody(dog.key).healthy)
  assert.equal(restored.recover(care).status,'accepted')
  assert(accepts(restored.save()))
})
test('cancelled care, stale completion, rescue and exact expiry across a reload',()=>{
  for(const at of [9,10,30000]){
    const {m,hit,body,skip,unload}=fixture()
    hit(60,'fire')
    assert.equal(body().state,'critical');assert.equal(body().due,10)
    skip(8)
    const cancelled=aid(m,dog.key)
    assert.equal(m.preview([cancelled]).status,'accepted')
    assert.equal(body().hp,0)
    hit(119);assert.equal(body().due,10)
    unload()
    const restored=new DamageModel(m.save())
    restored.calendar((at-8)*60000)
    assert.equal(restored.recover(cancelled).status,'rejected')
    const result=restored.recover(aid(restored,dog.key,'veterinary'))
    assert.equal(result.status,at<10?'accepted':'rejected')
    const b=restored.readBody(dog.key)
    assert.equal(b.hp,at<10?40:0);assert.equal(b.state,at<10?'standing':'dead')
    if(at>=10){
      restored.calendar(86400000);restored.advance(300);restored.contact(dog.key,'new','kick')
      assert.deepEqual(restored.readBody(dog.key),b)
      assert.equal(b.wounds[0].work,10070)
    }
  }
})
test('five hits, medical hold and a second positive dose, without timer extension',()=>{
  for(const extra of [0,1,119,120,200]){
    const {m,hit,body}=fixture(person)
    for(let i=0;i<5;i++){if(i)m.advance(.5);hit(20,'fist')}
    assert.equal(body().state,'unconscious');assert.equal(body().due,23000)
    m.advance(20.999);assert.equal(body().hp,0)
    hit(extra)
    m.advance(.001)
    assert.equal(body().state,extra>=120?'dead':extra?'critical':'standing')
    assert.equal(body().hp,extra?0:25)
  }
  const {m,hit,body}=fixture(person)
  hit(30,'kick','rightLeg');m.holdPhysical(person.key);m.advance(4)
  assert.equal(body().state,'down')
  m.returned(person.key);assert.equal(body().state,'standing')
  hit(30,'kick','leftLeg');m.holdPhysical(person.key);m.advance(1)
  m.releasePhysical(person.key);m.advance(1.399)
  assert.equal(body().state,'down')
  m.advance(.001);assert.equal(body().state,'standing')
  hit(100,'fire');m.holdPhysical(person.key)
  m.recover(aid(m,person.key))
  assert.equal(body().state,'down');assert.equal(body().hp,10)
  m.returned(person.key);assert.equal(body().state,'standing')
})
test('fracture survives a week, no double healing on zero time, professional care finishes it',()=>{
  const {m,hit,body,skip,unload}=fixture(person)
  hit(30,'kick','rightLeg');unload();skip(10080)
  const b=body()
  assert.equal(b.hp,100);assert.equal(b.wounds[0].work,10080)
  skip(0);assert.deepEqual(body(),b)
  assert.equal(m.recover(aid(m,person.key,'professional')).status,'accepted')
  skip(2519);assert.equal(body().wounds[0].work,4)
  skip(1);assert(body().healthy)
})
test('severity thresholds, saturation, primary bone selection and reaction sign',()=>{
  for(const [mass,v,expected] of [[75,6,6],[1500,6,30],[4000,6,48],[9000,41,200],[0,40,0],[1500,0,0]])
    assert.equal(impactDose(mass,v),expected)
  for(const v of [-1,NaN,Infinity]){
    assert.throws(()=>impactDose(v,1));assert.throws(()=>impactDose(1,v))
  }
  for(const d of [0,1,9,10,29,30,59,60,99,100,119,120,200]){
    const {hit,body}=fixture()
    hit(d,'explicit','leftArm')
    assert.equal(body().hp,Math.max(0,60-d))
    assert.equal(body().wounds[0]?.grade,!d?undefined:d<10?'light':d<30?'moderate':'severe')
    assert.equal(body().wounds[0]?.kind,!d?undefined:d<30?'bruise':'fracture')
  }
  for(const [part,zone] of [['HandR','rightArm'],['ForeL','leftArm'],['ThighR','rightLeg'],['ShinL','leftLeg'],['leftHind','leftLeg'],['Spine','torso']])
    assert.equal(region(part),zone)
  const event={episode:'episode-1',step:8,time:.062,substep:.004,point:[1,2,3],normal:[-1,0,0],closing:4,
    contacts:[['Spine',5,6],['HandL',8,5],['ForeR',8,4]].map(([bone,impulse,closing])=>({parts:[bone,'metal'],impulse,closing}))}
  const {m,body}=fixture(person)
  const q=contact(event,0,1500,75,true)
  const report=m.contact(person.key,'vehicle','impact',q)
  assert.equal(report.dose,30);assert.equal(report.reaction.dose,6)
  assert.deepEqual(report.reaction.normal,[-1,0,0])
  assert.equal(body().last.zone,'rightArm')
  assert.equal(body().last.time,62);assert.equal(body().hp,70)
  assert(accepts(m.save()))
})
test('one real contact updates two registered bodies atomically; stale handles cannot target the next body',()=>{
  const solver=new PhysicsService(),m=new DamageModel()
  const bridge=impacts({city:{},people:{encounters:new Encounters(m)}},solver,m)
  solver.on('impact',bridge.impact);solver.on('contactEnd',bridge.end);solver.on('removed',bridge.end)
  m.bindOwner('physics-and-ragdoll')
  const register=(reg,x,v,mass)=>{
    m.registerBody(reg)
    const result=solver.registerBody({owner:'participants',id:reg.key,position:[x,0,0],mass,velocity:[v,0,0],gravity:false,
      parts:[{id:'torso',shape:{kind:'sphere',radius:.2}}]})
    assert(result.ok)
    m.bindPhysics(result.handle,reg.key)
    return result
  }
  const a=register(person,-.5,6,75),b=register(dog,.5,0,20)
  const observations=[]
  m.subscribe(events=>observations.push([m.readBody(person.key).hp,m.readBody(dog.key).hp,
    events.filter(e=>e.kind==='resolved').length]))
  solver.advance(1)
  assert.deepEqual(observations,[[97,54,2]])
  assert(accepts(m.save()))
  a.remove();b.remove()
  assert.equal(m.boundKey(a.handle),undefined)
  solver.dispose()
})
function linked(registry,saved){
  const model=new DamageModel(saved),cleanup=[],e=new Encounters(model)
  const sync=population({people:{selected:[],encounters:e},city:{state:{data:{}}},player:{elapsed:0},
    get:id=>id==='resident-model'?registry:{snapshot:()=>({})},onCleanup:fn=>cleanup.push(fn),checkpoint(){}},model)
  model.storage='durable'
  return {model,sync,e,stop:()=>cleanup.reverse().forEach(fn=>fn())}
}
test('a fatal car contact finishes its incident after death closes the resident to further hits',()=>{
  const registry=createResidents(900),id=registry.role('walk','east')
  registry.alias(321,id)
  const {e,model,stop}=linked(registry)
  const r={id:321,x:0,y:0,z:-6,a:Math.PI},key=e.register(r.id)
  const impact={impact:{mass:1500,speed:25,down:true},point:[0,.7,-6],normal:[0,0,-1]}
  const result=model.contact(key,'cars:driver','impact',impact)
  assert.equal(result.state,'dead')
  assert(e.unavailable(r.id))
  const report=(actor='cars:driver',receipt=result)=>e.vehicleHit(r,0,0,-25,1500,impact,actor,receipt)
  assert.equal(report('cars:other'),undefined)
  assert.equal(report('cars:driver',{...result,event:'earlier'}),undefined)
  const f=report()
  assert(f.fatal&&f.mode==='down'&&f.until===Infinity)
  assert.equal(report(),undefined)
  assert.equal(e.vehicleHit(r,1,0,-25),undefined)
  assert.equal(model.readBody(key).revision,1)
  stop()
})
test('registry waits for durable adoption, retains prior intervals, and ignores a replacement traffic slot',()=>{
  const r=createResidents(900),driver=r.driver(800001)
  assert.equal(r.commit('clinic',1,{[driver]:0},[{kind:'condition',id:driver,key:'cast',end:1100}]).status,'committed')
  const {model,sync,e,stop}=linked(r)
  model.storage='pending';sync()
  assert.equal(r.adoption('damage-model').records.length,1)
  model.storage='durable';sync()
  assert.equal(r.adoption('damage-model').records.length,0)
  const key=e.register(800001)
  assert.equal(key,'resident:'+driver)
  model.contact(key,'bus','kick',{zone:'leftLeg'})
  assert.deepEqual(r.get(driver).conditions.map(c=>c.key),['cast','fracture/leftLeg','down'])
  assert.equal(r.fact(driver,'damage-model','current').hp,model.readBody(key).hp)
  const saved=model.save()
  assert(accepts(saved))
  const bad=structuredClone(saved)
  bad.history[0].conditions[0].end=1
  assert(!accepts(bad))
  stop()
  const restored=linked(r,saved)
  restored.sync()
  assert.equal(r.get(driver).conditions[0].key,'cast')
  restored.model.contact(key,'bus','explicit',{dose:120})
  restored.sync();restored.sync()
  assert.equal(r.get(driver).death,900)
  assert.equal(r.serial('damage-model'),1)
  assert.throws(()=>r.bind(driver,'car',{}))
  assert(restored.e.unavailable(800001))
  const replacement=r.driver(800001)
  assert.notEqual(replacement,driver)
  assert(!restored.e.unavailable(800001))
  assert.equal(restored.model.stateOf(restored.e.register(800001)),'standing')
  restored.stop()
})
test('M1 numeric wound migrates once to the authored resident, with no incident replay',()=>{
  const r=createResidents(900),id=r.role('walk','east')
  r.alias(1,id)
  const {m,hit}=fixture(person)
  hit(20,'fist')
  const {e,model,sync,stop}=linked(r,m.save())
  sync()
  assert.equal(model.readBody(person.key),undefined)
  assert.equal(model.readBody(e.register(1)).hp,80)
  assert.equal(r.serial('damage-model'),0)
  assert.equal(r.get(id).conditions.length,1)
  stop()
})
test('each simultaneous attacker sees the original revision; stale care and a separating contact change nothing',()=>{
  const {m,body}=fixture(person)
  const hit=(producer,speed)=>({producer,serial:1,actor:producer,target:person.key,incident:producer,event:producer,
    time:0,point:[0,0,0],normal:[1,0,0],zone:'torso',cause:'impact',revision:0,impact:{mass:1500,speed,down:false}})
  for(const producer of ['alpha','beta','stationary'])m.bindOwner(producer)
  const results=m.applyBatch([hit('stationary',0),hit('beta',2),hit('alpha',4)])
  assert.deepEqual(results.results.map(r=>[r.actor,r.dose]),[['alpha',20],['beta',10]])
  assert.equal(body().hp,70);assert.equal(body().revision,1)
  assert.equal(m.recover({...aid(m,person.key),revision:0}).status,'rejected')
  assert(accepts(m.save()))
})
test('a posed dog receives one real vehicle contact, keeps its own mass, unmounts and heals offscreen',async()=>{
  const {animalContacts}=await import('./animals.ts')
  const solver=new PhysicsService(),{m,body,skip}=fixture()
  m.bindOwner('physics-and-ragdoll')
  const bridge=impacts({city:{},people:{encounters:new Encounters(m)}},solver,m)
  solver.on('impact',bridge.impact);solver.on('contactEnd',bridge.end);solver.on('removed',bridge.end)
  const dogs=animalContacts(m),reports=[]
  m.subscribe(list=>reports.push(...list.filter(e=>e.kind==='resolved')))
  dogs.pose(dog.key,20,0,0,0)
  dogs.sync(solver,1/60)
  const car=solver.registerBody({owner:'cars',id:'lease',group:'car',position:[-1,.4,0],gravity:false,mass:1500,
    parts:[{id:'chassis',shape:{kind:'sphere',radius:.2}}],velocity:[6,0,0]})
  assert(car.ok)
  solver.advance(.2)
  assert.equal(reports.length,1);assert.equal(reports[0].reaction.dose,3)
  assert.equal(body().hp,30);assert.equal(body().state,'down')
  dogs.sync(solver,1/60)
  assert.equal(solver.states().length,1)
  m.advance(2.4);skip(60)
  assert.equal(body().state,'standing');assert.equal(body().hp,31)
  car.remove();dogs.clear();solver.dispose()
})
test('a later city write cannot replay an earlier fatal receipt into a closed resident on reboot',async()=>{
  const {cityLink}=await import('../resident-model/live.ts')
  const {CityState}=await import('../../city-state.ts')
  const registry=createResidents(1023),city=new CityState()
  const id=registry.role('seat','east')
  registry.alias(100064,id)
  cityLink(registry,city)
  city.incident('Fatal collision',160,[100063],100064)
  const {e,sync,model}=linked(registry)
  model.contact(e.register(100064),'vehicle','impact',{impact:{mass:1500,speed:25,down:true}})
  sync()
  assert.equal(registry.get(id).death,1023)
  city.residents.line(100064,'bag-dropped')
  city.remember(100063).met=true;city.save()
  const copy=new CityState()
  copy.data=structuredClone(city.data)
  const restored=createResidents(1023,undefined,registry.save())
  restored.alias(100064,id)
  cityLink(restored,copy)
  assert.equal(restored.get(id).death,1023)
  assert.equal(restored.recall(id,{case:copy.data.incidents[0].id}).length,1)
  assert.equal(copy.data.reports,1)
})
test('blocked ground preserves the assigned satchel, then exactly one drop can settle',async()=>{
  const {satchels}=await import('../inventory-and-ownership/live.ts')
  const {createInventory}=await import('../inventory-and-ownership/index.ts')
  const inv=createInventory(),e=new Encounters(),r={id:100064,x:46.57,y:5.54235,z:42.16,a:2.2}
  const owner='quad',adapter=satchels(inv,e,()=>10,()=>owner,()=>({city:'waterloo',room:'exterior',level:0}),()=>true)
  adapter.issue(r.id)
  const phys={wet:()=>false,plan:{floor:()=>r.y},blocked:()=>true}
  const held=inv.byProvider('satchels')
  assert.equal(held.length,1)
  assert.equal(held[0].holder,owner)
  assert.equal(e.drop(r.id,r,r.a,phys),false)
  assert.equal(e.bags.size,0)
  assert.deepEqual(inv.byProvider('satchels'),held)
  phys.blocked=()=>false
  assert(e.drop(r.id,r,r.a,phys))
  assert(!e.drop(r.id,r,r.a,phys))
  assert.equal(e.bags.size,1)
  const placed=inv.byProvider('satchels')
  assert.equal(placed.length,1)
  assert.equal(placed[0].id,held[0].id)
  assert.equal(placed[0].place.anchor,JSON.stringify(['satchel',r.id]))
  adapter.stop()
})
test('park dogs use separate stable identities and release the world hook',async()=>{
  const {animalContacts,bindPark,parkDogs}=await import('./animals.ts')
  const m=new DamageModel(),physics={},bodies=animalContacts(m)
  const release=bindPark(physics,m,bodies),visit=parkDogs.get(physics)
  for(const name of ['retriever','collie'])assert(visit(name,0,0,1))
  m.contact('animal:park/collie','car','impact',{impact:{mass:1500,speed:25,down:true}})
  assert(!visit('collie',0,0,1));assert(visit('retriever',0,0,1))
  release();bodies.clear()
  assert.equal(parkDogs.get(physics),undefined)
  const next=new DamageModel(m.save()),end=bindPark(physics,next,animalContacts(next))
  assert(!parkDogs.get(physics)('collie',1,0,0))
  end()
})
