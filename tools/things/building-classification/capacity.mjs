// Reproduce the two-city string-limit failure without downloading either survey.
// Run separately from unit tests: node tools/things/building-classification/capacity.mjs
import assert from 'node:assert/strict'
import {constants} from 'node:buffer'
import {pack,reader,limit} from '../placement-data/audit.mjs'
import {hash,json,snapshot} from '../placement-data/records.mjs'

// The municipal bounding-box survey found at least 101,930 disjoint footprints.
// Share the synthetic evidence in memory, but serialize it for every footprint.
const count=101930
const evidence=[{source:'survey',description:'x'.repeat(3500)}]
const audit={sources:{survey:{kind:'municipal'}},pending:[],decisions:{},
  records:Array.from({length:count},(_,i)=>({id:`building-classification/footprints/site-${i}`,evidence,aliases:[],status:'active'}))}
const first=audit.records[0]
const minimum=count*(json(first).length+json(snapshot(first,audit)).length-2)
assert(minimum>728990830 && minimum>constants.MAX_STRING_LENGTH)
const {index,parts}=pack(audit)
assert.equal(index.version,2)
const files=new Map(parts.map(p=>[p.id,p]))
let rows=0,largest=0
const published=reader(JSON.parse(json(index)),p=>{
  const bytes=files.get(p.id).text()
  largest=Math.max(largest,bytes.length)
  assert.equal(hash(bytes),p.digest)
  return JSON.parse(bytes)
})
for(const part of published.each()){
  for(const row of part.records){
    const i=Number(row.id.split('-').at(-1))
    assert.deepEqual(row,audit.records[i])
    assert.deepEqual(part.history(row),[snapshot(row,audit)])
    audit.records[i]=null // detect duplicate IDs, release checked input
    rows++
  }
}
assert.equal(rows,count)
assert(largest<limit)
console.log({rows,minimum,parts:parts.length,largest})
