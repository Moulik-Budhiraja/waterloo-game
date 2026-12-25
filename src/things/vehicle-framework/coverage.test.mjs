import test from 'node:test'
import assert from 'node:assert/strict'
import {exercise} from './coverage.ts'
import {layout,route,couplings,layouts} from './carrier.ts'
import {parking,byAlias,byId} from './parking.ts'
import {createVehicles} from './index.ts'
import {roadRow} from './models.ts'
import {DamageModel} from '../damage-model/model.ts'
import {Matrix4} from 'three'

test('frozen pack, every body, alias and deck',()=>{
  assert.equal(byAlias.size,6553)
  assert.equal(byId.size,6663)
  const service=createVehicles()
  for(let i=0;i<4;i++)service.define(roadRow(i))
  for(const [id,p] of byId){
    const car={...p,parking:p.alias?{key:p.alias}:undefined,matrix:new Matrix4()}
    const h=service.attach(p,'a',car)
    assert.equal(h.id,id)
    assert.equal(service.read(id).model,p.model)
    assert(service.socket(h,'actor-front-left'))
    assert(service.detach(h))
  }
})
test('200 passengers keep local support after translation',()=>{
  const f=exercise()
  assert.equal(new Set(f.ids).size,5)
  assert.deepEqual(f.models.map(r=>r.places.length),[2,2,31,1,200])
  assert.equal(f.models[1].wheels.length,6)
  assert.equal(f.models[3].passages[0].leaves,0)
  assert.deepEqual(f.board(),[...Array(200).fill(true),false])
  const before=f.train()
  f.translate()
  assert.deepEqual(f.train().occupants,before.occupants)
  assert(f.train().sections.every((x,i)=>Math.abs(x-before.sections[i]-1)<1e-9))
})
test('controller swap, stale movement, self-link, replacement and alias reuse',()=>{
  const f=exercise()
  assert(f.event(0)&&f.event(.5))
  const prior=f.car()
  assert(f.event(2.5))
  const local=f.car()
  assert.equal(local.x-prior.x,4)
  assert(!f.event(2.6)&&!f.event(2.7))
  assert.deepEqual(f.car(),local)
  assert(f.event(2.8))
  assert.deepEqual(f.car().occupants.map(o=>o.actor),['S','T'])
  assert.deepEqual(f.car().loads,[['parcel',1]])
  assert.deepEqual(f.car().failed,['lamp-low-left'])
  assert.equal(f.car().owner,prior.owner)
  assert.notEqual(f.event(2.9).owner,prior.owner)
})
test('reject orphan, duplicate wheel, overload, double hitch and loop',()=>{
  const r=layouts[0]
  assert.throws(()=>layout({...r,passages:[]}))
  assert.throws(()=>layout({...r,wheels:[...r.wheels,r.wheels[0]]}))
  assert(!route('a',r,0,'owner').secure('load',2,[1,5]))
  const c=couplings()
  assert(c.link('a','b')&&c.link('b','c'))
  assert(!c.link('c','a')&&!c.link('a','d'))
  assert(c.release('b')&&c.link('a','d'))
})
test('hatch and sport restore a changed switch without allocating untouched systems',()=>{
  for(const body of [2,3]){
    const p=parking.find(p=>p.body===body&&p.alias),damage=new DamageModel()
    damage.bindOwner('vehicle-framework')
    const s=createVehicles(damage)
    s.define(roadRow(body))
    const {id}=s.attach(p,'a',{...p,parking:{key:p.alias},matrix:new Matrix4()})
    assert.equal(s.save().units.length,0)
    assert.equal(s.apply(id,{op:'lock',rear:true,serial:1,producer:'fixture',revision:0,time:0}).status,'accepted')
    const data=s.save()
    s.dispose()
    const next=createVehicles(damage,undefined,data)
    next.define(roadRow(body))
    assert(next.read(id).condition.rear)
  }
})

import {accepts} from './persistence.ts'
test('keyless deck changes survive without granting an interaction alias',()=>{
  const p=parking.find(p=>!p.alias),damage=new DamageModel()
  damage.bindOwner('vehicle-framework')
  const s=createVehicles(damage)
  s.define(roadRow(p.body))
  const {id}=s.attach(p,'deck',{...p,matrix:new Matrix4()})
  s.apply(id,{op:'low',requested:true,supply:true,serial:1,producer:'fixture',revision:0,time:0})
  const save=s.save()
  assert(accepts(save))
  s.dispose()
  const restored=createVehicles(damage,undefined,save)
  restored.define(roadRow(p.body))
  assert.equal(restored.read(id).alias,'')
  assert(restored.read(id).condition.requested)
})

import {bindings} from './bindings.ts'
import {providers} from './providers.ts'
import {vehicleId} from './carrier.ts'
import {load} from '../../../tools/world/wishlist.mjs'
test('consumer adapters share immutable layouts and release only their own registrations',()=>{
  const road=createVehicles()
  road.define(roadRow(0))
  const fleet=providers(undefined,{},4),view=bindings(road,fleet,()=>false)
  for(const consumer of load().filter(i=>i.deps.includes('vehicle-framework'))){
    const source={provider:consumer.id,key:'test',layout:layouts[0],read:()=>({x:1,y:2,z:3,controller:'fixture'})}
    const id=vehicleId(source.provider,source.key)
    const off=view.registerSource(source)
    assert.throws(()=>view.registerSource(source))
    const clear=view.bindOwner('access',{access:(key,actor)=>key===id&&actor==='R'})
    const unload=view.bindOwner('loads',{loads:()=>[{id:'box',kg:1,secured:true}]})
    assert(view.access(id,'R','enter'))
    assert(!view.access(id,'S','enter'))
    assert.equal(view.unit(id).loads[0].kg,1)
    assert(Object.isFrozen(view.passages(id)[0]))
    clear();clear();unload()
    assert(!view.access(id,'R','enter'))
    off();off()
    assert.equal(view.unit(id),null)
  }
  assert.notEqual(fleet.identify('driver/1'),providers(undefined,{},5).identify('driver/1'))
  view.closeBindings()
})
