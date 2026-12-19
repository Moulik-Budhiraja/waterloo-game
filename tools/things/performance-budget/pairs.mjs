import assert from 'node:assert/strict'
import {frames,memory} from './passes.mjs'
import {contribution,ownerLimits} from './ledger.mjs'

// Replay the provider's capture observations at the same tick in a fresh page.
// A provider with no public outputs still gets a boundary for each tick.
export async function paired(session,c,rows,owner,scene,share){
 const device=c.device==='desktop'?'laptop':'phone'
 const outputs=rows.map(row=>row.observations?.[owner]??null)
 const limits={...share??ownerLimits(device,scene),maximumMs:scene.maximumMs}
 const pairs=[]
 async function take(control){
   async function install(s){
     await s.page.evaluate(({owner,outputs,limits,control})=>{
       const costs=budgetMeter.costs
       const recording=costs.recordCosts(()=>limits,window.realNow)
       const adapter=control?costs.control(owner,outputs):null
       const spans=[],parity=[]
       window.pair={
         before(tick){adapter?.advance(tick)},
         after(tick){
           spans.push(recording.closeFrame()[owner]??0)
           const {p,chase,traffic,crowd}=walk
           parity.push([tick,p.x,p.y,p.z,chase.yaw,chase.pitch,__take.seed,
             crowd.selected.map(a=>[a.id,a.x,a.y,a.z,a.action,a.route?.phase]),
             traffic.visible.map(a=>[a.id,a.x,a.z,a.segment,a.s,a.velocity]),
             budgetMeter.inventory().filter(d=>d.owner!==owner)])
         },
         finish(){
           try{adapter?.finish()}finally{recording.disconnect()}
           return {spans,parity}
         }
       }
     },{owner,outputs,limits,control})
   }
   const draw=await session('draw',async s=>{
     await install(s)
     const r=await frames(s,'draw')
     const data=await s.page.evaluate(()=>pair.finish())
     return {...data,intervals:r.entries.slice(1).map((v,i)=>v-r.entries[i]),
       draws:r.rows.map(r=>[r.raw.calls,r.raw.triangles])}
   })
   const mem=await session('memory',async s=>{
     await install(s)
     return memory(s)
   })
   return {...draw,heap:mem.heap,storage:mem.graphics.peak}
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
   full.graphics=Math.max(0,full.storage-control.storage)
   pairs.push({order,full,control,exclusive:full.spans.slice(1)})
 }
 contribution(pairs)
 return pairs
}
