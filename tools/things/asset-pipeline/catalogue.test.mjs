import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scan,courtTotals} from './catalogue.mjs'

const inventory=scan()
test('root cycles and court models include every reachable node once',()=>{
  for(const k of ['missing','duplicates','removed','errors'])assert.deepEqual(inventory[k],[])
  const records=path=>inventory.files.find(f=>f.path===path).records
  const ids=path=>records(path).map(r=>r.id)
  assert.deepEqual(ids('assets/campus-bench.glb'),['Backed','Backless','Table'])
  for(const model of ['bike','moto'])assert(ids('cycles.glb').includes(model))
  assert.deepEqual(courtTotals(),[67148,3536])
  assert.equal(inventory.files.reduce((n,f)=>n+f.nodes.length,0),inventory.counts.nodes)
  for(const f of inventory.files)assert.deepEqual(f.qualifiedReductions,[])
})

test('coverage and duplication are independent of the filesystem scan',()=>{
  const r=scan('public',[['cycles.glb','first'],['cycles.glb','second'],['deleted.glb','third']])
  assert.deepEqual(r.duplicates,['cycles.glb'])
  assert.deepEqual(r.removed,['deleted.glb'])
  assert.equal(r.missing.length,r.paths.length-1)
})

test('intentional open bolt bases use their authored sheet declaration',()=>{
  const files=inventory.files
  const levels=files.filter(f=>f.path.includes('/court-bench/'))
  assert.equal(levels.length,3)
  for(const f of levels)assert.deepEqual(f.defects,[])
  const original=files.find(f=>f.path==='assets/campus-bench.glb')
  assert(original.records.every(r=>r.near.bounds.length===2&&r.far.bounds.length===2))
})

import {readFileSync} from 'node:fs'
import {compatible} from './compatibility/install.mjs'
import {sha} from './measure.mjs'
test('installed hulls and byte-sharing levels remain tied to their validated source',()=>{
  const rows=JSON.parse(readFileSync('public/assets/things/asset-pipeline/compatibility.json')).files
  const builds={}
  const files=inventory.files.filter(f=>!f.path.includes('/court-bench'))
  assert.equal(files.length,rows.length)
  for(const [i,f] of files.entries()){
    assert.equal(rows[i].sha256,f.sha256)
    builds[f.path]={script:f.script,shipped:f.canonical,matches:rows[i].status==='reproduced'}
  }
  assert.deepEqual(JSON.parse(JSON.stringify(compatible(files,builds))),rows)
  assert.deepEqual(rows.filter(f=>f.status==='missing-source').map(f=>f.path),['exchange','practice','trail','watcard'].map(n=>'assets/'+n+'.glb'))
  assert(rows.some(f=>f.records.length)&&rows.some(f=>f.collision.length))
  builds[files[0].path].shipped='changed'
  assert.throws(()=>compatible(files,builds))
})
test('the lighter casting stays disabled outside the four exact matches',()=>{
  const root='public/assets/things/asset-pipeline/court-bench-light/'
  const m=JSON.parse(readFileSync(root+'manifest.json')),l=m.levels[1]
  assert.equal(l.eligible,false)
  assert.deepEqual(l.matchedViews.map(v=>v.qualifiedExtent),[254,87,97,null,9])
  assert.equal(m.files['yellow-l1.glb'].triangles,1876)
  assert.equal(m.files['yellow-l1.glb'].sha256,sha(readFileSync(root+'yellow-l1.glb')))
})

import {readCompatibility} from '../../../src/things/asset-pipeline/index.ts'
test('legacy bindings reject stale inputs, archived exports and duplicate owners',()=>{
  const data=JSON.parse(readFileSync('public/assets/things/asset-pipeline/compatibility.json'))
  for(const f of data.files){
    const read=()=>readCompatibility(data,f.path,f.sha256)
    if(f.status==='reproduced')assert.deepEqual(read(),f)
    else assert.throws(read,/unverified source/)
    assert.throws(()=>readCompatibility(data,f.path,'0'.repeat(64)),/compatibility source/)
  }
  const f=data.files.find(r=>r.collision.length)
  f.collision.push(f.collision[0])
  assert.throws(()=>readCompatibility(data,f.path,f.sha256),/collision owner/)
})
