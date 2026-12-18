// Run after replay.mjs with SHADE_TRACKS pointing to its tracks.json.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
if(!process.env.SHADE_TRACKS)throw Error('Set SHADE_TRACKS to tracks.json from replay.mjs')
const runs=JSON.parse(readFileSync(process.env.SHADE_TRACKS,'utf8'))

function length({distance},mask){
  assert.equal(mask.length,470)
  return distance.reduce((s,d,i)=>s+(mask[i]?d-(distance[i-1]??0):0),0)
}

test('Matched free-roam traces across sun, shade and January',()=>{
  for(const [label,r] of Object.entries(runs)){
    const [route,month,minute]=label.split('-')
    assert.equal(r.sun.month,+month)
    assert.equal(r.sun.day,15)
    assert.equal(r.sun.minute,+minute)
    assert.equal(r.sun.year,+month===1?2026:2025)
    assert.equal(r.points.length,470)
    const ref=runs[route+'-7-540']
    for(const [i,[x,y,z]] of r.points.entries()){
      const [a,b,c]=ref.points[i]
      assert.ok(Math.hypot(x-a,y-b,z-c)<.001,label+' tick '+i)
      if(i)assert.ok(r.distance[i]>=r.distance[i-1])
    }
  }
  assert.ok(runs['lane-1-840'].sun.altitude<30&&runs['lane-7-840'].sun.altitude>60)
})

test('Arcade rejects counting every dark sample as canopy',()=>{
  for(const minute of [540,840]){
    const r=runs['arcade-7-'+minute]
    const check=mask=>assert.ok(length(r,mask)<.5,'false tree shade under arcade')
    assert.throws(()=>check(r.masks.full),/false tree shade/)
    check(r.masks.tree)
    assert.ok(length(r,r.masks.other)>13)
  }
})

test('Isolated crowns overlap in the morning and clear the afternoon line',()=>{
  const am=runs['lane-7-540'],pm=runs['lane-7-840']
  for(const r of [am,runs['lane-7-630'],pm,runs['lane-1-840']]){
    const {full,other,tree}=r.masks
    assert.deepEqual(tree,full.map((v,i)=>v&&!other[i]))
    assert.ok(Math.abs(length(r,tree)-r.metres.tree)<.001)
    for(const id of 'ABC')assert.ok(r.masks[id].every((v,i)=>!v||tree[i]))
  }
  const {A,B,C,tree}=am.masks
  const union=A.map((v,i)=>v||B[i]||C[i])
  assert.ok(length(am,union)>8&&length(am,union)<=length(am,tree))
  assert.ok(length(am,A)+length(am,B)+length(am,C)>length(am,union)+1)
  assert.ok(length(pm,pm.masks.tree)<.5)
})
