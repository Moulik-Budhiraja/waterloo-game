import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Quaternion,Vector3} from 'three'
import {Bindings,cardinal,Gait,inspect,movement,readPose,readSocket,retarget,sampleBody} from './rig.ts'
import {reach} from './feet.ts'
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b)
async function student(){
  const bytes=await readFile('public/assets/student.glb')
  return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
}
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
