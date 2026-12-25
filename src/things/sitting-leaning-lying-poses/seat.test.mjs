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

test('unsigned choice, one fallback, explicit refusal and thin pane on the way in',()=>{
  const {person,req,s}=setup(2)
  for(const seed of [0,1,37,4294967294,4294967295])
    assert.equal(planRest(person,s,{...req,seed,variant:undefined}).track.variant,seed&1)
  let denied=0
  s.clear=v=>!v||!(++denied)
  assert.equal(planRest(person,s,{...req,variant:undefined}).track.variant,0)
  assert.equal(denied,1)
  assert(!planRest(person,s,{...req,variant:1}).ok)
  s.solids=[[-1,.5,-.33,1,1.5,-.329]]
  assert(!planRest(person,s,req).ok)
  s.solids=[];s.occupied=()=>true
  assert(!planRest(person,s,req).ok)
})

test('stop, restart, obsolete decode, failed decode and retry keep the old skin',async()=>{
  const {person,service,s,req,events}=setup(2)
  const body=person.body,plan=planRest(person,s,req),released=[]
  let time=0,first,second
  const load=decode=>service.prepare(plan,decode,()=>true,()=>time)
  const a=load(()=>new Promise(r=>first=r))
  time=100;service.cancelLoad('t')
  time=200
  const b=load(()=>new Promise(r=>second=r))
  time=300;second(()=>released.push(2));assert(await b)
  time=400;first(()=>released.push(1));assert(!await a)
  assert.deepEqual(released,[1]);assert.deepEqual(events,[['ready',300]])
  service.detach('t')
  assert(!await load(async()=>{throw Error('decode')}))
  assert.equal(person.body,body);assert(person.model.visible)
  assert.equal(events.filter(e=>e[0]==='failed').length,1)
  assert(await load(async()=>()=>released.push(3)))
  service.dispose();service.dispose()
  assert.deepEqual(released,[1,2,3])
})

test('active smart record survives visual detachment only on its original revision',()=>{
  for(const revision of [1,2]){
    const {person,service,s,req,events,draw,start}=setup(2)
    const trial=resident(person.body,'restore',(t,phase)=>{
      if(phase==='entering'&&!events.length)assert(start())
      if(phase==='active'&&!service.readRest('t'))assert(service.startRest(planRest(person,s,req),()=>true,t,true))
      if(phase==='exiting')service.endRest('t','exit',2750)
      draw(t);return true
    })
    for(const t of [0,300,550,750,1000])trial.step(t)
    trial.detach();service.detach('t')
    trial.step(1300)
    trial.attach();trial.step(1500);trial.step(1700)
    service.detach('t')
    const state=trial.reload(revision)
    assert.equal(state.free,revision===2)
    if(revision===1){
      assert.equal(state.remaining,1050)
      for(const t of [2750,2900,3100])trial.step(t)
      assert(trial.events.some(([type,t])=>type==='released'&&t===3100))
    }
    assert(!service.readRest('t'))
    for(const log of [events,trial.events])assert.equal(log.filter(e=>e[0]==='contact').length,1)
    trial.dispose();service.dispose()
  }
})

test('committed holds require the owning world and respect local driver controls',async()=>{
  const {worlds,importSeat}=await import('./city.ts')
  const {unload}=await import('./pads.ts')
  const {person}=setup()
  const parent=new Group()
  parent.add(person.group)
  const skin=person.model.getObjectByProperty('isSkinnedMesh',true),bind=skin.skeleton.boneInverses
  importSeat(person,1,0)
  assert.equal(skin.skeleton.boneInverses,bind)
  worlds.add(parent)
  importSeat(person,1,0)
  assert.notEqual(skin.skeleton.boneInverses,bind)
  const wrist=person.bones.HandL.quaternion.clone()
  parent.rotation.y=1.3;parent.position.y=7
  importSeat(person,10,1)
  assert.equal(skin.skeleton.boneInverses,bind)
  assert(wrist.equals(person.bones.HandL.quaternion))
  assert.equal(person.bones.Spine.rotation.x,-tracksForTest(10))
  function tracksForTest(n){return profiles().find(t=>t.number===n&&t.variant===1).entry[3][2]*Math.PI/180}
  unload(person);worlds.delete(parent)
})

test('glance is relative even if the owner holds a frozen base',()=>{
  const {person,service,start,draw}=setup(2)
  assert(start());draw(750)
  const head=person.bones.Head.rotation,base=head.x
  assert(service.glance('t',750))
  for(const t of [800,1000,1300,1300])draw(t)
  assert(Math.abs(head.x-base+Math.PI/18)<1e-8)
  draw(1900);assert.equal(head.x,base)
  service.dispose()
})
