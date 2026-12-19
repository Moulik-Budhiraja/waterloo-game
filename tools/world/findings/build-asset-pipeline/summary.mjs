// Run from source with the catalogue output and its paired turns directory.
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {sha} from '../../../things/asset-pipeline/measure.mjs'
const [root,turns]=process.argv.slice(2)
const json=p=>JSON.parse(readFileSync(p))
const inventory=json(join(root,'catalogue.json'))
const installed=json('public/assets/things/asset-pipeline/compatibility.json')
const rows=json(join(turns,'calibration/records.json'))
assert.deepEqual(rows,json(join(turns,'replay/records.json')))
const report={version:1,calibrationOnly:true,rig:'Three.js orthographic, 256 px, 24 angles, 15 degrees',files:[]}
for(const file of inventory.files){
  const path=file.path
  const legacy=installed.files.find(f=>f.path===path)
  const panels=rows.filter(r=>r.path===path)
  assert.equal(sha(readFileSync('public/'+path)),file.sha256)
  if(legacy)assert.equal(legacy.sha256,file.sha256)
  const records=[]
  for(const {id,near,far} of file.records){
    for(const [level,detail] of Object.entries({near,far})){
      if(!detail.roots.length)continue
      const checks=panels.filter(p=>p.id===id&&p.level===level)
      assert.deepEqual(checks.map(p=>p.candidate),legacy?[0,1,2]:[0])
      assert.equal(checks[0].source,file.sha256)
      records.push({id,level,checks:checks.map(({candidate,costs,digest,comparison,source})=>
        ({candidate,source,sheet:digest,draws:costs[0][0],triangles:costs[0][1],...comparison}))})
    }
  }
  report.files.push({path,rebuild:legacy?.status??'reproduced',issues:file.defects,
    hulls:legacy?.collision.flatMap(p=>p.shapes).length??0,records})
}
console.log(JSON.stringify(report,null,2))
