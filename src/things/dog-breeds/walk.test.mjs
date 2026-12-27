import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from '../animal-rigs-and-locomotion/service.ts'
import {kennel} from './service.ts'
import {fixture} from './fixture.ts'
import {select} from './detail.ts'
import {resolve} from './profile.ts'
import {template,fit} from './skin.ts'
import {cycle} from './stride.ts'

global.fetch=async path=>new Response(readFileSync('public'+path))
GLTFLoader.prototype.loadAsync=async function(path){
  return this.parseAsync(await (await fetch(path)).arrayBuffer(),'')
}
test('independent detail limits, retreat hysteresis and missing proof',()=>{
  assert.deepEqual([23,24,25,79,80,81].map(n=>select(n)),[2,2,1,1,1,0])
  let previous=0
  assert.deepEqual([73,72,22,21,25,81].map(n=>previous=select(n,previous)),[0,1,1,2,1,0])
  assert.equal(select(24,undefined,false),1)
  assert.equal(select(Infinity),0)
})
test('slot writer, planted feet, handler swap and stale completion',async()=>{
  const scene=new Scene()
  let type=0,open,gate=new Promise(r=>open=r)
  const f=await fixture(scene,[0,0,0],()=>({months:48,draws:{size:4,type}}),()=>gate)
  try{
    const first=await f.show(0,{wait:false})
    assert.equal(first.legacy,true)
    type=250
    gate=Promise.resolve()
    const next=await f.show(0,{slot:1})
    open()
    assert.equal(next.record.row,4)
    assert.notEqual(first.id,next.id)
    assert.equal((await f.show(0,{tag:123})).id,next.id)
    let last=f.read(),contacts=0
    for(let i=1;i<=114;i++){
      f.tick(i/120)
      const w=f.read()
      assert.equal(w.children,3)
      assert.equal(w.legacy,false)
      assert.ok(w.lead<.001&&w.hand<.001)
      for(const key of w.state.locks){
        const at=new Vector3(...w.state.sockets[key].position)
        assert.ok(Math.abs(at.y-.25)<.003)
        if(last.state.locks.includes(key)){
          assert.ok(at.distanceTo(new Vector3(...last.state.sockets[key].position))<.005)
          contacts++
        }
      }
      last=w
    }
    assert.ok(contacts>120)
    assert.equal(last.state.gait,'rest')
    assert.equal((await f.show(.95,{available:false})).owners,0)
  }finally{f.dispose()}
  assert.equal(scene.children.length,0)
})
test('phase counts both turns once and holds through rest, even after many cycles',async()=>{
  const source=await template(new AbortController().signal)
  const skin=fit(source,resolve('proof',138,{row:1,months:48,draws:{size:4}}))
  try{
    const phase=cycle(skin,{path:[[18,0],[0,0]],points:2,times:[0,18],span:18,speed:1,time:0},.3)
    assert.ok(Math.abs(phase(.7)-1)<1e-7)
    assert.equal(phase(18.3),phase(18.5))
    assert.ok(phase(19.7)>phase(18.5))
    assert.ok(Math.abs(phase(41.4*1e6+.7)-phase(41.4)*1e6-1)<1e-6)
  }finally{skin.release();source.level.release()}
})
test('authored dogs keep their identities, party admission and owner data survive handoff',async()=>{
  const solver=new PhysicsService(),animals=service(new Scene(),solver),k=kennel(animals,{mobile:true,walkers:()=>6})
  try{
    for(const [name,mass] of [['care/Fern',25],['care/Moss',8],['park/retriever',30],['park/collie',20]]){
      const id='animal:'+name
      assert.equal(k.describe(id).mass,mass)
      assert.ok(Object.isFrozen(k.describe(id)))
      assert.throws(()=>k.acquire(resolve(id),{position:[0,0,0],yaw:0}),/Existing owner/)
    }
    const place={position:[0,0,0],yaw:0,collar:true,cleanliness:()=>.82}
    const a=k.acquire(resolve('a'),place)
    await a.ready
    const b=k.acquire(resolve('b'),{...place,distanceSquared:1})
    const c=k.acquire(resolve('c'),{...place,party:true,distanceSquared:9})
    assert.equal(b.status,'capacity')
    assert.equal(c.status,'capacity')
    a.release()
    await c.ready
    assert.equal(b.status,'capacity')
    assert.equal(c.cleanliness(),.82)
    assert.ok(c.socket('lead').velocity.every(Number.isFinite))
    assert.ok(c.restBounds().max.y>0)
    c.release()
    await b.ready
    b.release()
    assert.deepEqual(k.audit(),{users:0,visible:0,pending:0})
  }finally{k.dispose();animals.dispose();solver.dispose()}
})
