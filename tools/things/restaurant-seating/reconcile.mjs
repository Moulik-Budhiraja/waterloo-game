// Compare two outputs of tools/world/findings/spec-restaurant-seating/audit.mjs --routes.
// Caller discovery also includes QA, adjacent activities and unrelated studios.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const [before,after]=process.argv.slice(2).map(read)
for(const key of ['consumers','tally','closeTill','nuri','shops'])assert.deepEqual(after[key],before[key],key)
const {tally:t,closeTill:trials,nuri,callers}=after
assert.deepEqual([t.direct,t.via,t.linked,t.edges,t.extended,t.orders,t.close],[2479,0,1161,616,1409,204,0])
assert.deepEqual(trials[0].scores.filter(q=>q.hit?.rank===1&&q.priority===150).map(q=>+q.hit.error.toFixed(2)).sort((a,b)=>a-b),[83.33,94.27,95.84])
assert.equal(trials[0].winner,'Order Chicken on the Sticks')
const lunch=q=>q.scores.find(s=>s.label==='Pick up lunch')
assert.equal(lunch(trials[1]).hit,null)
assert.equal(lunch(trials[2]),undefined)
assert.equal(trials[3].winner,'Pick up lunch')
assert.deepEqual(nuri.map(p=>p.winner),['Get a drink','Read the Nuri menu'].flatMap(k=>[k,'Sit down','Uncover the stew','Order bibimbap','Get a drink']))
assert.equal(nuri[5].scores.find(q=>q.label==='Get a drink').hit,null)
const result={}
for(const [family,paths] of Object.entries(callers)){
  result[family]=paths.map(path=>{
    const owner=path.startsWith('src/')&&readFileSync(path,'utf8').includes('restaurant-seating/groups.ts')
    const unrelated=/city-gallery-studio|eng-pollock-lab|eng-physics-study/.test(path)
    return {path,disposition:owner?'adopted adapter':unrelated?'unrelated':'preserved'}
  })
}
console.log(JSON.stringify(result,null,2))
