import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {duration,turn,valid,frame} from './fit.ts'

test('signed alignment, half-turn tie and short step',()=>{
  assert.equal(turn(-Math.PI),Math.PI)
  assert.equal(duration(0,0),0)
  assert.equal(duration(0,Math.PI),1)
  assert.equal(duration(.45,.30*Math.PI),.3)
})
test('contact is constrained in three independent dimensions',()=>{
  for(const gap of [-.001,.002])assert(valid(.005,.05236,gap))
  for(const gap of [-.0011,.0021])assert(!valid(0,0,gap))
  assert(!valid(.0051,0,0))
  assert(!valid(0,.05237,0))
})
test('smooth final approach, hold, retrace',()=>{
  const part={yaw:0,center:new Vector3()}
  for(const [t,u] of [[.1,1],[.2,.5],[.3,0],[.4,0],[.45,.5],[.5,1]])
    assert(new Vector3().setFromMatrixPosition(frame(part,t)).distanceTo(new Vector3(0,-.10*u,.12*u))<1e-10)
})

import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {Bindings,sampleBody} from '../character-animation/rig.ts'
import {applyLayers,fitLayers} from '../character-animation/layers.ts'
import {Walker,Bounds} from '../../physics.ts'
import {controllers} from '../player-controller/thing.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {createReach} from './service.ts'
const bytes=readFileSync('public/assets/student.glb')
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
function fixture(effect=()=>true){
  const p=Object.assign(new Walker(),{heading:-.3,z:.30,elapsed:.1})
  const model=clone(scene),body=new Bindings().attach('student',1,model,37),group=new Group()
  group.add(model);body.root=group
  const {bones}=body,rest=Object.values(bones).map(b=>b.quaternion.clone())
  const room={level:1},activity=createActivity()
  activity.register('life',{use:1})
  const blockers=new Bounds(),physics={plan:{terrain:{}},height:()=>0,walls:blockers,bodies:{ray:()=>[],sweep:()=>[]}}
  controllers.set(p,{readMotion:()=>({}),canStand:()=>({clear:true}),probeMove:()=>({clear:true}),
    requestMove({delta}){p.x+=delta[0];p.z+=delta[2];return {ok:true}}})
  const events=[],abort=new AbortController(),handle={signal:abort.signal,serial:1,report:type=>{events.push(type);return true}}
  const service=createReach({player:p,avatar:{body,bones,feet:{}},controls:{activity},physics,
    get:()=>({held:()=>[]}),rooms:{active:room},sound:{}})
  const remove=service.registerPart('a',{room,point:{label:'pad',x:0,y:0,z:0,radius:1.48},
    center:new Vector3(.28,1.271,-.5),yaw:0,width:.112,height:.051,revision:1,guard:()=>true,effect})
  function pose(){
    group.position.set(p.x,p.y,p.z);group.rotation.y=p.heading
    Object.values(bones).forEach((b,i)=>b.quaternion.copy(rest[i]))
    applyLayers(body,p.elapsed);fitLayers(body,p.elapsed);sampleBody(body,p.elapsed)
    service.after()
  }
  pose()
  const begin=()=>service.begin(handle,'a')
  function advance(ms){
    while(service.active&&p.elapsed<ms/1000-1e-9){
      service.step(Math.min(.01,ms/1000-p.elapsed),{forward:0,right:0,jump:false})
      pose()
    }
  }
  return {begin,advance,events,abort,service,activity,remove,p,body}
}
test('rapid presses, pause, withdrawal, late removal and disposal',()=>{
  const f=fixture()
  assert(f.begin());f.advance(300);assert(!f.begin())
  f.advance(300);assert.deepEqual(f.events,[])
  f.advance(1000);assert.deepEqual(f.events,['contact','commit','finish'])
  f.remove();f.service.stop();f.service.stop()
  assert(!f.activity.read().action);assert(!f.begin())
})
test('lost focus, pointer cancellation, stale part and stale callback',()=>{
  for(const reason of ['blur','pointercancel','remove','invalidate']){
    const f=fixture()
    assert(f.begin());f.advance(450)
    if(reason==='remove')f.remove()
    else if(reason==='invalidate')f.service.invalidate()
    else f.abort.abort(reason)
    f.advance(1000);f.abort.abort()
    assert(!f.events.includes('contact'));assert(!f.activity.read().action)
  }
})
test('rejection and equipment exceptions do not retry',()=>{
  for(const fail of [false,true]){
    let calls=0
    const f=fixture(()=>{calls++;if(fail)throw Error('equipment');return false})
    assert(f.begin());f.advance(1000)
    assert.equal(calls,1);assert(!f.events.includes('commit'));assert(!f.activity.read().action)
  }
})

test('four obstructions, opening and an obstruction during lift',()=>{
  for(const material of ['wall','glass','door','slab']){
    const f=fixture()
    f.service.obstacle(material);assert(!f.begin())
    f.service.obstacle('');f.p.elapsed=.3;assert(f.begin());f.advance(900)
    assert.deepEqual(f.events,['contact','commit'])
  }
  const f=fixture()
  assert(f.begin());f.advance(500)
  f.service.obstacle('door');f.advance(510)
  assert.deepEqual(f.events,['miss'])
  f.advance(610);assert.deepEqual(f.events,['miss','finish'])
})
test('final skin tolerances gate independently measured owner effects',()=>{
  for(const [field,values] of Object.entries({position:[.005,.0051],angle:[.05236,.05237],gap:[-.001,-.0011,.002,.0021]})){
    for(const [i,value] of values.entries()){
      const f=fixture()
      assert(f.begin());f.advance(699)
      f.service.probe({gap:0,angle:0,position:0,[field]:value})
      f.advance(1000)
      assert.equal(f.events.includes('commit'),i%2===0,field+' '+value)
    }
  }
})
test('movement at threshold, before contact, and just after it',()=>{
  for(const ms of [249,699,700]){
    const f=fixture()
    assert(f.begin());assert(f.service.step(.001,{forward:.075,right:0}))
    f.advance(ms)
    assert.equal(f.service.step(.001,{forward:-1,right:0}),false)
    assert.deepEqual(f.events,ms===700?['contact','commit','finish']:['cancel'])
  }
})

test('a 350 ms frame from 490 to 840 ms visits clearance, contact and release once',()=>{
  const f=fixture()
  assert(f.begin());f.advance(490)
  const markers=[]
  let left=.350
  while(left>1e-9){
    const dt=f.service.slice(left)
    left-=dt
    f.advance((f.p.elapsed+dt)*1000)
    const t=Math.round(f.p.elapsed*1000)
    if([500,700,800].includes(t))markers.push(t)
  }
  assert.deepEqual(markers,[500,700,800])
  assert.deepEqual(f.events,['contact','commit'])
  f.advance(1000)
  assert.equal(f.events.at(-1),'finish')
})

test('rejected socket binding, lost body and a fresh replacement',()=>{
  const f=fixture(),description=f.body.description
  f.body.description={...description,sockets:{}}
  assert(!f.begin());assert(!f.activity.read().action)
  f.body.description=description
  assert(f.begin());f.advance(450);f.body.released=true
  assert(!f.service.step(.01,{forward:0,right:0}))
  assert.deepEqual(f.events,['cancel'])
  const next=fixture()
  assert(next.begin());next.advance(1000)
  assert.deepEqual(next.events,['contact','commit','finish'])
  f.abort.abort();assert.deepEqual(f.events,['cancel'])
})
test('primary and jump stop an attempt without taking the input',()=>{
  for(const kind of ['primary','jump']){
    const f=fixture(),token=f.begin()
    f.advance(350)
    const input={jump:true,forward:0,right:0}
    if(kind==='primary')f.service.cancel(token,kind)
    else assert(!f.service.step(.01,input))
    assert(input.jump);assert(!f.activity.read().action)
    assert.deepEqual(f.events,['cancel'])
  }
})
