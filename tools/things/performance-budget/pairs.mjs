import assert from 'node:assert/strict'
import {startupInit} from './startup.mjs'
import {lightingOwner,inspectMemory,inspectLightingPairs} from './owner-evidence.mjs'
import {frames,memory} from './passes.mjs'
import {stressCase} from './peaks.mjs'
import {contribution,ownerLimits} from './ledger.mjs'

// Only the descriptor knows its replay format. A diagnostic observation
// (for example the state of an inspected shop panel) is a different value.
export function recordedOutputs(rows,owner,ticks){
 assert.equal(rows.length,ticks+1,'Incomplete cost recording for '+owner)
 const outputs=[]
 for(let tick=0;tick<=ticks;tick++){
   const row=rows[tick],values=row?.observations?.['performance-budget']?.outputs
   assert.equal(row?.tick,tick,'Invalid cost boundary '+owner+' '+tick)
   assert.ok(values&&Object.hasOwn(values,owner)&&values[owner]!==undefined,'Missing cost output '+owner+' '+tick)
   outputs.push(values[owner])
 }
 return outputs
}

// Runs in the game document. Keep every ordered inventory entry at tick
// zero and on a descriptor change. Otherwise record just the exact splice
// to its active ids, or null for the same entry at the same position.
export function installPair({owner,outputs,limits,control}){
 const costs=budgetMeter.costs
 window.budgetStartup?.start()
 const recording=costs.recordCosts(()=>limits,window.realNow)
 let adapter
 try{adapter=costs.control(owner,outputs,control)}
 catch(error){recording.disconnect();throw error}
 const spans=[],parity=[],previous=[]
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
 function inventory(){
   const changes=[]
   for(const item of budgetMeter.inventory()){
     if(item.owner===owner)continue
     const index=changes.length,old=previous[index]
     if(!old||item.owner!==old.owner||item.peak!==old.peak||!same(item.cases,old.cases)||
        !same(item.resources,old.resources)||!same(item.batches,old.batches)){
       const row={...item,cases:[...item.cases],resources:[...item.resources],batches:[...item.batches],active:[...item.active]}
       changes.push(row)
       previous[index]=row
       continue
     }
     const a=old.active,b=item.active,n=Math.min(a.length,b.length)
     let at=0,end=0
     while(at<n&&a[at]===b[at])at++
     if(at===a.length&&at===b.length){changes.push(null);continue}
     while(at+end<n&&a[a.length-1-end]===b[b.length-1-end])end++
     changes.push({at,drop:a.length-at-end,insert:b.slice(at,b.length-end)})
     previous[index]={...old,active:[...b]}
   }
   previous.length=changes.length
   return changes
 }
 window.pair={
   before(tick){window.budgetStartup?.before(tick);adapter.advance(tick)},
   after(tick,stream=false){
     window.budgetStartup?.after(tick)
     spans.push(recording.closeFrame()[owner]??0)
     const {p,chase,traffic,crowd,controls}=walk
     const state=[tick,p.x,p.y,p.z,chase.yaw,chase.pitch,__take.seed,
       crowd.selected.map(a=>[a.id,a.x,a.y,a.z,a.a,a.action,a.route?.tag,a.route?.phase,a.route?.time]),
       traffic.visible.map(a=>[a.id,a.x,a.z,a.segment,a.s,a.velocity]),
       inventory(),[...controls.keys]]
     if(stream)return state
     parity.push(state)
   },
   finish(){
     try{adapter.finish()}finally{recording.disconnect()}
     return {spans,parity}
   }
 }
}

export async function paired(session,c,rows,owner,scene,share){
 const device=c.device==='desktop'?'laptop':'phone'
 const outputs=recordedOutputs(rows,owner,c.ticks)
 const limits={...share??ownerLimits(device,scene),maximumMs:scene.maximumMs}
 const pairs=[],tracked=lightingOwner(owner),recordings={}
 async function pass(mode,control,record=false){
   const init=tracked?startupInit(owner,control,recordings[mode]):undefined
   return session(mode,async s=>{
     await s.page.evaluate(installPair,{owner,outputs,limits,control})
     let result
     if(mode==='memory')result=await memory(s)
     else{
       const r=await frames(s,'draw')
       const data=await s.page.evaluate(()=>pair.finish())
       if(c.id===stressCase(owner)){
         const item=r.inventory.find(d=>d.owner===owner)
         assert.ok(item,'Missing measured owner '+owner)
         Object.assign(data,{owner,caseId:c.id,device:c.device,active:item.active})
       }
       result={...data,intervals:r.entries.slice(1).map((v,i)=>v-r.entries[i]),
         draws:r.rows.map(r=>[r.raw.calls,r.raw.triangles])}
     }
     if(tracked){
       const proof=await s.page.evaluate(ticks=>budgetStartup.finish(ticks),c.ticks)
       if(record){recordings[mode]=proof.rows;return}
       result.startup=proof
     }
     return result
   },init)
 }
 if(tracked){
   await pass('draw',false,true)
   await pass('memory',false,true)
 }
 async function take(control){
   const draw=await pass('draw',control)
   const mem=await pass('memory',control)
   const arm={...draw,heap:mem.heap,storage:mem.graphics.peak}
   if(lightingOwner(owner)){
     arm.memory=mem
     const measured=inspectMemory(owner,arm,c.ticks,control)
     if(!control)arm.graphics=measured.peak
   }
   return arm
 }
 for(const order of ['full','control','full']){
   const first=await take(order==='control'),second=await take(order==='full')
   const [full,control]=order==='full'?[first,second]:[second,first]
   assert.deepEqual(full.parity,control.parity)
   for(const [i,key] of ['calls','triangles'].entries()){
     const deltas=full.draws.map((row,tick)=>row[i]-control.draws[tick][i])
     assert.ok(deltas.every(n=>n>=0),'Control added submissions')
     full[key]=Math.max(...deltas)
   }
   if(!lightingOwner(owner))full.graphics=Math.max(0,full.storage-control.storage)
   pairs.push({order,full,control,exclusive:full.spans.slice(1)})
 }
 if(tracked){
   pairs[0].recordings=recordings
   inspectLightingPairs(owner,pairs,c.ticks)
 }
 contribution(owner,pairs)
 return pairs
}
