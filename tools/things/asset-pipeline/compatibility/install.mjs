// Resolve against the exact installed bytes. Shared levels keep the original
// selector and skeleton, so there is no conversion or pose approximation.
import {limits} from '../../../../src/things/asset-pipeline/index.ts'
import {recipes,rebuild} from '../rebuild.mjs'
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
async function install(){
  const inventory=scan(),builds={}
  for(const field of ['missing','duplicates','removed','errors'])assert.deepEqual(inventory[field],[])
  const installed='public/assets/things/asset-pipeline/compatibility.json'
  const refresh=process.argv[2]==='--refresh'
  if(refresh){
    const [out,...paths]=process.argv.slice(3)
    assert(out&&paths.length&&paths.every(p=>recipes.has(p)),'Expected --refresh OUT LEGACY_PATH ...')
    const previous=JSON.parse(readFileSync(installed)).files
    const checks=await rebuild(out,new AbortController().signal,new Set(paths))
    const files=inventory.files.filter(f=>f.kind==='legacy')
    assert.equal(files.length,previous.length)
    const rows=files.map((f,i)=>{
      assert.equal(previous[i].path,f.path)
      const row=checks[f.path]
      if(!row){assert.equal(previous[i].sha256,f.sha256,f.path);return previous[i]}
      assert(row.matches&&row.script===f.script&&row.first.canonical===f.canonical&&row.second.canonical===f.canonical,f.path)
      for(const [input,digest] of Object.entries(row.inputs))assert.equal(sha(readFileSync(input)),digest,input)
      assert.equal(sha(readFileSync('public/'+f.path)),f.sha256,f.path)
      return compatible([f],checks)[0]
    })
    writeFileSync(installed,JSON.stringify({version:1,files:rows})+'\n')
    console.log('Verified',Object.keys(checks))
    return
  }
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
  writeFileSync(installed,JSON.stringify({version:1,files:rows})+'\n')
  console.log(rows.filter(f=>f.records.length).map(f=>f.path),rows.flatMap(f=>f.collision).flatMap(p=>p.shapes).length)
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)await install()
