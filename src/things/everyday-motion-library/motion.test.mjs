import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {read,checked} from '../../../tools/things/everyday-motion-library/manifest.mjs'
import {skin,matrix} from '../../../tools/things/everyday-motion-library/matrix.mjs'
import {applyLayers,fitLayers,returnWeight,resetLayers} from '../character-animation/layers.ts'
import {library,registerFamily,listMotions,prepareMotion,resources} from './index.ts'
import {selectMotion,startMotion,restoreMotion,stopMotion,observeMotion,updateMotion} from './session.ts'
import {lengths,corrupt,delayed} from './probes.ts'
import {station} from './fixture.ts'

const dir='public/assets/things/everyday-motion-library/typing'
const asset=read(dir+'/manifest.json')
const key='everyday-motion-library/typing/adult-regular-a/solo'
globalThis.fetch=async url=>new Response(fs.readFileSync('public'+url))
registerFamily(asset)

test('36 distinct preparations and fitted loops across the current inventory',async()=>{
  const entries=await checked(asset,dir)
  const report=await matrix(entries)
  assert.equal(report.table.length,36)
  for(const [i,t] of report.table.entries()){
    assert.equal(t.rows.length,report.files.length+1)
    assert.deepEqual(t.rows.map(r=>r.digest),asset.motion.index[i].review.bodies.map(b=>b.digest))
    for(const r of t.rows)assert(r.error<=.005&&r.angle<=.05236)
  }
})
test('immutable sorted registry, monotone revisions and pinned playback',async()=>{
  const lib=library()
  lib.registerFamily(asset);lib.registerFamily(asset)
  assert.equal(lib.listMotions().length,36)
  const lease=await lib.prepareMotion(key,1,new AbortController().signal)
  assert.throws(()=>lease.row.key='changed')
  const copy=structuredClone(asset)
  copy.motion.recipe.variants[0].pitch=.01
  assert.throws(()=>lib.registerFamily(copy))
  copy.motion.recipe.revision=2
  for(const row of copy.motion.index)row.revision=2
  lib.registerFamily(copy)
  assert.equal(lease.row.revision,1)
  assert.equal(lib.listMotions()[0].revision,2)
  await assert.rejects(lib.prepareMotion(key,1,new AbortController().signal),/stale/)
  lib.dispose();assert(lease.closed)
})
test('descriptors, malformed files, segment scale and coalesced abort races',async()=>{
  const selected=(months,width)=>{const a=selectMotion({id:'person',slot:0,months,width,height:1.5});a.release?.();return a.key?.split('/')[2]}
  assert.deepEqual([0,215,216,779,780].map(a=>selected(a,.3).split('-')[0]),['youth','youth','adult','adult','older'])
  assert.deepEqual([.285,.30,.36].map(w=>selected(300,w).split('-')[1]),['narrow','regular','broad'])
  assert.equal(selected(-1,.3),undefined);assert.equal(selected(1,1.5),undefined)
  assert.deepEqual(lengths(),[.05,.1,.15])
  assert.deepEqual(await corrupt(asset),['duplicate','wrist','rotation','marker','digest'])
  for(const both of [false,true]){
    const d=delayed(asset,both)
    await d.ready();d.abort();await d.restart()
    assert.deepEqual(await d.finish(),{decodes:both?2:1,current:{loads:1,leases:1},free:both?[0,1]:[0],after:{loads:0,leases:0}})
  }
})
test('a stalled owner crosses each boundary once, interruption fades and restoration stays silent',async()=>{
  const body=await skin(),signal=new AbortController().signal
  const targets=station(body,asset.motion.recipe,.2,1,0).targets
  const pose=t=>{
    for(const b of Object.values(body.bones))b.quaternion.identity()
    applyLayers(body,t);fitLayers(body,t)
  }
  const owner={body,token:'qa',ready:true,eligible:false,revision:1,pose,start:0,signal,targets}
  const lease=await prepareMotion(key,1,signal)
  assert.equal(startMotion(lease,owner).refusal,'refused')
  owner.eligible=true
  assert.equal(startMotion(lease,{...owner,targets:t=>targets(t).map(a=>({...a,sweep:undefined}))}).refusal,'invalid targets')
  const {session}=startMotion(lease,owner)
  const events=[]
  observeMotion(session,e=>events.push(e))
  for(const t of [0,.2,.4,1.2,1.2,1.25])assert(updateMotion(session,t))
  assert.deepEqual(events.filter(e=>e.type==='marker').map(e=>e.time),[.2,.4,.6,.8,1,1.2])
  assert(stopMotion(session,'stop'));assert(!stopMotion(session,'stop'))
  pose(1.3);assert(Math.abs(returnWeight(body)-.5)<1e-6)
  pose(1.35);assert.equal(returnWeight(body),0)
  const fresh=await prepareMotion(key,1,signal)
  const resumed=restoreMotion({key,revision:1,elapsed:1.2},fresh,owner).session
  const next=[]
  observeMotion(resumed,e=>next.push(e))
  updateMotion(resumed,1.2)
  assert.equal(next.length,0)
  owner.targets=t=>targets(t).map(a=>({...a,sweep:()=>.5}))
  assert(!updateMotion(resumed,1.4))
  assert(!next.some(e=>e.type==='marker'))
  assert.equal(body.listeners.size,0)
  assert.deepEqual(resources(),{leases:0,loads:0})
  resetLayers(body)
})
test('Person.pose keeps the feet under the player, accepts a fresh stroke after revocation',async()=>{
  const {createCanvas}=await import('@napi-rs/canvas')
  const {Person}=await import('../../people.ts')
  const original=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const actor=new Person((await skin()).model,0)
    const p={x:17.65,y:5.6905,z:66.7,phase:0,elapsed:0,grounded:true,moving:0,running:0,vy:0,land:0,heading:2.45}
    const pose=t=>actor.pose({...p,elapsed:t},()=>p.y)
    actor.body=actor.bindings.attach('student',1,actor.model,37)
    pose(0)
    const body=actor.body,root=actor.group.position.clone()
    const {targets,yaw,origin}=station(body,asset.motion.recipe,.2)
    const controller=new AbortController(),signal=controller.signal
    const owner={body,token:'typing',ready:true,eligible:true,revision:1,pose,start:0,signal,targets}
    const {session}=startMotion(await prepareMotion(key,1,signal),owner)
    for(let i=0;i<=12;i++)assert(updateMotion(session,i/60))
    const {Vector3}=await import('three')
    const right=actor.bones.HandR.getWorldPosition(new Vector3()).sub(origin).applyQuaternion(yaw.clone().invert())
    assert(right.distanceTo(new Vector3(.11,-.318,-.365))<.001,JSON.stringify(right))
    assert(actor.feet.locks.L&&actor.feet.locks.R)
    assert(actor.group.position.distanceTo(root)<.001)
    controller.abort()
    pose(.31)
    assert.equal(returnWeight(body),0)
    const next=new AbortController().signal
    const fresh=startMotion(await prepareMotion(key,1,next),{...owner,signal:next,start:.31}).session
    assert(updateMotion(fresh,.51))
    actor.bindings.releaseBody(body)
    assert.equal(resources().leases,0)
  }finally{globalThis.document=original}
})
