// Run with the completed probe directory. Recompute limits from raw samples and
// independently check allocation replacement by handle and subresource.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {original} from '../../../things/capture-harness/compare.mjs'
import {cases,name} from '../../../things/performance-budget/cases.mjs'
import {summary} from '../../../things/performance-budget/report.mjs'

const root=resolve(process.argv[2])
const read=(...parts)=>JSON.parse(readFileSync(join(root,...parts)))
const report=read('complete.json')
assert.ok(report.complete&&report.diagnostic&&report.check===0)
assert.equal(report.results.length,cases.length)
let intervals=0,images=0
const generations=new Set()
for(const [index,c] of cases.entries()){
 const id=name(c),item=report.results[index]
 assert.equal(item.id,id)
 for(const take of ['original','repeat']){
   const {m}=await original(join(root,id,take,'manifest.json'))
   assert.deepEqual(m.case,c)
 }
 assert.equal(read(id,'repeat','comparison.json').exact,true)
 const runs=[0,1,2].map(i=>{
   const pass=k=>read(id,k+i+'.json')
   const time=pass('time'),draw=pass('draw'),mem=pass('memory')
   intervals+=time.entries.length-1
   assert.ok(!generations.has(mem.generation))
   generations.add(mem.generation)
   const live=new Map()
   for(const [,key,old,size,,handle] of mem.graphics.events){
     assert.ok(Number.isSafeInteger(handle))
     const slot=handle+'/'+key
     assert.equal(live.get(slot)??0,old)
     live.set(slot,size)
   }
   assert.equal([...live.values()].reduce((a,b)=>a+b,0),mem.graphics.live)
   return {time,draw,mem}
 })
 const metrics=summary(c,runs)
 assert.deepEqual(JSON.parse(JSON.stringify(metrics)),item.metrics)
 assert.equal(item.views.length,6)
 for(const v of c.cameras)for(const tick of c.stills){
   const observed=item.views.find(s=>s.view===v.id&&s.tick===tick)
   assert.equal(observed.changed,0)
   assert.equal(observed.pixels,c.viewport[0]*c.viewport[1])
   images++
 }
 console.log(id,metrics.map(m=>m.metric+'='+m.value+(m.over?' over by '+m.difference:'')).join(' '))
}
assert.equal(intervals,1440)
assert.equal(images,24)
console.log({intervals,images})
