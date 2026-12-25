import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {loadLevel} from '../asset-pipeline/index.ts'
import {applyLayers,fitLayers,resetLayers} from '../character-animation/layers.ts'
import {library} from './index.ts'
import {startMotion,observeMotion,updateMotion,stopMotion,saveMotion,restoreMotion} from './session.ts'
import {station,embrace} from './fixture.ts'
import {skin} from '../../../tools/things/everyday-motion-library/matrix.mjs'
import {read,checked} from '../../../tools/things/everyday-motion-library/manifest.mjs'
const root='public/assets/things/everyday-motion-library/'
const asset=id=>read(root+id+'/manifest.json')
globalThis.fetch=async url=>new Response(fs.readFileSync('public'+url))
test('216 checked performances, 252 tracks and every current review body',async()=>{
  const body=await skin()
  const near=(x,y)=>assert(Math.abs(x-y)<.00001,x+' expected '+y)
  let performances=0,tracks=0
  for(const name of ['hug','typing','mowing','washing','walk-text','shovelling']){
    const a=asset(name)
    const entries=await checked(a,root+name)
    performances+=a.variants.length
    tracks+=entries.length
    for(const {row,variant,compile} of entries){
      const sample=compile(body)
      const effort=sample(a.motion.recipe.effort??.2)
      const prep=sample(variant.peak).Chest
      near(2*Math.atan2(prep.y,prep.w),-.05)
      near(2*Math.atan2(effort.Head.y,effort.Head.w),variant.yaw)
      near(2*Math.atan2(effort.Head.x,effort.Head.w),name==='walk-text'?-.24:0)
      near(2*Math.atan2(effort.Chest.x,effort.Chest.w),-variant.pitch-(name==='mowing'?.08:0))
      if(name==='shovelling'){
        const peak=sample(.8).Chest
        near(2*Math.atan2(peak.y,peak.w),-.18)
      }
      assert(!row.review.approved)
      assert.equal(row.review.bodies.length,13)
      assert(row.review.bodies.every(b=>/^[0-9a-f]{64}$/.test(b.digest)))
    }
  }
  assert.equal(performances,216);assert.equal(tracks,252)
})
function driver(body,targets,token){
  return {body,targets,token,signal:new AbortController().signal,ready:true,eligible:true,revision:1,start:0,
    pose(t){
      for(const b of Object.values(body.bones))b.quaternion.identity()
      applyLayers(body,t);fitLayers(body,t);body.model.updateMatrixWorld(true)
    }}
}
test('one paired load, atomic refusal, silent restore and two releases across a stall',async()=>{
  let loads=0
  const lib=library((...args)=>{loads++;return loadLevel(...args)})
  const a=asset('hug')
  const malformed=structuredClone(a)
  malformed.motion.index.pop()
  assert.throws(()=>lib.registerFamily(malformed))
  lib.registerFamily(a)
  const [one,two]=[await skin(),await skin()]
  two.model.rotation.y=Math.PI;two.model.position.z=-.7
  const hands=[embrace(one,two,0,.2),embrace(two,one,Math.PI,.2)]
  const owner=driver(one,()=>hands[0],'one'),reply=driver(two,()=>hands[1],'two')
  async function load(){
    const [lead,lease]=await Promise.all(a.motion.index.slice(0,2).map(r=>lib.prepareMotion(r.key,r.revision,owner.signal)))
    owner.partner={lease,owner:reply}
    return lead
  }
  const lead=await load()
  assert.equal(loads,1)
  reply.eligible=false
  assert.equal(startMotion(lead,owner).refusal,'refused')
  assert(!one.listeners.size&&!two.listeners.size)
  reply.eligible=true
  const s=startMotion(lead,owner).session,events=[]
  observeMotion(s,e=>events.push(e))
  updateMotion(s,1.2)
  assert.equal(events.filter(e=>e.cause==='together').length,1)
  const saved=saveMotion(s)
  stopMotion(s,'release')
  const restored=restoreMotion(saved,await load(),owner).session
  const after=[]
  observeMotion(restored,e=>after.push(e))
  updateMotion(restored,3.25)
  for(const a of restored.tracks)assert(Math.abs(a.layer.weight-.5)<1e-9&&!a.layer.targets)
  updateMotion(restored,3.65)
  assert.deepEqual(after.filter(e=>e.type==='marker').map(e=>e.cause),['part','end'])
  assert.equal(after.filter(e=>e.type==='released').length,2)
  assert.deepEqual(lib.resources(),{leases:0,loads:0})
  assert(!one.listeners.size&&!two.listeners.size)
})
test('entry starts a fresh loop only after fit and a part swap cancels before cast',async()=>{
  const a=asset('shovelling'),lib=library()
  lib.registerFamily(a)
  const body=await skin(),r=a.motion.index[0]
  const stationFrames=station(body,a.motion.recipe,.2,1,0)
  const o=driver(body,stationFrames.targets,'snow')
  o.enter=true
  const s=startMotion(await lib.prepareMotion(r.key,r.revision,o.signal),o).session,events=[]
  observeMotion(s,e=>events.push(e))
  updateMotion(s,.1)
  assert.equal(s.layer.weight,.5)
  updateMotion(s,.2)
  assert(s.layer.confirmed)
  o.targets=t=>stationFrames.targets(t).map(a=>({...a,part:'replacement'}))
  assert(!updateMotion(s,.8))
  assert(!events.some(e=>e.type==='marker'))
  assert(!lib.resources().leases)
  resetLayers(body)
})
test('missing reply, stale generation and an interrupted exit cannot retain a partner',async()=>{
  const {prepareRoles,registerFamily,resources}=await import('./index.ts')
  const a=asset('hug')
  registerFamily(a)
  const keys=a.motion.index.slice(0,2).map(r=>r.key),rev=a.motion.recipe.revision
  const signal=new AbortController().signal
  await assert.rejects(prepareRoles([keys[0],keys[1]+'-missing'],rev,signal),/missing/)
  await assert.rejects(prepareRoles(keys,rev,signal,()=>false),/stale/)
  assert.deepEqual(resources(),{loads:0,leases:0})
  const [one,two]=[await skin(),await skin()]
  two.model.rotation.y=Math.PI;two.model.position.z=-.7
  const hands=[embrace(one,two,0,.2),embrace(two,one,Math.PI,.2)]
  const owner=driver(one,()=>hands[0],'one'),reply=driver(two,()=>hands[1],'two')
  const load=async()=>{
    const [lead,lease]=await prepareRoles(keys,rev,signal)
    owner.partner={lease,owner:reply}
    return lead
  }
  const s=startMotion(await load(),owner).session
  updateMotion(s,3.25)
  const saved=JSON.parse(JSON.stringify(saveMotion(s)))
  const pose=one.bones.ArmR.quaternion.clone()
  stopMotion(s,'release')
  const restored=restoreMotion(saved,await load(),owner).session
  assert(restored.exiting&&pose.angleTo(one.bones.ArmR.quaternion)<1e-6)
  const {revoke,returnWeight}=await import('../character-animation/layers.ts')
  revoke(two,3.26)
  assert(restored.closed)
  assert.equal(returnWeight(one)+returnWeight(two),0)
  assert.deepEqual(resources(),{leases:0,loads:0})
})
