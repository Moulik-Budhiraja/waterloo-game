// From source, pass the external outputs of court cases 7, 8 and 9, in order.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {differences} from '../../../things/asset-pipeline/differences.mjs'
import {sha} from '../../../things/asset-pipeline/measure.mjs'
const [seven,eight,nine]=process.argv.slice(2)
const read=(root,name)=>JSON.parse(readFileSync(join(root,name)))
const inventory=read(seven,'catalogue.json'),builds=read(seven,'rebuild.json')
const generated=read(seven,'candidates/checked.json')
for(const field of ['duplicates','removed','missing','errors'])assert.deepEqual(inventory[field],[])
const changed=[]
for(const [path,r] of Object.entries(builds)){
  if(r.matches)continue
  const changes=r.first.canonical!==r.second.canonical?differences(seven,path,r.script):[]
  changed.push({path,script:r.script,first:r.first,second:r.second,shipped:r.shipped,
    streams:[...new Set(changes.map(c=>c.key))],affectedPrimitives:changes.length})
}
const shapeCounts=[]
for(const row of generated){
  assert(!row.error,row.error)
  const dir=join(seven,'candidates',row.id)
  assert.deepEqual(row.levels.map(l=>l.level),[1,2])
  for(const l of row.levels){
    assert.equal(l.eligible,false)
    assert.equal(sha(readFileSync(join(dir,'l'+l.level+'.glb'))),l.sha256)
  }
  const parts=read(dir,'collision.json')
  shapeCounts.push(parts.reduce((sum,p)=>sum+p.shapes.length,0))
}
for(const root of [seven,eight,nine]){
  const rows=read(root,'observations.json')
  for(const view of new Set(rows.map(r=>r.view))){
    const same=rows.filter(r=>r.view===view&&r.timber)
    assert(same.length>1)
    for(const row of same.slice(1))for(const k of ['calls','triangles','textures','pools'])assert.deepEqual(row[k],same[0][k])
  }
  for(const [start,end] of [['0-C','after-C'],['1-W','after-W']])
    assert(readFileSync(join(root,start+'.png')).equals(readFileSync(join(root,end+'.png'))))
}
const rows=read(nine,'observations.json')
assert.equal(rows[0].triangles-rows.find(r=>!r.timber).triangles,560)
const views=rows.filter(r=>[0,1,3,4,5].includes(r.t)).map(({view,calls,triangles,textures,pools})=>({view,calls,triangles,textures,instancedDraws:pools.length}))
console.log(JSON.stringify({files:inventory.paths.length,...inventory.counts,changed,unresolved:read(seven,'pending.json').length,
  flagged:inventory.files.filter(f=>f.defects.length).length,candidateLevels:2*generated.length,
  unverifiedBoxes:shapeCounts.reduce((a,b)=>a+b,0),views},null,2))

// Optional fourth argument is the paired calibration/replay directory produced
// by catalogue --calibration. Check every digest against this audit, including
// the candidates, before reporting a repeatable visual difference.
const turns=process.argv[5]
if(turns){
  const panels=read(turns,'calibration/records.json')
  assert.deepEqual(panels,read(turns,'replay/records.json'))
  const expected=new Set()
  for(const f of inventory.files){
    for(const r of f.records)for(const level of ['near','far']){
      if(!r[level].roots.length)continue
      for(const l of f.path.includes('/court-bench')?[0]:[0,1,2])
        expected.add(JSON.stringify([f.path,r.id,level,l]))
    }
  }
  const counts={turntables:panels.length,frames:panels.length*24,changed:0,identical:0}
  for(const p of panels){
    assert(expected.delete(JSON.stringify([p.path,p.id,p.level,p.candidate])))
    assert.equal(p.costs.length,24)
    const id=p.path.slice(0,-4).replaceAll('/','-')
    const source=p.candidate?generated.find(r=>r.id===id).levels[p.candidate-1]:inventory.files.find(f=>f.path===p.path)
    assert.equal(source.sha256,p.source,p.path)
    for(const pass of ['calibration','replay'])
      assert.equal(sha(readFileSync(join(turns,pass,p.file))),p.digest)
    if(p.candidate)counts[p.comparison.maximum?'changed':'identical']++
  }
  assert.equal(expected.size,0)
  console.error(counts)
}
