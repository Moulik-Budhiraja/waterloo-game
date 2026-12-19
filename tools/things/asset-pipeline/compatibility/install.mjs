// Resolve against the exact installed bytes. Shared levels keep the original
// selector and skeleton, so there is no conversion or pose approximation.
import {limits} from '../../../../src/things/asset-pipeline/index.ts'
import {recipes} from '../rebuild.mjs'
import {sha} from '../measure.mjs'
import {scan} from '../catalogue.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export function compatible(files,builds){
  return files.filter(f=>builds[f.path]).map(f=>{
    const build=builds[f.path]
    assert.equal(build.shipped,f.canonical)
    const archived=build.script.endsWith('/recover.py')
    const status=archived?'missing-source':build.matches?'reproduced':'mismatch'
    const collision=[],records=[]
    if(status==='reproduced'){
      for(const [index,n] of f.nodes.entries())if(n.collision)
        collision.push({index,shapes:n.collision})
      for(const {id,near} of f.records){
        if(!near.roots.length||f.defects.length)continue
        const [tris,draws]=limits[near.budget]
        const shared=[1,2].filter(l=>near.triangles<=tris[l]&&near.draws<=draws[l])
        if(shared.length)records.push({id,roots:near.roots,shared,triangles:near.triangles,draws:near.draws})
      }
    }
    return {path:f.path,sha256:f.sha256,status,collision,records}
  })
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const inventory=scan(),builds={}
  for(const field of ['missing','duplicates','removed','errors'])assert.deepEqual(inventory[field],[])
  assert(process.argv.length>=3,'Expected audit directory')
  for(const root of process.argv.slice(2)){
    const run=JSON.parse(readFileSync(join(root,'rebuild.json')))
    for(const [path,script] of recipes){
      const row=run[path]
      assert.equal(row.script,script)
      for(const [input,digest] of Object.entries(row.inputs))
        assert.equal(sha(readFileSync(input)),digest,input)
      const matches=row.matches&&row.first.canonical===row.shipped&&row.second.canonical===row.shipped
      builds[path]={...row,matches:matches&&(builds[path]?.matches??true)}
    }
  }
  const rows=compatible(inventory.files,builds)
  assert.equal(rows.length,Object.keys(builds).length)
  writeFileSync('public/assets/things/asset-pipeline/compatibility.json',JSON.stringify({version:1,files:rows})+'\n')
  console.log(rows.filter(f=>f.records.length).map(f=>f.path),rows.flatMap(f=>f.collision).flatMap(p=>p.shapes).length)
}
