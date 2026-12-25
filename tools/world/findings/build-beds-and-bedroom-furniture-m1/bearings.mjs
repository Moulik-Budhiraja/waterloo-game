// Run after case 3 with its output directory. Distinguish support reported
// by the pose solver from the detached fixture's logical occupation events.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const records=JSON.parse(readFileSync(join(process.argv[2],'observations.json')))
const gaps=[]
let count=0
for(const [key,row] of Object.entries(records)){
  if(!row.markers||!/-([12]990|2440|3290)$/.test(key))continue
  assert(!row.markers.some(m=>m.type==='missed'),key)
  for(const actor of row.actors){
    const sample=row.samples[actor]
    assert(sample?.gaps.length,key)
    assert(row.markers.some(m=>m.token===actor&&m.type==='supported'&&m.time===row.time),key)
    assert(sample.gaps.every(x=>Number.isFinite(x)&&x>=-.002&&x<=.005),key)
    gaps.push(...sample.gaps)
    count++
  }
}
assert.equal(count,101)
console.log({count,patches:gaps.length,min:Math.min(...gaps),max:Math.max(...gaps)})
