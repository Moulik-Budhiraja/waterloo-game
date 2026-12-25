import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Bindings} from '../character-animation/rig.ts'
import {createRest,planRest,bearing,profiles} from './index.ts'
import {resident} from './resident.ts'
const bytes=readFileSync('public/assets/student.glb')
const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
function setup(profile=1,variant=0){
  const group=new Group()
  group.add(model)
  const body=new Bindings().attach('student',1,model,37)
  body.root=group
  const person={model,group,body,bones:body.bones}
  const s={key:'seat',revision:1,slots:['1'],height:profile===5?.3:.457,floor:()=>0,permitted:true,valid:()=>true,clear:()=>true,returns:[()=>true]}
  const req={actor:'student',generation:1,token:'t',profile,variant,seed:37}
  const service=createRest(),events=[]
  service.subscribeRest(e=>events.push([e.type,e.time]))
  const start=()=>service.startRest(planRest(person,s,req),()=>true,300)
  return {service,events,s,req,person,start,draw:t=>service.sampleRest('t',t)}
}
test('all tracks cross the load, settle and depart markers in long updates',()=>{
  assert.equal(profiles().length,37)
  for(const {number,variant} of profiles().filter(t=>t.number<=10||t.number===18)){
    const {events,start,draw,service}=setup(number,variant)
    assert(start())
    const hold=draw(750)
    assert.equal(events.at(-1)[0],'supported',JSON.stringify({number,variant,events,hold}))
    service.endRest('t','exit',1000);draw(2000)
    assert.deepEqual(events.slice(-2),[['release',1150],['finished',1350]])
  }
})
test('permission, grip, timing, blocked return, revision and loss',()=>{
  const {events,service,s,req,person,start,draw}=setup()
  for(const extra of [{busy:1},{timing:[250,250,150,350]},{generation:2}])assert(!planRest(person,s,{...req,...extra}).ok)
  assert.deepEqual([-.003,-.002,.005,.006].map(bearing),[false,true,true,false])
  assert(start());draw(750)
  s.returns=[()=>false]
  service.endRest('t','exit',800);draw(900)
  assert.equal(events.filter(([e])=>e==='exitBlocked').length,1)
  s.revision++;draw(950);draw(960)
  assert.deepEqual(events.slice(-2),[['release',950],['lost',950]])
})
test('real resident action clock',()=>{
  for(const mode of ['','549','550','600','miss','physics']){
    const {person,start,draw}=setup(2)
    const trial=resident(person.body,mode,(t,phase)=>{
      if(t>=300&&!person.body.history.length)start()
      if(t>=300)draw(t)
      return !(mode==='miss'&&t===550)
    })
    for(const t of [0,50,300,400,549,550,600,649,650,750,950,2750,2900,3100])trial.step(t)
    assert.equal(trial.events.filter(([e])=>e==='contact').length,['549','550','miss','physics'].includes(mode)?0:1,JSON.stringify(trial.events))
    trial.dispose()
  }
})
test('loaded clothing is local to the actor and the original bind is restored',()=>{
  const {person,start,draw,service}=setup(2)
  const skin=person.model.getObjectByProperty('isSkinnedMesh',true)
  const bind=skin.skeleton.boneInverses,original=bind.map(m=>m.toArray())
  assert(start())
  const pose=draw(750)
  assert.equal(pose.skin.length,3)
  assert(pose.skin.every(g=>g!==null&&bearing(g)))
  assert.notEqual(skin.skeleton.boneInverses,bind)
  assert.deepEqual(bind.map(m=>m.toArray()),original)
  service.dispose()
  assert.equal(skin.skeleton.boneInverses,bind)
})
test('retimed contact, blocked exit, retry on positive update, fresh permission',()=>{
  const {service,events,s,req,person,draw}=setup(9)
  const plan=planRest(person,s,{...req,timing:[250,650,150,350]})
  s.permitted=false
  assert(!service.startRest(plan,()=>true,0))
  s.permitted=true
  assert(service.startRest(plan,()=>true,0))
  assert.equal(draw(450).ms,350)
  draw(650)
  s.returns=[()=>false]
  service.endRest('t','exit',750)
  draw(800)
  s.returns.push(()=>true)
  draw(900);draw(1250)
  assert.deepEqual(events.slice(-4),[['supported',650],['exitBlocked',750],['release',1050],['finished',1250]])
})

function rest(profile,variant=0,couch=false){
  const a=setup(profile,variant)
  Object.assign(a.s,{height:couch?.457:profile>=16?1:0,furniture:couch,jacket:()=>true,slots:couch?['0','1','2']:['1']})
  const plan=()=>planRest(a.person,a.s,a.req)
  const begin=()=>a.service.startRest(plan(),()=>true,0)
  return {...a,plan,begin}
}
test('ground, brace, transfer, supported reversal and actual skin bearings',()=>{
  for(const {number:n,variant} of profiles().filter(t=>t.number>=11&&t.number<=17)){
    const {events,draw,begin,service}=rest(n,variant)
    assert(begin())
    const end=n===11?900:n>=15?1050:2040
    const hold=draw(end)
    assert(hold.gaps.length&&hold.gaps.every(bearing),JSON.stringify({n,variant,hold}))
    assert.deepEqual(events.filter(([e])=>e==='contact').map(e=>e[1]),n===11?[450,700]:n>=15?[450]:[450,700,2040])
    service.endRest('t','exit',2500);draw(5000)
    assert.deepEqual(events.at(-1),['finished',2500+(n>=15?450:end)])
  }
})
test('swept volume, mandatory brace, missing garment and stale occupied grant',()=>{
  const {plan,s,req,person,service}=rest(12)
  s.solids=[[-1,.4,.1,1,.401,.101]]
  assert(!plan().ok)
  s.solids=[[2,.4,.1,3,.401,.101]]
  assert(plan().ok)
  req.busy=1;assert(!plan().ok);req.busy=0
  s.jacket=()=>false;assert(!plan().ok)
  assert(planRest(person,s,{...req,profile:14}).ok)
  const couch=rest(14,0,true)
  const old=couch.plan()
  assert.deepEqual(old.slots,['0','1','2'])
  couch.s.occupied=k=>k==='1'
  assert(!couch.plan().ok&&!service.startRest(old,()=>true,0))
})
test('blocked, interrupted or missed couch transfer returns along the elapsed path',()=>{
  for(const mode of ['blocked','stop','miss']){
    const {s,begin,draw,events,service}=rest(14,0,true)
    assert(begin())
    s.clear=(_,phase)=>mode!=='miss'||phase!=='recline'
    draw(450)
    if(mode==='stop')service.endRest('t','exit',930)
    if(mode==='blocked'){
      draw(1590);assert(service.changeRest('t',1,2000))
      assert.equal(draw(3140).ms,450)
      const side=draw(4280)
      assert(side.gaps.every(bearing),JSON.stringify(side))
      s.returns=[()=>false];service.endRest('t','exit',4500);draw(4600)
      s.returns=[()=>true];draw(5000)
    }
    draw(7000)
    assert.equal(events.filter(([e])=>e==='supported').length,mode==='blocked'?2:0)
    assert.deepEqual(events.at(-1),['finished',mode==='blocked'?6490:mode==='stop'?1760:3080])
  }
})
test('rail loss, incompatible change and immediate locomotion blend',()=>{
  for(const loss of [false,true]){
    const {s,begin,draw,service,events}=rest(16)
    assert(begin());draw(1050)
    s.clear=()=>false;assert(!service.changeRest('t',1,1080));s.clear=()=>true
    if(loss){s.revision++;draw(1100);draw(1300);assert.deepEqual(events.at(-1),['lost',1100])}
    else{
      assert(service.changeRest('t',1,1200));draw(1400);draw(1650)
      service.endRest('t','move',1800);draw(2400)
      assert.deepEqual(events.slice(-2),[['release',1800],['finished',1900]])
    }
  }
})
test('first brace after relocating the controller agrees with a rendered replay',()=>{
  const {person,begin,draw,events,s}=rest(11)
  person.group.position.set(17.65,5.7555,66.7)
  person.group.rotation.y=2.45
  s.height=person.group.position.y
  assert(begin())
  const a=draw(450)
  assert.deepEqual(events.at(-1),['contact',450])
  person.group.updateMatrixWorld(true)
  assert.deepEqual(draw(450).gaps,a.gaps)
})
