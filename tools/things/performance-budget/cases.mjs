import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {select,validate} from '../capture-harness/schema.mjs'
import {record,replay} from '../capture-harness/run.mjs'

export const cases=['budget-quad','budget-shops'].flatMap(id=>{
 const c=select('design/specs/performance-budget.md',id)
 return [c,validate({...c,device:'phone',viewport:[844,390]})]
})
export const name=c=>c.id+'-'+c.device
export async function evidence(c,out){
 const path=await record(c,join(out,'original'))
 const repeat=await replay(path,join(out,'repeat'))
 assert.ok(repeat.exact,repeat.comparison)
 const m=JSON.parse(readFileSync(path))
 const rows=readFileSync(join(out,'original/trace.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x))
 const quad=c.id==='budget-quad',y=quad?5.4864:7.546431
 assert.equal(rows.length,121)
 assert.equal(m.expected.stills,6)
 assert.ok(Math.abs(m.start.y-y)<=.001)
 assert.equal(m.start.level,'ground')
 for(const [tick,r] of rows.entries()){
   assert.equal(r.tick,tick)
   assert.equal(r.environment.minute,quad?780:960)
   assert.equal(r.environment.sky,c.sky)
   assert.equal(r.player.yaw,+(c.pose[2]+.036*Math.min(tick,15)).toFixed(6))
   assert.deepEqual(r.cameras.wide.at,[c.pose[0],y+6,+(c.pose[1]+9).toFixed(6)])
   assert.deepEqual(r.cameras.wide.angles,[tick===120?.2:0,.5])
 }
 return {rows,manifest:m}
}
