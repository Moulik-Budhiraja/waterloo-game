import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Quaternion,Vector3} from 'three'
import {Bindings,cardinal,Gait,inspect,movement,readPose,readSocket,recordBody,retarget,sampleBody} from './rig.ts'
import {reach} from './feet.ts'
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b)
async function student(){
  const bytes=await readFile('public/assets/student.glb')
  return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
}
test('live pose history reuses only retired internal matrices',async()=>{
  const model=await student(),pool=new Bindings(),h=pool.attach('walker',1,model,17)
  const first=sampleBody(h,0)
  recordBody(h,1)
  const scratch=h.history[1].pose.Root
  for(let i=2;i<=5;i++){
    model.position.x=i
    recordBody(h,i)
  }
  assert.equal(h.history[1].pose.Root,scratch)
  near(first.Root.elements[12],0)
  near(readPose(h,4.5).Root.elements[12],4.5)
  const frozen=sampleBody(h,5)
  model.position.x=6
  recordBody(h,5)
  near(frozen.Root.elements[12],5)
  near(readPose(h,5).Root.elements[12],6)
  recordBody(h,0)
  assert.equal(h.history.length,1)
  pool.releaseBody(h)
})
test('distance clock respects owner phase and complementary cardinal tracks',()=>{
  const gait=new Gait()
  assert.equal(gait.advance(0,1).phase,0)
  assert.equal(gait.advance(.81,1).phase,.5)
  assert.equal(gait.advance(.81,1).cycle,1)
  assert.equal(gait.advance(100,1,3.25).phase,.25)
  assert.equal(gait.advance(0,5.4).phase,.25)
  near(movement(3.85).span,2.705);near(movement(3.85).stance,.4465)
  assert.deepEqual(cardinal(Math.PI/4),[.5,.5,0,0])
  assert.deepEqual(cardinal(-Math.PI/4),[.5,0,0,.5])
})
test('translation retarget and measured limb boundaries',()=>{
  const q=new Quaternion()
  for(const length of [.2,.4,.6])near(retarget(new Vector3(.1,0,0),q,q,q,.4,length).position.x,length/4)
  assert.throws(()=>retarget(new Vector3(),q,q,q,0,1))
  for(const [d,v] of [[0,.041],[.041,.041],[.576,.576],[.6,.576]])near(reach(.31,.27,d).raw,v)
})
test('bind student, preserve palette, interpolate final pose and release',async()=>{
  const model=await student(),pool=new Bindings(),signal=new AbortController().signal
  const a=pool.bindBody('actor',1,model,37,signal)
  assert.equal(pool.bindBody('actor',1,model,37,signal),a)
  const h=await a
  assert.equal(Object.keys(h.bones).length,17)
  assert(Object.isFrozen(h.description.sockets))
  sampleBody(h,0);model.position.x=1;sampleBody(h,1)
  near(readPose(h,.5).Root.elements[12],.5)
  near(readSocket(h,'heelL').velocity.x,1)
  assert(readSocket(h,'missing').missing)
  model.getObjectByName('HandR').quaternion.set(0,0,0,0)
  assert.throws(()=>inspect(model),/rotation/)
  pool.releaseBody(h);pool.releaseBody(h)
  assert.equal(pool.active.size,0);assert.equal(h.history.length,0)
})
test('retarget keyed base without applying proposed root travel twice',async()=>{
  const {compileBase}=await import('./rig.ts')
  const pool=new Bindings(),h=await pool.bindBody('student',1,await student(),37,new AbortController().signal)
  const track={joint:'Root',bind:new Quaternion(),length:1,keys:[
    {time:0,offset:new Vector3(),rotation:new Quaternion()},
    {time:1,offset:new Vector3(2,0,0),rotation:new Quaternion(0,0,0,-1)}]}
  assert.throws(()=>compileBase(h,[track],['Head']),/missing track/)
  const sample=compileBase(h,[track],['Root'])
  near(sample(.5,0).x,1);near(h.bones.Root.position.x,0);near(h.bones.Root.quaternion.w,1)
  pool.releaseBody(h)
  assert.throws(()=>sample(1),/invalid sample/)
})
test('starting from a standing footprint never replants a trailing foot out of reach',async()=>{
  const {Person}=await import('../../people.ts')
  const {createCanvas}=await import('@napi-rs/canvas')
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const actor=new Person(await student())
    actor.body=await actor.bindings.bindBody('student',1,actor.model,37,new AbortController().signal)
    const events=[]
    for(let i=0;i<=300;i++){
      const elapsed=i/60
      actor.pose({x:0,y:0,z:-elapsed*1.62/1.1,heading:0,moving:i?1:0,running:0,grounded:true,elapsed,phase:elapsed*2*Math.PI/1.1,land:0,vy:0},()=>0)
      events.push(...actor.feet.events)
    }
    assert.deepEqual(events.filter(e=>e.type==='lost').map(e=>[e.side,e.time]),[])
    const plants=events.filter(e=>e.type==='plant')
    assert.equal(plants[0].side,'R');near(plants[0].time,.30)
    assert(plants.every((e,i)=>i===0||e.side!==plants[i-1].side))
  }finally{globalThis.document=original}
})

import {masks,playLayer,stopLayer,applyLayers,fitLayers,variation,stableSeed,previewPose,owns,pairBodies} from './layers.ts'
import {fitContact,withinFit} from './hands.ts'
import {Matrix4} from 'three'
const bind=async(id='test')=>new Bindings().bindBody(id,1,await student(),37,new AbortController().signal)
const gesture={kind:'gesture',start:0,rate:1,mask:masks.R,token:'gesture',clip:{duration:1}}
test('masked shortest arc, detached preview, unmarked interrupt and immediate hand release',async()=>{
  const h=await bind(),a=h.bones.ArmR,base=a.quaternion.clone()
  const target=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),1)
  const r={...gesture,mask:{ArmR:.5},envelope:()=>.5,clip:{duration:1,sample:()=>({ArmR:target})}}
  previewPose(h,r,.2,37)
  near(a.quaternion.angleTo(base),0)
  const l=playLayer(h,r).layer
  applyLayers(h,.2);fitLayers(h,.2)
  near(a.quaternion.angleTo(base),.25)
  assert(owns(h,'ArmR'));assert(stopLayer(l,'interrupt'));assert(!owns(h,'ArmR'))
  assert(!stopLayer(l,'interrupt'))
  a.quaternion.copy(base);applyLayers(h,.25);near(a.quaternion.angleTo(base),.125)
  a.quaternion.copy(base);applyLayers(h,.3);near(a.quaternion.angleTo(base),0)
})
test('loop end precedes next entry, no replay, invalid input never takes ownership',async()=>{
  const h=await bind(),events=[]
  h.listeners.add(e=>{if(e.type==='marker')events.push([e.cycle,e.cause])})
  for(const patch of [{rate:0},{mask:{Nose:1}},{mask:{ArmR:1.1}},{clip:{duration:NaN}},{clip:{duration:1,markers:[{time:.5},{time:.2}]}}])
    assert(!playLayer(h,{...gesture,...patch}).accepted)
  playLayer(h,{...gesture,loop:true,clip:{duration:1,markers:[{name:'in',time:0},{name:'out',time:1}]}})
  for(const t of [1,1,.2,1,2]){applyLayers(h,t);fitLayers(h,t)}
  assert.deepEqual(events,[[0,'in'],[0,'out'],[1,'in'],[1,'out'],[2,'in']])
})
test('unverified and refused approaches cannot confirm, paired reservations are atomic',async()=>{
  const a=await bind(),b=await bind('peer')
  const t={side:'R',socket:'palm',level:'ground',part:'grip',object:'door',revision:1,frame:new Matrix4()}
  assert.equal(fitContact(a,t).status,'missing')
  assert.equal(fitContact(a,{...t,sweep:()=>undefined,allowed:false}).status,'blocked')
  const r={...gesture,kind:'paired',targets:[t]}
  playLayer(b,{...gesture,kind:'physical'})
  assert(!pairBodies(a,b,[r,r]));assert(!owns(a,'ArmR'))
  assert(withinFit(.005,.05236));assert(!withinFit(.006,0));assert(!withinFit(0,.05237))
})
test('unsigned identity preserves leading zeros and independent motion controls',()=>{
  assert.notEqual(stableSeed('city','07'),stableSeed('city',7))
  assert.equal(stableSeed('city','7'),stableSeed('city',7))
  assert.deepEqual(variation(0),{gain:.88,rate:2.4,lean:-.035,phase:0})
  assert.deepEqual(variation(0xffffffff),{gain:1.12,rate:2.9,lean:.035,phase:6.25})
})
test('satchel hip bend preserves both ankle frames without another step',async()=>{
  const {Person}=await import('../../people.ts')
  const {createCanvas}=await import('@napi-rs/canvas')
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const a=new Person(await student())
    a.body=await a.bindings.bindBody('carrier',1,a.model,37,new AbortController().signal)
    const frame={x:17,y:5,z:66,heading:2.45,moving:0,running:0,grounded:true,elapsed:0,phase:0,land:0,vy:0}
    a.pose(frame,()=>5)
    const ankles=()=>['FootL','FootR'].map(n=>a.bones[n].getWorldPosition(new Vector3()))
    const before=ankles()
    for(const k of [.2,.5,1,.5,0]){
      frame.elapsed+=.1
      a.pose(frame,()=>5)
      a.bones.Hips.position.y-=.836*(1-Math.cos(1.04*k))
      a.feet.refit(a)
      ankles().forEach((p,i)=>near(p.distanceTo(before[i]),0))
      assert.equal(a.feet.events.length,0)
    }
  }finally{globalThis.document=original}
})
test('dropped socket, invalid sample and stale target end ownership immediately',async()=>{
  const {setTargets}=await import('./layers.ts')
  const h=await bind()
  const t={side:'R',socket:'wrist',level:'a',object:'object',part:'grip',revision:1,frame:new Matrix4()}
  const request={...gesture,targets:[t]}
  assert(!setTargets(playLayer(h,request).layer,[]));assert(!owns(h,'ArmR'))
  assert(!setTargets(playLayer(h,request).layer,[{...t,revision:2}]));assert(!owns(h,'ArmR'))
  const q=h.bones.ArmR.quaternion.clone()
  playLayer(h,{...gesture,clip:{duration:1,sample:()=>({ArmR:new Quaternion(0,0,0,0)})}})
  applyLayers(h,.2)
  assert(!owns(h,'ArmR'));near(h.bones.ArmR.quaternion.angleTo(q),0)
})

test('the two ankles keep distinct support normals and contacts through a turn and hip refit',async()=>{
  const {Person}=await import('../../people.ts')
  const {createCanvas}=await import('@napi-rs/canvas')
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const actor=new Person(await student())
    actor.body=await actor.bindings.bindBody('walker',1,actor.model,37,new AbortController().signal)
    const normal={L:new Vector3(.12,1,.07).normalize(),R:new Vector3(-.04,1,-.08).normalize()}
    const deck=new Matrix4()
    actor.feet.support={probe:(x,z,side)=>({part:side,level:'platform',frame:deck,revision:1,
      height:side==='L'?5.04:5,normal:normal[side]})}
    const frame={x:17,y:5,z:66,heading:2.45,moving:0,running:0,grounded:true,elapsed:0,phase:0,land:0,vy:0}
    actor.pose(frame,()=>5)
    const initial=structuredClone(actor.feet.locks)
    assert.deepEqual(Object.keys(initial),['L','R'])
    for(const turn of [.03,-.13,.2,0]){
      frame.elapsed+=.08;frame.heading=2.45+turn
      deck.makeTranslation(turn*.2,0,0)
      actor.pose(frame,()=>5)
      actor.bones.Hips.position.y-=.04
      actor.feet.refit(actor)
      for(const side of ['L','R']){
        const q=actor.bones['Foot'+side].getWorldQuaternion(new Quaternion())
        near(new Vector3(0,1,0).applyQuaternion(q).distanceTo(normal[side]),0)
      }
      assert.deepEqual(structuredClone(actor.feet.locks),initial)
      assert.deepEqual(actor.feet.events,[])
    }
  }finally{globalThis.document=original}
})
