import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {readFileSync} from 'node:fs'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from './service.ts'

global.fetch=async path=>new Response(readFileSync('public'+path))
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y)
async function setup(asset,options={}){
  const physics=new PhysicsService(),scene=new Scene(),s=service(scene,physics),events=[]
  const r=physics.registerBody({id:'deck',owner:'lab',mode:'static',position:[588.2,-1.9355,167],
    parts:[{id:'deck',shape:{kind:'box',half:[30,.05,30]}}]})
  const rig={asset,platform:r.handle,position:[587.2,-1.8855,167.3],yaw:Math.PI/2,...options}
  const mass={dog:20,cat:4,small:.5,hoof:450,bird:3}[asset]
  function bind(extra={}){
    const h=s.bind('gauge',{...rig,...extra},mass)
    h.subscribe(e=>events.push(e))
    return h
  }
  const h=bind();await h.ready
  return {h,events,bind,physics,run(n){for(let i=0;i<n;i++)physics.advance(1/120)},
    close(){s.dispose();s.dispose();assert.equal(physics.states().length,1);assert.equal(scene.children.length,0);physics.dispose()}}
}
for(const asset of ['dog','cat','small','hoof','bird'])test('transfer and supported rise '+asset,async()=>{
  let clear=false
  const {h,run,events,physics,close}=await setup(asset,{clearance:()=>clear})
  if(asset==='dog')h.move([1,0,0])
  run(30)
  const before=h.parts()
  assert.equal(before.length,15)
  if(asset==='dog'){
    assert.equal(h.knockDown({id:'soft',impulse:[0,0,-59.99]}).status,'refused')
    near(physics.states().filter(s=>s.mode==='driven').reduce((a,b)=>a+b.mass,0),20)
  }
  assert.equal(h.knockDown({id:'fall',impulse:asset==='dog'?[0,0,-60]:undefined}).status,'accepted')
  assert.deepEqual(before,h.parts())
  assert.equal(h.knockDown('fall').status,'refused')
  assert.equal(h.move([2,0,0]).status,'refused')
  assert.deepEqual(h.read().locks,{})
  for(let i=0;i<1200&&h.read().quiet<.4;i++)run(1)
  assert.ok(h.read().quiet>=.4)
  run(60);assert.equal(h.read().mode,'down')
  clear=true;run(1);assert.equal(h.read().mode,'rise')
  for(let i=0;i<108;i++){
    run(1)
    for(const key of ['lh','rh','lf','rf','mouth','sternum','ltip','rtip']){
      if(h.socket(key))assert.ok(h.socket(key).position[1]>=-1.8885,asset+' '+key+' below deck')
    }
  }
  assert.equal(h.read().mode,'ground')
  assert.equal(events.filter(e=>e.kind==='down').length,1)
  assert.equal(events.filter(e=>e.kind==='recovered').length,1)
  for(const [id,p] of Object.entries(h.read().locks))near(h.socket(id).position[1],p[1])
  close()
})
for(const confirmed of [true,false])test('carry round trip '+confirmed,async()=>{
  const {h,run,events,bind,close}=await setup('cat',{actions:{turn:{duration:.2,marker:.1,yaw:.7}}})
  const hands=structuredClone({sternum:h.socket('sternum').position,pelvis:h.socket('pelvis').position})
  const claim=h.claim('a',hands)
  assert.equal(claim.status,'accepted')
  for(let i=0;i<60;i++){
    for(const hand of Object.values(hands))hand[1]+=.4/60
    run(1)
    if(i===29){assert.equal(h.claim('b',hands).status,'refused');assert.equal(h.play('turn').status,'accepted')}
  }
  const markers=events.filter(e=>e.part==='turn')
  assert.equal(markers.length,2);near(markers[0].time,.35);near(markers[1].time,.45)
  const snapshot=JSON.parse(JSON.stringify(h.snapshot()))
  h.release();claim.release()
  const next=bind({snapshot,confirm:()=>confirmed?hands:undefined});await next.ready
  assert.equal(next.read().mode,confirmed?'carried':'fall')
  assert.deepEqual(next.read().position,snapshot.position)
  run(60);next.drop('a');next.drop('a');run(60)
  assert.equal(next.read().mode,'ground')
  assert.equal(events.filter(e=>e.kind==='miss').length,1)
  close()
})
test('dead state survives reload and corrupt replacement leaves it active',async()=>{
  const {h,bind,run,close}=await setup('cat')
  h.knockDown({id:'terminal',death:true});run(20)
  const snapshot=structuredClone(h.snapshot());h.release()
  const restored=bind({snapshot});await restored.ready
  assert.equal(restored.read().mode,'dead')
  const bad=structuredClone(snapshot);bad.frames[2].spin[1]=NaN
  await assert.rejects(bind({snapshot:bad}).ready)
  run(120);assert.equal(restored.read().mode,'dead')
  assert.equal(restored.recover().status,'refused')
  close()
})
test('live solver contact returns only missing momentum',async()=>{
  const {h,run,physics,events,close}=await setup('dog')
  const [x,y,z]=h.read().position
  const ball=physics.registerBody({id:'ball',owner:'lab',mass:20,gravity:false,
    position:[x+.14,y+.5,z+.6],velocity:[0,0,-4],parts:[{id:'ball',shape:{kind:'sphere',radius:.09}}]})
  assert.ok(ball.ok)
  run(13)
  assert.equal(events.filter(e=>e.kind==='down').length,1)
  near(physics.read(ball.handle).velocity[2],.4)
  near(h.parts()[1].velocity[2],-11)
  ball.remove();close()
})
test('restore mid-flight without repeating the launch',async()=>{
  const {h,run,bind,events,close}=await setup('bird')
  const [x,y,z]=h.read().position
  const keys=[[.05,0,0],[.35,1,1],[.76,2,1],[1,3,0]].map(([time,a,b])=>({time,position:[x+a,y+b,z]}))
  assert.equal(h.fly({keys}).status,'accepted')
  run(71);const snapshot=structuredClone(h.snapshot());h.release()
  const next=bind({snapshot});await next.ready;run(95)
  assert.equal(next.read().mode,'ground')
  assert.equal(events.filter(e=>e.kind==='load').length,1)
  assert.equal(events.filter(e=>e.kind==='landed').length,1)
  close()
})
test('ceiling veto during rise and subsequent clearance',async()=>{
  let clear=true
  const {h,run,events,close}=await setup('cat',{clearance:()=>clear})
  h.knockDown('first')
  for(let i=0;i<1200&&h.read().mode!=='rise';i++)run(1)
  assert.equal(h.read().mode,'rise')
  run(30);clear=false;run(1)
  assert.equal(h.read().mode,'down')
  run(100);assert.equal(events.filter(e=>e.kind==='recovered').length,0)
  clear=true
  for(let i=0;i<1200&&h.read().mode!=='ground';i++)run(1)
  assert.equal(h.read().mode,'ground')
  close()
})
