import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from '../animal-rigs-and-locomotion/service.ts'
import {resolve} from './profile.ts'
import {fit,template} from './skin.ts'
import {kennel} from './service.ts'

global.fetch=async path=>new Response(readFileSync('public'+path))
const record=(row,poodle=0)=>resolve('proof',138,{row,draws:{size:4,pigment:0,tone:6,poodle}})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b)
const place={position:[-1,.25,-5],yaw:Math.PI/2}
test('anchors and channel boundaries',()=>{
  const spec=readFileSync('design/specs/dog-breeds.md','utf8').split('\n').filter(s=>/^\|\d+\|/.test(s))
  for(let i=1;i<=11;i++){
    const d=record(i)
    const [,,name,cm,kg,ear,tail,hair,pattern,gait]=spec[i-1].split('|')
    assert.deepEqual([d.name,d.mass,d.ears.l,d.ears.r,d.tail,d.hair,d.pattern,d.gait],[name,+kg,ear,ear,tail,hair,pattern,gait])
    assert.deepEqual([d.H,d.B,d.W,d.M,d.K],cm.split('/').map(n=>n/100))
    assert.ok(Object.isFrozen(d.spots.l))
  }
  for(const i of [4,5,7,8])near(record(5,i).H,i===4?.52:i===8?.25:.34)
  assert.throws(()=>record(0))
  assert.throws(()=>resolve('proof',138,{row:1,mass:NaN}))
  assert.throws(()=>resolve('',138,{row:1}))
  assert.equal(resolve('proof',138,{draws:{type:250}}).row,4)
})
test('independent binds, exact chain reaches and lead hardware',async()=>{
  const source=await template(new AbortController().signal)
  const lab=fit(source,record(1),true,.5)
  for(let i=1;i<=13;i++){
    const d=i<=11?record(i):record(5,i===12?5:8),s=fit(source,d)
    assert.equal(s.socket('lead'),null)
    assert.ok(lab.socket('lead').position.every(Number.isFinite))
    assert.notEqual(s.bone('head'),lab.bone('head'))
    near(s.bone('head').getWorldPosition(new Vector3()).y,1.24*d.H)
    for(const leg of s.legs){
      near(leg.offset.y,0)
      near(Math.abs(leg.offset.z),d.B/2)
      near(Math.abs(leg.offset.x),.35*d.W)
      near(leg.reach,1.22*d.H)
    }
    assert.ok(s.bounds().min.y>=-.0001)
    s.release()
  }
  lab.release()
  source.level.release()
})
test('failed replacement keeps last good skin, other IDs share only the template',async()=>{
  const solver=new PhysicsService(),scene=new Scene(),animals=service(scene,solver),controls={},k=kennel(animals,controls)
  const events=[]
  k.subscribe(e=>events.push(e))
  const a=k.acquire(record(1),place)
  assert.equal(a.ready,k.acquire(record(1),place).ready)
  const b=k.acquire(resolve('second',138,{row:6}),{...place,position:[3,.25,-5]})
  await Promise.all([a.ready,b.ready])
  assert.equal(k.audit().users,2)
  assert.equal(a.rig.look().status,'refused')
  controls.missingJaw=true
  await assert.rejects(k.acquire(record(4),place).ready,/jaw/)
  assert.equal(k.snapshot('proof').record.row,1)
  assert.equal(events.filter(e=>e.kind==='failed').length,1)
  controls.missingJaw=false
  const next=k.acquire(record(4),place)
  await next.ready
  assert.equal(a.read(),null)
  assert.equal(k.snapshot('proof').record.row,4)
  assert.equal(animals.count(),2)
  assert.equal(events.filter(e=>e.kind==='changed').length,1)
  k.dispose()
  k.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(solver.states().length,0)
  solver.dispose()
})
test('forced type, delayed cancellation and timeout leave no owners',async()=>{
  const solver=new PhysicsService(),scene=new Scene(),animals=service(scene,solver)
  let resume
  const gate=new Promise(r=>resume=r)
  const controls={beforeLoad:()=>gate},k=kennel(animals,controls),events=[]
  k.subscribe(e=>events.push(e))
  const dog=resolve('proof',138,{draws:{type:250}})
  const first=k.acquire(dog,place)
  first.release()
  await assert.rejects(first.ready)
  const second=k.acquire(dog,place)
  k.update(29.99)
  assert.equal(k.audit().pending,1)
  k.update(.01)
  await assert.rejects(second.ready)
  assert.equal(events.filter(e=>e.kind==='failed').length,1)
  controls.beforeLoad=undefined
  const fresh=k.acquire(dog,place)
  await fresh.ready
  resume()
  await Promise.resolve()
  assert.equal(animals.count(),1)
  assert.equal(events.filter(e=>e.kind==='ready').length,1)
  k.dispose()
  solver.dispose()
})
test('actual deck stance, speed boundaries, cancellation and obstruction',async()=>{
  const entries=Array.from({length:13},(_,i)=>[i<11?i+1:5,1,i===11?5:i===12?8:0])
  for(const [row,speed,size=0,variant='walk'] of [...entries,[1,1,0,'cancel'],[1,1,0,'block'],
    [1,1.5],[4,1.5],[1,1.501],[1,3],[1,3.001]]){
    const solver=new PhysicsService(),scene=new Scene(),animals=service(scene,solver),k=kennel(animals)
    const deck=solver.registerBody({owner:'deck',id:'top',mode:'driven',position:[0,.2,-5.5],
      parts:[{id:'slate',shape:{kind:'box',half:[6,.05,3.5]}}]})
    assert.ok(deck.ok)
    let fraction=variant==='block'?0:1
    const d=record(row,size),h=k.acquire(d,{...place,platform:deck.handle,accept:()=>fraction})
    await h.ready
    const events=[],stop=speed===1?84:60
    h.rig.subscribe(e=>events.push(e))
    const serial=h.rig.move([speed,0,0]).serial
    for(let tick=1;tick<=stop+30;tick++){
      solver.advance(1/120)
      const state=h.read()
      if(tick===42&&variant==='cancel')h.rig.cancel(serial)
      if(tick===42&&variant==='block'){
        near(state.position[0],-1)
        near(state.phase,0)
        fraction=1
        h.rig.move([speed,0,0])
      }
      if(tick===stop){
        if(speed>1)assert.equal(state.gait,speed<=d.walk?'walk':speed<=2*d.walk?'trot':'gallop')
        if(speed===1.5)near(state.phase,row===4?.041667:.775862)
        h.rig.move([0,0,0])
      }
      for(const [key,lock] of Object.entries(state.locks)){
        const [x,y,z]=state.sockets[key].position
        assert.ok(Math.hypot(x-lock[0],z-lock[2])<=.005)
        assert.ok(Math.abs(y-lock[1])<=.003)
      }
    }
    near(h.read().position[0],-1+(variant==='walk'?speed*stop/120:.35))
    if(row===1&&speed===1){
      // At .35 m the .58 m Lab still holds left hind (.61 H = .3538 m). Only right fore settles.
      const times=variant==='block'?[.525,.7]:variant==='cancel'?[.175,.35,.45]:[.175,.35,.525,.7]
      const contacts=events.filter(e=>e.kind==='contact')
      if(variant==='cancel')assert.deepEqual(contacts.map(e=>e.part),['lf','rh','rf'])
      times.forEach((t,i)=>near(contacts[i].time,t))
      assert.equal(events.filter(e=>e.kind==='blocked').length,variant==='block'?1:0)
      for(const event of contacts){
        const before=events[events.indexOf(event)-1]
        assert.equal(before.kind,'support')
        assert.equal(before.part,event.part)
      }
    }
    k.dispose()
    deck.remove()
    assert.equal(solver.states().length,0)
    solver.dispose()
  }
})
