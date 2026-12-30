import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Lane,gap} from './lane.ts'
import {Encounters,validFacts} from './encounters.ts'
import {key} from './hinge.ts'
import {accepts} from './world.ts'

const site={x:0,y:0,z:0,yaw:0}
const body=(id,z,x=0)=>({x,y:0,z,id,r:.30,h:1.74})
function setup(){
  const log=[],access=new Map([['A','valid'],['B','expired']])
  const lane=new Lane(site,1,id=>access.get(id)??'missing',(event,data)=>log.push({event,...data}))
  let tick=0
  return {lane,access,log,run(n,...bodies){while(n--)lane.step(++tick/120,1/120,bodies)}}
}
test('grant belongs to one entrant. Protection never conveys credit and reversing resets the approach',()=>{
  const {lane,log,run}=setup()
  const a=body('A',1)
  lane.answer('A',0,'valid')
  run(21,a);assert(Math.abs(lane.span-gap/2)<1e-9)
  run(21,a);assert.equal(lane.span,0)
  run(1,a,body('B',.8));run(1,a,body('B',.1));run(1,a,body('B',.8))
  assert.equal(log.filter(e=>e.event==='crossed').length,0)
  run(1,a,body('B',-.3))
  assert.equal(log.find(e=>e.event==='crossed').admitted,false)
  assert(lane.grants.has('A'))
  run(1,body('A',-.3));assert.equal(lane.grants.size,0)
  assert.deepEqual(log.filter(e=>e.event==='crossed').map(e=>[e.actor,e.admitted]),[['B',false],['A',true]])
  run(120,body('bag',0));assert.equal(lane.q,1)
  run(84);assert.equal(lane.q,0)
})
test('independent indicators, expiry at equality, clear departure and no grant on egress',()=>{
  const {lane,run}=setup(),a=body('A',1)
  const other=setup().lane
  lane.answer('A',0,'valid')
  assert.equal(other.answer('B',0,'expired'),'Access denied')
  assert.equal(other.lamp,'red')
  run(59,a);assert.equal(lane.lamp,'green');run(1,a);assert.equal(lane.lamp,'idle')
  run(539,a);assert(lane.grants.has('A'));run(1,a);assert.equal(lane.grants.size,0)
  run(84);assert.equal(lane.q,0)
  run(42,body('B',-.95));assert.equal(lane.q,1);assert.equal(lane.grants.size,0)
  assert.equal(other.q,0)
})
test('revocation, distance, power and unload terminate unused admission. No stale opening on restoration',()=>{
  for(const mode of ['revoked','away','power','unload']){
    const {lane,run,access}=setup()
    lane.answer('A',0,'valid')
    run(12,body('A',1))
    if(mode==='revoked')access.set('A','revoked')
    if(mode==='power')lane.supply(false)
    const q=lane.q
    run(1,...mode==='unload'?[]:[body('A',mode==='away'?2.001:1)])
    assert.equal(lane.grants.size,0)
    if(mode==='power'){assert.equal(lane.q,q);lane.supply(true);run(10);assert(lane.q<=q)}
    else assert(lane.q<q)
  }
})

const passage={id:'R',route:'R1',u:.3,v:1.3,r:.30,connected:true,clear:true}
const held={actor:'H',key:key(1),visible:true}
test('continuous visible support qualifies at .30 s. Sight may be lost after qualification',()=>{
  for(const duration of [.299,.30]){
    const reactions=[],h=new Encounters((_,k)=>reactions.push(k))
    h.pass(passage,0,780,held);h.pass(passage,duration,780,held)
    assert(h.pass({...passage,v:-.3},1.6,780))
    assert.deepEqual(reactions,duration<.3?[]:['nod'])
  }
})
test('slam speed, leading distance, sight, support and route must agree. Recognition survives save and fires once',()=>{
  for(const [speed,d,visible,connected,route,expect] of [
    [2.499,1,true,true,'R1',false],[2.5,1,true,true,'R1',true],[3.225,1.001,true,true,'R1',false],
    [3.225,.45,false,true,'R1',false],[3.225,.45,true,false,'R1',false],[3.225,.45,true,true,'R2',false]]){
    const events=[],react=(_,k)=>events.push(k),h=new Encounters(react)
    h.pass(passage,0,780)
    const p={...passage,v:d+.30,connected,route,clear:false}
    h.close(p,'H',key(1),speed,visible,false,780)
    h.close(p,'H',key(1),speed,visible,false,780)
    assert.equal(events.length,+expect)
    if(!expect)continue
    const [f]=h.facts.values()
    h.meeting(f,.8,true);assert.equal(events.length,1)
    h.meeting(f,2.001,true)
    const facts=JSON.parse(JSON.stringify([f]))
    assert(accepts({doors:[],facts}));assert(!validFacts([f,f]))
    assert(!validFacts([{...f,minute:Infinity}]))
    const restored=new Encounters(react)
    restored.restore(facts)
    const [fact]=restored.facts.values()
    restored.meeting(fact,2,false);restored.meeting(fact,2,true);restored.meeting(fact,2,true)
    assert.deepEqual(events,['flinch','guarded'])
  }
})

test('replacement facts, unseen sightings and silence during return affect only the intended pair',()=>{
  const logs=[],h=new Encounters((f,kind)=>logs.push([kind,f.resident]))
  h.pass(passage,0,780,held);h.pass(passage,.4,780,held)
  h.pass({...passage,v:-.30},1.6,780)
  h.pass(passage,2,781)
  h.close({...passage,v:.75,clear:false},'H',key(1),3.225,true,false,781)
  assert.equal(h.facts.size,1)
  const [latest]=h.facts.values()
  assert.equal(latest.cause,'slam');assert.equal(latest.minute,781)
  h.separate();h.meeting(latest,1,false);h.meeting(latest,1,true)
  assert.deepEqual(logs,[['nod','R'],['flinch','R'],['guarded','R']])
})
test('closing belt stops before a bag and reverses on the next 120 Hz solve',()=>{
  const {lane,run}=setup()
  lane.answer('A',0,'valid');run(42,body('A',1))
  run(42);assert(Math.abs(lane.q-.5)<1e-9)
  const bag={...body('object',.4),r:.12,h:.22,eligible:false}
  run(1,bag);assert(lane.q>.5)
  run(20,bag);assert.equal(lane.q,1)
  run(100,bag);assert.equal(lane.q,1)
  assert.equal(lane.grants.size,0)
})


test('a world checkpoint restores the encounter and consumes recognition without storing active grants',async()=>{
  const {createStore}=await import('../save-state/store.ts')
  const {checkpoints}=await import('../feature-modules/storage.ts')
  const memory=new Map(),backend={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)}
  const item={id:'door-handling',version:1,scope:'world',accepts}
  const open=()=>checkpoints(createStore([item],()=>backend))(item,(_,err)=>{throw err})
  const h=new Encounters(()=>{})
  h.pass(passage,0,780,held);h.pass(passage,.4,780,held)
  h.pass({...passage,v:-.3},1.6,780)
  h.separate()
  open().write({doors:[],facts:[...h.facts.values()]})
  const restored=open()
  const events=[],reload=new Encounters((_,kind)=>events.push(kind))
  reload.restore(restored.saved.facts)
  const fact=[...reload.facts.values()][0]
  reload.meeting(fact,1,true)
  assert.deepEqual(events,['returning nod'])
  restored.write([])
  assert.deepEqual(open().saved,[])
})
test('the controller capsule collides with the projected belt until its end retracts past the body',async()=>{
  const {PhysicsService}=await import('../physics-and-ragdoll/service.ts')
  const {cast}=await import('../player-controller/sweep.ts')
  const {Desk}=await import('./desk.ts')
  const {pacLamps}=await import('../../life-desk.ts')
  const {Mesh,Scene,BufferGeometry,Float32BufferAttribute}=await import('three')
  const {local}=await import('../../geo.ts')
  const solver=new PhysicsService()
  const room={body:new BufferGeometry(),yaw:0,y:0,world:(x,z)=>[x,z]}
  room.body.setAttribute('color',new Float32BufferAttribute(new Float32Array(216),3))
  room.body.setAttribute('surface',new Float32BufferAttribute(new Float32Array(72),1))
  pacLamps.set(room,[[0,24],[24,48],[48,72]])
  const ctx={scene:new Scene(),physics:{bodies:solver},sound:{}}
  const visitors=[]
  const desk=new Desk(ctx,room,new Mesh(),()=>'valid',()=>{},()=>visitors)
  const [pad,next]=desk.pads
  const point=({at},u,v)=>{
    const [x,z]=local(at.x,at.z,at.yaw,u,v)
    return [x,at.y,z]
  }
  const collision=(pad,u=0)=>cast(solver,point(pad,u,.9),point(pad,u,-.9))[0]
  assert.equal(collision(pad).body.id,pad.key)
  const [x,y,z]=point(pad,0,.99)
  visitors.push({...body('student',z,x),y})
  pad.answer('student',0,'valid')
  solver.advance(.35)
  assert.equal(collision(pad),undefined)
  assert.equal(collision(next).body.id,next.key)
  assert.equal(solver.states().length,1)
  visitors.length=0
  solver.advance(.35);solver.advance(.35)
  assert.equal(collision(pad).body.id,pad.key)
  desk.dispose();assert.equal(solver.states().length,0)
  solver.dispose()
})

test('entry closes after the trailing edge clears, while turning back triggers free exit',()=>{
  const {lane,run,log}=setup()
  lane.answer('A',0,'valid')
  run(42,body('A',.94))
  run(1,body('A',-.30));run(1,body('A',-.71))
  assert.equal(lane.q,1)
  run(12,body('A',-.75));assert(lane.q<1)
  run(6,body('A',-.74));assert.equal(lane.q,1)
  run(1,body('A',.3))
  assert.deepEqual(log.filter(e=>e.event==='crossed').map(e=>[e.side,e.admitted]),[[1,true],[-1,true]])
})
