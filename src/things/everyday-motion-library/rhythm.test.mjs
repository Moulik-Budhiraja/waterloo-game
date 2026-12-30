import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {selectMotion,selectBatch,releaseSlots} from './rhythm.ts'
import {registerFamily,prepareMotion,resources} from './index.ts'
import {startMotion,observeMotion,updateMotion,stopMotion} from './session.ts'
import {applyLayers,fitLayers} from '../character-animation/layers.ts'
import {station} from './fixture.ts'
import {skin} from '../../../tools/things/everyday-motion-library/matrix.mjs'
import {read} from '../../../tools/things/everyday-motion-library/manifest.mjs'

const asset=read('public/assets/things/everyday-motion-library/typing/manifest.json')
registerFamily(asset)
globalThis.fetch=async url=>new Response(fs.readFileSync('public'+url))

test('age and width boundaries, disjoint eligibility, cancellation and wrap',()=>{
  for(const [i,width] of [.285,.3,.36].entries())for(const [j,months] of [215,216,779,780].entries()){
    const a=selectMotion({id:'resident',months,height:1.5,width,slot:0})
    assert.equal(a.key.split('/')[2],['youth','adult','adult','older'][j]+'-'+['narrow','regular','broad'][i]+'-a')
    a.release()
  }
  const q={id:'person',slot:127},c=new AbortController()
  assert.equal(selectMotion({...q,ages:[{min:0,max:20,age:'baby'}]}).refusal,'ineligible')
  const first=selectMotion({...q,signal:c.signal})
  const others=selectBatch([{...q,id:'two'},{...q,id:'one'}])
  assert.deepEqual(others.map(a=>[a.id,a.slot]),[['one',0],['two',1]])
  c.abort();first.release()
  assert.equal(selectMotion(q).slot,127)
  releaseSlots()
})

test('phase exactly on a marker waits for the next wrap and rate survives a long step',async()=>{
  const allocation=selectMotion({id:'p064',slot:64,ongoing:true,freePhase:true,variableRate:true})
  const body=await skin(),signal=new AbortController().signal
  const lease=await prepareMotion(allocation.key,1,signal)
  const {targets}=station(body,asset.motion.recipe,.2,1,0)
  const pose=t=>{applyLayers(body,t);fitLayers(body,t)}
  const {session}=startMotion(lease,{allocation,body,signal,pose,targets,token:'job',ready:true,eligible:true,start:0,revision:1})
  const markers=[]
  observeMotion(session,e=>{if(e.type==='marker')markers.push(e.time)})
  for(const t of [0,1.2,1.2])assert(updateMotion(session,t))
  assert.deepEqual(markers,Array.from({length:6},(_,i)=>Math.round((i+1)*200000/allocation.rate)/1e6))
  stopMotion(session,'done')
  assert(allocation.closed)
  assert.equal(resources().leases,0)
})

test('streaming releases a lease silently, retaining only the owner slot until cancellation',async()=>{
  const c=new AbortController(),signal=c.signal
  const allocation=selectMotion({id:'resident',signal,slot:31,ongoing:true,freePhase:true})
  const body=await skin()
  const lease=await prepareMotion(allocation.key,1,signal)
  const {targets}=station(body,asset.motion.recipe,.2,1,0)
  const owner={allocation,body,signal,targets,token:'job',ready:true,eligible:true,start:0,revision:1,
    pose(t){applyLayers(body,t);fitLayers(body,t)}}
  const {session}=startMotion(lease,owner)
  assert.equal(startMotion(lease,owner).refusal,'busy')
  assert(updateMotion(session,.2))
  const events=[]
  observeMotion(session,e=>events.push(e))
  stopMotion(session,'stream')
  assert.deepEqual(events,[])
  assert(lease.closed&&!allocation.closed)
  const second=selectMotion({id:'other',slot:31})
  assert.equal(second.slot,32)
  c.abort()
  assert(allocation.closed)
  const third=selectMotion({id:'new',slot:31,locked:true,ongoing:true,variableRate:true,freePhase:true})
  assert.deepEqual([third.slot,third.phase,third.rate,third.shift],[31,0,1,0])
  releaseSlots()
})
