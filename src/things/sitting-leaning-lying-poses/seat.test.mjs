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
  assert.equal(profiles().length,22)
  for(const {number,variant} of profiles()){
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
