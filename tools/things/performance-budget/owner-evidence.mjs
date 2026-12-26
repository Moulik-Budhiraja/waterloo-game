import assert from 'node:assert/strict'
import {heapPeak} from './workers.mjs'
import {replayLighting,ambient,night} from './lighting.mjs'

// Use the actual memory of both arms, not a subtraction of worker-only
// snapshots. The control must suppress its owner before setup through drain.
export function inspectMemory(owner,arm,ticks,suppressed=false){
 assert.ok([ambient,night].includes(owner))
 const m=arm.memory
 assert.ok(m?.generation&&Array.isArray(m.disposals),'Missing raw memory evidence')
 assert.equal(m.samples.length,ticks+3)
 assert.equal(m.samples[0].tick,'ready')
 for(let i=0;i<=ticks;i++)assert.equal(m.samples[i+1].tick,i)
 assert.equal(m.samples.at(-1).tick,'drain')
 const {peak}=heapPeak(m)
 assert.equal(m.heap,peak)
 assert.equal(arm.heap,peak)
 assert.equal(arm.storage,m.graphics.peak)
 assert.ok(Number.isSafeInteger(m.bytes)&&m.bytes===peak+m.graphics.peak,'Incorrect total bytes')
 const measured=replayLighting(m.graphics).get(owner)
 if(suppressed){
   assert.equal(measured.peak,0,'Suppressed owner allocated GPU storage')
   if(owner===ambient)assert.equal(m.samples.at(-1).started,0,'Suppressed owner started a worker')
 }else{
   for(const key of owner===ambient?['substrates','field']:['pools'])
     assert.ok(measured.keys.has(key),'No full-run upload for '+key)
   if(owner===ambient)assert.ok(m.disposals.length,'Missing full-run workers')
 }
 return measured
}
export function inspectPair(owner,pair,ticks){
 const full=inspectMemory(owner,pair.full,ticks)
 inspectMemory(owner,pair.control,ticks,true)
 assert.notEqual(pair.full.memory.generation,pair.control.memory.generation)
 assert.equal(pair.full.graphics,full.peak,'Incorrect owner graphics charge')
 return full
}


export function lightingOwner(owner){return owner===ambient||owner===night}
export function inspectLightingPairs(owner,pairs,ticks,generations=new Set()){
 assert.ok(lightingOwner(owner))
 assert.equal(pairs.length,3)
 const recordings=pairs[0].recordings
 for(const mode of ['draw','memory']){
   const rows=recordings?.[mode]
   assert.ok(Array.isArray(rows)&&rows[0]?.[1]==='setup'&&rows[0]?.[2]===JSON.stringify(owner),'No startup recording')
   assert.equal(rows.filter(r=>r[1]==='settled').length,1)
   if(owner===ambient)assert.equal(rows.filter(r=>r[1]==='applied').length,1)
   for(const mark of ['before','after']){
     assert.deepEqual(rows.filter(r=>r[1]===mark).map(r=>r[0]),Array.from({length:ticks+1},(_,i)=>i))
   }
 }
 for(const pair of pairs){
   inspectPair(owner,pair,ticks)
   assert.deepEqual(pair.full.memory.parity,pair.control.memory.parity)
   assert.equal(pair.full.memory.parity.length,ticks+1)
   for(const control of [false,true]){
     const arm=control?pair.control:pair.full
     for(const [mode,proof] of [['draw',arm.startup],['memory',arm.memory.startup]]){
       assert.deepEqual(proof,{count:recordings[mode].length,owner,control})
     }
   }
   for(const arm of [pair.full,pair.control]){
     const {generation}=arm.memory
     assert.ok(typeof generation==='string'&&generation&&!generations.has(generation),'Reused memory generation')
     generations.add(generation)
   }
 }
}
