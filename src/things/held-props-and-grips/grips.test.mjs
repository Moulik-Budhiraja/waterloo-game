import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Matrix4,Vector3} from 'three'
import {Gestures,wrist} from '../../gestures.ts'
import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
import {Bindings,sampleBody} from '../character-animation/rig.ts'
import {applyLayers,fitLayers,owns} from '../character-animation/layers.ts'
import {accepts,Grips,hand} from './index.ts'
import {defaults,transport,blend,rigid} from './profiles.ts'

const bytes=await readFile('public/assets/student.glb')
const id=itemId('issuer','phone'),actor='player'
const phone={key:'phone',owner:actor,def:profiles.phone,place:{actor,slot:'right'}}
async function setup(t,units=[phone]){
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const bindings=new Bindings(),body=bindings.attach('student',1,scene,37)
  sampleBody(body,0)
  const inventory=createInventory()
  inventory.register('issuer',1,{units})
  const service=new Grips(inventory),events=[]
  service.subscribe({},e=>events.push(e))
  t.after(()=>{service.dispose();bindings.releaseBody(body)})
  const r={actor,body,generation:1,token:'carry',time:0,owner:'issuer',stance:'walk',level:'0',revision:0,
    unit:id,partRevision:1,profileRevision:1,mode:'held',sweep:()=>undefined}
  const step=time=>{applyLayers(body,time);fitLayers(body,time);service.finish(time)}
  return {body,bindings,inventory,service,events,r,step}
}

test('both sides of all three real contacts fit without borrowing the free arm',async t=>{
  for(const [i,def] of [profiles.phone,{kind:'coffee',mass:350,size:[90,90,140]},profiles.satchel].entries()){
    for(const slot of ['left','right']){
      const {service,r,step,body,events,inventory}=await setup(t,[{...phone,def,place:{actor,slot}}])
      const side=slot==='left'?'L':'R',free=side==='L'?'R':'L'
      const before=body.bones['Arm'+free].quaternion.clone()
      assert.equal(service.plan(r).side,side)
      assert.equal(service.inspect(actor)[side],null)
      assert(service.begin(r).ok)
      assert.equal(service.begin({...r,token:'duplicate'}).reason,'busy')
      assert.equal(owns(body,'Hand'+side),true)
      assert.equal(owns(body,'Hand'+free),false)
      assert.equal(service.confirm(r.token,'early').ok,false)
      step(0)
      assert(service.confirm(r.token,'contact').ok)
      assert.equal(service.confirm(r.token,'duplicate').ok,false)
      step(0);step(1)
      const read=service.read(id)
      assert.equal(read.patch.shape,defaults[i].patches[side].shape)
      assert(read.gap>=-.002&&read.gap<.002,JSON.stringify(read))
      assert(Object.isFrozen(read.pose))
      assert.deepEqual(before.toArray(),body.bones['Arm'+free].quaternion.toArray())
      assert.equal(service.bounds(actor).length,1)
      assert(accepts(service.save()))
      assert.deepEqual(events.map(e=>e.type),['reserved','fit','attach'])
      service.dispose();service.dispose()
      assert.equal(body.listeners.size,0)
      assert.equal(inventory.get(id).grip,1)
      assert.equal(owns(body,'Hand'+side),false)
    }
  }
})
test('a visible packed child is neither a hand nor an independent load',async t=>{
  const pack=itemId('issuer','pack')
  const {service,r,inventory}=await setup(t,[{key:'pack',owner:actor,def:profiles.pack,place:{actor,slot:'back'}},
    {...phone,place:{parent:pack,slot:'main'}}])
  assert.equal(inventory.held(actor).length,2)
  assert.equal(hand(inventory.get(id),actor),undefined)
  assert.equal(service.begin(r).reason,'denied')
  assert.equal(inventory.selection(actor),'fists')
})
test('reaching reserves without taking, cancels on a changed source, and never reuses an expired token',async t=>{
  const {service,r,inventory,body,events,step}=await setup(t,[{...phone,place:{anchor:'shelf',offsite:true}}])
  const transaction=()=>({actor,producer:'issuer',serial:inventory.serial('issuer'),expected:{},minute:780,changes:[{kind:'hold',id}]})
  Object.assign(r,{mode:'reach',pose:transport(body,defaults[0],'R'),marker:.58,lens:()=>new Vector3(),transaction})
  assert(service.begin(r).ok)
  step(0)
  assert.equal(inventory.get(id).grip,0)
  assert.equal(service.confirm('carry','early').ok,false)
  const q={...transaction(),changes:[{kind:'move',id,place:{anchor:'elsewhere',offsite:true}}]}
  assert.equal(inventory.commit({...q,expected:inventory.preview(q).expected}).status,'committed')
  assert.equal(service.confirm('carry','contact').ok,false)
  assert.equal(events.filter(e=>e.type==='interrupted').length,1)
  assert.equal(body.listeners.size,0)
  assert.equal(inventory.get(id).place.anchor,'elsewhere')
})
test('reject missing sweep, moved part, reflective frame and stale pool reuse',async t=>{
  const {service,r,body,bindings}=await setup(t)
  assert.equal(service.plan({...r,sweep:undefined}).reason,'missing')
  assert(!rigid(new Matrix4().makeScale(-1,1,1)))
  assert.equal(service.plan({...r,generation:0}).reason,'stale')
  assert(service.begin(r).ok)
  assert.equal(service.targets(r.token,{time:1,partRevision:2}).reason,'stale')
  assert.equal(body.listeners.size,0)
  assert(service.begin({...r,token:'next'}).ok)
  bindings.releaseBody(body)
  assert.equal(service.inspect(actor).R,null)
})
test('load deadlines freeze, reject stale decodes and preserve the incumbent on failure',async t=>{
  const {service,events}=await setup(t)
  let released=0,aborted=0
  const pending=[]
  const load=signal=>new Promise(done=>{
    pending.push(()=>done({release:()=>released++}))
    signal.addEventListener('abort',()=>aborted++)
  })
  const p={...defaults[0],variant:'new'}
  const remove=service.register('test',1,[p])
  const old=await service.ready(id,1,'new')
  assert.throws(()=>service.register('test',1,[{...p,centre:[0,0,0]}]),/conflict/)
  assert.throws(()=>service.register('test',2,[{...p,patches:{R:p.patches.R}}]),/patch/)
  service.register('test',2,[p],load)
  const fail=assert.rejects(service.ready(id,2,'new'),/unavailable/)
  await Promise.resolve()
  service.advance(0);service.advance(8);service.advance(2)
  await Promise.resolve()
  assert.equal(pending.length,2)
  service.advance(8);await fail
  assert.equal(await service.ready(id,1,'new'),old)
  for(const done of pending)done()
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual([aborted,released,service.audit().timers],[2,2,0])
  assert.equal(events.filter(e=>e.type==='failed').length,1)
  remove();remove()
})
test('transport blend uses a rigid shortest arc and clamped smooth weight',()=>{
  for(const [t,expected] of [[-.1,0],[0,0],[.5,.06],[1,.12],[2,.12]]){
    const m=blend(new Matrix4(),new Matrix4().makeRotationY(Math.PI*1.5).setPosition(.12,0,0),t)
    assert(rigid(m))
    assert.equal(m.elements[12],expected)
    if(t===.5)assert(m.elements[8]<0)
  }
})

test('a failed stow keeps the same grip, pickup serial and authoritative holder',async t=>{
  const {service,r,step,inventory}=await setup(t,[{...phone,def:profiles.satchel}])
  assert(service.begin(r).ok)
  step(0)
  assert(service.confirm(r.token,'take').ok)
  const before=service.read(id)
  assert.equal(service.release(r.token,{actor,slot:'pocket1'},'put away',780).reason,'capacity')
  assert.deepEqual(service.read(id),before)
  assert.equal(inventory.get(id).revision,0)
  assert.equal(inventory.serial('held-props-and-grips'),1)
  assert(service.release(r.token,{actor,slot:'shoulder'},'wear',780).ok)
  assert.equal(inventory.get(id).grip,0)
  assert.equal(service.inspect(actor).R,null)
  assert.equal(service.save().active.length,0)
})

test('refused owner effect transfers nothing after a valid fit',async t=>{
  const {r,body,inventory,service,step,events}=await setup(t,[{...phone,place:{anchor:'fixture',offsite:true}}])
  const pose=transport(body,defaults[0],'R')
  const transaction=()=>({actor,producer:'issuer',serial:1,minute:780,expected:{},changes:[{kind:'hold',id}]})
  assert(service.begin({...r,mode:'reach',pose,marker:.58,transaction,lens:()=>new Vector3(),effect:()=>false}).ok)
  assert(service.targets(r.token,{time:.58,pose,partRevision:1}).ok)
  step(.58)
  assert.equal(service.confirm(r.token,'contact').reason,'denied')
  assert.deepEqual(events.map(e=>e.type),['reserved','fit','interrupted','finished'])
  assert.equal(inventory.get(id).holder,null)
  assert.equal(inventory.serial('issuer'),1)
})

test('a failed arm sweep may use an alternate carry centre, never a displaced support',async t=>{
  const {r,body,service}=await setup(t)
  const floor=body.bones.ArmR.getWorldPosition(new Vector3()).y-.10
  const sweep=(_a,b,_radius,part)=>part==='arm'&&b.y<floor+.01?{part:'sleeve',fraction:.5}:undefined
  const alternate=service.plan({...r,sweep})
  assert.equal(alternate.offset,1)
  const pose=transport(body,defaults[0],'R')
  assert.equal(service.plan({...r,sweep,pose}).reason,'blocked')
  assert.equal(service.inspect(actor).R,null)
})

test('restore metadata only for the same committed placement and do not replay contact',async t=>{
  const {service,r,inventory,step}=await setup(t)
  service.begin(r);step(0);service.confirm(r.token,'carry')
  const saved=service.save()
  service.dispose()
  assert.equal(accepts({active:[{...saved.active[0],pose:[]}]}),false)
  const again=new Grips(inventory,()=>{},saved),events=[]
  again.subscribe({},e=>events.push(e.type))
  assert(again.begin({...r,token:'restore'}).ok)
  applyLayers(r.body,1);fitLayers(r.body,1);again.finish(1)
  assert(again.confirm('restore','carry').ok)
  assert(!events.includes('attach'))
  assert(again.release('restore',{actor,slot:'pocket1'},'stow',781).ok)
  again.dispose()
  const stale=new Grips(inventory,()=>{},saved)
  assert.deepEqual(stale.save().active,[])
  stale.dispose()
})

test('idle gestures and wrist helpers leave a reserved satchel hand fitted and reset only the free hand',async t=>{
  const {body,service,r}=await setup(t,[{...phone,def:profiles.satchel,place:{actor,slot:'left'}}])
  const person={body,bones:body.bones,group:body.model},hands=new Gestures()
  assert(service.begin(r).ok)
  applyLayers(body,0);fitLayers(body,0)
  const {HandL,HandR}=body.bones,solved=HandL.quaternion.toArray()
  HandR.rotation.set(.42,.19,0)
  hands.pose(person,undefined,0)
  assert.deepEqual(HandL.quaternion.toArray(),solved)
  assert.equal(HandR.rotation.x,0)
  assert.equal(HandR.rotation.y,0)
  wrist(person,false,1.49,.12)
  assert.deepEqual(HandL.quaternion.toArray(),solved)
  service.finish(0)
  assert(service.confirm(r.token,'carry').ok)
  service.cancel(r.token)
  hands.pose(person,undefined,0)
  assert.equal(HandL.rotation.x,0)
  assert.equal(HandL.rotation.y,0)
})
