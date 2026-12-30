import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {duration,turn,valid,frame,parts} from './fit.ts'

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
import {Walker,Bounds,Physics} from '../../physics.ts'
import {local} from '../../geo.ts'
import {SimulatedRooms} from '../../../tests/routes.mjs'
import {ground,plan,where,labels} from '../../../tests/world.mjs'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {controllers} from '../player-controller/thing.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {createReach} from './service.ts'
const bytes=readFileSync('public/assets/student.glb')
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
function fixture(effect=()=>true,options={}){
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
  const life={},held=[]
  const service=createReach({city:{life},player:p,avatar:{body,bones,feet:{}},controls:{activity},physics,
    get:()=>({held:()=>held}),rooms:{active:room},sound:{}})
  const part={room,point:{label:'pad',x:0,y:0,z:0,radius:1.48},
    center:new Vector3(.28,1.271,-.5),yaw:0,width:.112,height:.051,revision:1,guard:()=>true,effect,...options}
  const remove=service.registerPart('a',part)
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
  return {life,held,part,begin,advance,events,abort,service,activity,remove,p,body}
}
test('the HLTH coffee counter admits a hand, but a screen in front of it blocks the reach',()=>{
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels),p=new Walker()
  const room=rooms.load(where('HLTH'),1)
  room.body=room.m.geometry()
  rooms.enter(room)
  const solver=physics.bodies=new PhysicsService(liveWorld({physics,ground,plan,rooms,sound:{}}))
  const controller=new PlayerController(p,physics,solver,()=>{})
  controllers.set(p,controller)
  const activity=createActivity()
  activity.register('life',{use:1})
  const model=clone(scene),body=new Bindings().attach('student',1,model,37),group=new Group()
  group.add(model);body.root=group
  const service=createReach({city:{life:{}},player:p,avatar:{body,bones:body.bones,feet:{}},controls:{activity},
    physics,get:()=>({held:()=>[]}),rooms,sound:{}})
  try{
    const point=[...room.activity.points.cells.values()].flat().find(q=>q.product==='coffee')
    const part=parts.get(point),{center,yaw}=part
    service.registerPart('coffee',part)
    const at=(u,v)=>local(center.x,center.z,yaw,u,v)
    const [x,z]=at(-.19,.42)
    p.teleport(x,room.y,z,yaw)
    group.position.set(p.x,p.y,p.z);group.rotation.y=p.heading
    applyLayers(body,p.elapsed);fitLayers(body,p.elapsed);sampleBody(body,p.elapsed)
    assert(service.preview('player','coffee'))
    physics.walls.line(at(-1,.16),at(1,.16),.012,room.y+.91,room.y+1.35)
    p.elapsed+=.01
    assert.equal(service.preview('player','coffee'),undefined)
  }finally{
    service.stop();controllers.delete(p);controller.dispose();solver.dispose()
  }
})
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

import {Matrix4} from 'three'
function probe(name,x,y,effect,extra={}){
  const center=new Vector3(x,y,-.5)
  const face=new Matrix4().makeRotationX(name==='counter'?-Math.PI/2:0).setPosition(center)
  return fixture(effect,{center,face,palm:name==='crossing',...extra})
}
for(const [name,x,y] of [['lift down',.28,1.064],['lift up',.28,1.199],['crossing',.28,1.15],
  ['switch',.28,1.08],['ticket',.28,1.30],['counter',.28,1.20],
  ...Array.from({length:12},(_,i)=>['digit '+i,.28+(i%3-1)*.041,1.425-Math.floor(i/3)*.043])]){
  test('detached owner contact '+name,()=>{
    const attempts=[]
    const f=probe(name,x,y,()=>{attempts.push(name);return true},name.startsWith('digit')?{width:.031,height:.031}:{})
    assert(f.begin());f.advance(699)
    assert.deepEqual(attempts,[])
    f.advance(700)
    assert.deepEqual(attempts,[name],JSON.stringify([f.events,f.service.debug(),f.service.read()]))
    f.advance(1000)
    assert.deepEqual(f.events,['contact','commit','finish'])
    assert.equal(attempts.length,1)
  })
}
test('counter refusal, revoked terms, unreachable part and panel handoff',()=>{
  const f=probe('counter',.28,1.2,()=>false)
  f.begin();f.advance(1000);assert.deepEqual(f.events,['contact','refusal'])
  const g=probe('counter',.28,1.2)
  g.begin();g.advance(699);g.service.invalidate();g.advance(700);assert.deepEqual(g.events,['cancel'])
  assert(!probe('high',.28,2.5).begin())
  let count=0
  const h=probe('lift',.28,1.199,()=>true,{panel:()=>{assert(!h.activity.read().action);count++}})
  h.begin();h.advance(700);assert.equal(count,1)
})
test('moving crossing plate follows its common support once and cancels on loss',()=>{
  for(const lost of [true,false]){
    const support=new Vector3()
    const f=probe('crossing',.28,1.15,()=>true,{support:()=>lost&&f.p.elapsed>=.59-1e-9?undefined:support})
    f.begin();f.advance(400)
    for(let n=1;n<=30;n++){
      f.p.x=support.x=n/300
      f.part.center.x=.28+support.x;f.part.face.setPosition(f.part.center)
      f.advance(400+n*10)
    }
    assert.deepEqual(f.events,lost?['cancel']:['contact','commit'])
    if(!lost)assert(Math.abs(f.service.read().stance[0]-.1)<1e-10)
  }
})

import {paired,pairReady,placement} from './handoff.ts'
test('shared slot released exactly once on cancellation and completion',()=>{
  for(const cancel of [true,false]){
    let held=false,releases=0
    const slot=placement({free:()=>!held,occupy:()=>{held=true;return ()=>{held=false;releases++}}},'station',['panel'])
    const f=probe('ticket',.28,1.30,()=>true,{slot})
    assert(f.begin());assert(held)
    if(cancel)f.abort.abort()
    f.advance(1000);f.service.stop()
    assert(!held);assert.equal(releases,1)
  }
})
test('paired evidence rejects denied, stale or missing recipient without transfer',()=>{
  const a=fixture(),b=fixture()
  const first=paired(a.body,'R',.1,1),second=paired(b.body,'L',.1,2)
  const confirm=body=>({revision:body===a.body?1:2,clear:true,inside:true,position:0,gap:0,angle:0})
  assert(pairReady(first,second,confirm))
  assert(!pairReady(first,second,body=>body===b.body?undefined:confirm(body)))
  assert(!pairReady(first,false,confirm))
  sampleBody(b.body,.2)
  assert(!pairReady(first,second,confirm))
})
test('rocker follows its lower hinge after one committed contact',()=>{
  let angle=0,calls=0
  const f=probe('switch',.28,1.08,()=>{calls++;return true},{width:.04,height:.04,follow:t=>{
    const u=Math.max(0,Math.min(1,(t-.3)/.1))
    angle=.12*u*u*(3-2*u)
    const {face,center}=f.part
    face.makeRotationX(angle)
    center.set(0,.02,0).applyMatrix4(face).add(new Vector3(.28,1.06,-.5))
    face.setPosition(center)
  }})
  assert(f.begin());f.advance(750)
  assert(Math.abs(angle-.06)<1e-7)
  f.advance(1000);assert.equal(calls,1);assert.equal(angle,.12)
})

import {createResolver} from '../interaction-arbitration/index.ts'
import {PerspectiveCamera} from 'three'
test('direct touch projects each keypad centre and binds only its own pending serial',()=>{
  const cam=new PerspectiveCamera(68,960/540,.052,1250)
  cam.position.set(0,2.15,2.35);cam.lookAt(0,1.3,-.5);cam.updateMatrixWorld()
  const matrix=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements
  for(let i=0;i<12;i++){
    const selected=[]
    const points=Array.from({length:12},(_,id)=>new Vector3(.28+((id%3)-1)*.041,1.425-Math.floor(id/3)*.043,-.5))
    const f=probe('digit',points[i].x,points[i].y,()=>{selected.push(i);return true},{width:.031,height:.031})
    const s=createResolver(f.activity)
    s.register({id:'vending',query:()=>points.map((aim,id)=>({
      id:String(id),generation:1,revision:1,slot:'interact',verb:'key',kind:'key',label:'Key '+id,
      priority:160,directOnly:true,intent:'use',context:{owner:'life',target:'a'},
      space:{base:new Vector3(),aim,radius:.0155,reach:1.2,allowance:.3}
    })),begin(h,o){
      assert.equal(o.id,String(i))
      return f.service.begin(h,'a')?'pending':false
    }})
    s.present({actor:'player',serial:1,time:.05,revision:1,device:'finger',item:'fists',lens:cam.position,feet:new Vector3(0,0,.3),
      width:960,height:540,fov:68,yaw:0,matrix,clear:()=>true})
    const {x,y}=points[i].clone().project(cam)
    const up=s.tap(x,y,'finger',String(i))
    up(x,y)
    f.advance(699);assert.deepEqual(selected,[])
    f.advance(700);assert.deepEqual(selected,[i])
    f.advance(1000);assert(!f.activity.read().action)
  }
})

import {owns} from '../character-animation/layers.ts'
import {collecting} from './fit.ts'
test('fountain eligibility rejects a left-hand satchel and recovers after dropping it',()=>{
  const f=probe('fountain',.28,1.299),q=f.part.point
  q.refill=true
  parts.set(q,f.part)
  const offer={id:'a',space:{},revision:1}
  f.service.decorate(offer,q)
  assert.equal(offer.eligible(),true)
  f.held.push({grip:1,def:{kind:'satchel'},place:{actor:'player',slot:'left'}})
  assert.equal(offer.eligible(),false)
  assert.ok(!f.begin())
  f.held.pop()
  assert.equal(offer.eligible(),true)
  f.held.push({grip:0,place:{actor:'player',slot:'pocket2'}})
  assert.equal(offer.eligible(),true)
  assert.ok(f.begin())
  f.service.stop()
})

test('the inventory owner receives a free wrist and exactly its own active payment token',()=>{
  for(const permitted of [true,false]){
    const f=probe('vending',.28,1.299)
    f.part.point.product='drink'
    let calls=0
    f.life.receiveProduct=q=>{
      calls++
      assert(!owns(f.body,'HandR'))
      assert.equal(collecting.get(q),f.activity.read().action.token)
      assert.equal(collecting.get({...q}),undefined)
      return permitted
    }
    assert(f.begin());f.advance(699)
    assert.equal(calls,0)
    f.advance(1000)
    assert.equal(calls,1)
    assert.equal(collecting.get(f.part.point),undefined)
    assert.deepEqual(f.events,permitted?['contact','commit','finish']:['contact','refusal'])
  }
})
