import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from '../animal-rigs-and-locomotion/service.ts'
import {resolve,replay} from './profile.ts'
import {fit,template} from './skin.ts'
import {kennel} from './service.ts'
import {coverage} from '../../../tools/things/dog-breeds/coverage.mjs'

global.fetch=async path=>new Response(readFileSync('public'+path))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b)
const rescue={kind:'unknown',parents:[12,13,16,20].map(row=>({row,parts:1})),months:48,
  draws:{ear:0,split:0,face:2,'sock/l':0,'sock/r':1,pattern:3,size:4}}
const json=value=>JSON.parse(JSON.stringify(value))
test('all coverage tickets, pairs and normalized shares',()=>{
  const result=coverage()
  assert.equal(result.pairs,780)
  assert.equal(result.shares,7020)
  for(let n=0;n<250;n++){
    const d=resolve('café/'+n,n,{largeRescue:true,months:48})
    assert.ok(!d.known&&d.mass>=21&&d.scale>=1&&d.scale<=1.04)
    assert.deepEqual(replay(json(d)),d)
    const ambient=resolve('犬/'+n,n)
    assert.deepEqual(replay(json(ambient)),ambient)
    assert.equal(replay(ambient,96).band,'senior')
  }
  for(const bad of [{row:41},{months:-1},{months:1.5},{mass:0},{parents:[]},{parents:[{row:1,parts:0},{row:2,parts:1}]},
    {parents:[{row:1,parts:1},{row:1,parts:1}]},{draws:{size:9}}])assert.throws(()=>resolve('invalid',138,bad))
})
test('all rest fits, juvenile proportions and independent sides',async()=>{
  const source=await template(new AbortController().signal)
  for(let row=1;row<=40;row++)for(const months of [6,48,120]){
    const d=resolve('proof',138,{row,months,draws:{size:4,poodle:0}}),s=fit(source,d)
    const bounds=s.bounds()
    assert.ok(bounds.min.y>=-.0001&&bounds.max.y>d.H)
    near(s.bone('head').getWorldPosition(new Vector3()).y,1.24*d.H)
    near(s.bone('jaw').getWorldPosition(new Vector3()).z,d.B/2+.34*d.H+.475*d.K+d.M)
    for(const leg of s.legs){
      near(Math.abs(leg.offset.z),d.B/2)
      near(Math.abs(leg.offset.x),.35*d.W)
      near(leg.reach,1.22*d.H)
    }
    for(const side of ['l','r']){
      assert.equal(new Set(d.silver.muzzle[side]).size,months===120?65:0)
      assert.equal(new Set(d.silver.brow[side]).size,months===120?30:0)
    }
    s.release()
  }
  for(const [row,months,size,H,mass] of [[15,6,0,.1248,.7077888],[27,120,8,.832,73.11616]]){
    const d=resolve('proof',138,{row,months,draws:{size}})
    near(d.H,H)
    near(d.mass,mass)
  }
  const d=resolve('proof',138,rescue)
  near(d.H,.445)
  assert.deepEqual(d.ears,{l:'point',r:'spaniel'})
  assert.deepEqual(d.socks,{l:true,r:false})
  assert.equal(d.furnishings,'wire')
  assert.equal(d.pattern,'brindle')
  source.level.release()
})
test('rest-only refit, cancelled age, invalid digest and recovery on a new solver',async()=>{
  function world(){
    const solver=new PhysicsService(),scene=new Scene(),animals=service(scene,solver),k=kennel(animals)
    const deck=solver.registerBody({owner:'deck',id:'top',mode:'driven',position:[0,.2,-5.5],
      parts:[{id:'slate',shape:{kind:'box',half:[6,.05,3.5]}}]})
    const place={position:[-1,.25,-5],yaw:Math.PI/2,platform:deck.handle}
    function advance(n){for(let i=0;i<n;i++){k.update(1/120);solver.advance(1/120)}}
    function dispose(){k.dispose();deck.remove();assert.equal(solver.states().length,0);solver.dispose()}
    return {k,place,advance,dispose}
  }
  const first=world(),{k,place,advance}=first,id='proof',events=[]
  let clear=true
  k.subscribe(e=>events.push(e))
  const h=k.acquire(resolve(id,138,{...rescue,mass:19}),{...place,clearance:()=>clear})
  await h.ready
  h.rig.move([1,0,0])
  advance(30)
  k.setAge(id,6)
  k.setAge(id,96)
  assert.throws(()=>k.setAge(id,-1))
  advance(54)
  assert.equal(k.describe(id).age,'adult')
  assert.equal(k.describe(id).breed,'mixed')
  assert.ok(!('parents' in k.describe(id)))
  clear=false
  h.rig.move([0,0,0])
  advance(30)
  assert.equal(k.audit().pending,0)
  // After exactly 84 ticks the wrapped walk may have a tiny negative
  // residual. The saved phase must still pass the rig's strict validator.
  const stopped=json(k.snapshot(id))
  assert.ok(stopped.rig.phase>=0&&stopped.rig.phase<1)
  const copy=world(),loaded=copy.k.restore(stopped,copy.place)
  await loaded.ready
  near(loaded.bounds().min.y,.25)
  for(const [foot,lock] of Object.entries(stopped.rig.locks))
    loaded.read().sockets[foot].position.forEach((v,i)=>near(v,lock[i]))
  copy.dispose()
  clear=true
  advance(1)
  await k.current(id).ready
  assert.equal(k.describe(id).age,'senior')
  assert.equal(events.filter(e=>e.kind==='changed').length,1)
  const save=json(k.snapshot(id))
  near(save.rig.position[0],-.3)
  near(save.record.mass,19)
  first.dispose()
  const second=world(),bad=json(save)
  bad.record.socks.l=false
  assert.throws(()=>second.k.restore(bad,second.place))
  const r=second.k.restore(save,second.place)
  await r.ready
  second.advance(30)
  assert.deepEqual(json(second.k.snapshot(id).record),save.record)
  const stale=json(save)
  stale.rig.revision=stale.revision='companion-2/obsolete'
  await assert.rejects(second.k.restore(stale,second.place).ready)
  assert.deepEqual(json(second.k.snapshot(id).record),save.record)
  second.dispose()
})
