import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sha,measure} from '../asset-pipeline/measure.mjs'
import {itemExports} from '../asset-pipeline/owners.mjs'

const dir='public/assets/things/art-reference-set'
const manifest=JSON.parse(readFileSync(dir+'/manifest.json'))
const names=['bench','light','stop','bay','sedan','person']
test('six candidates, no decisions or placement data',()=>{
  assert.deepEqual(manifest.entries.map(e=>e.model),names)
  assert(manifest.entries.every(e=>e.status==='candidate'&&!e.decision&&!e.placements))
  assert.equal(manifest.script,sha(readFileSync('tools/things/art-reference-set/studies.py')))
  const paths=itemExports().filter(([p])=>p.startsWith(dir.slice(7)+'/')).map(([p])=>p)
  assert.deepEqual(paths.sort(),names.flatMap(n=>['','-reduced'].map(s=>dir.slice(7)+'/'+n+s+'.glb')).sort())
})
for(const spec of manifest.entries)test(spec.model+' joined ranges, contacts and cost',async()=>{
  const id=spec.model
  const counts=prefix=>spec.parts.filter(p=>p.id.startsWith(prefix)).length
  if(id==='bench')assert.deepEqual(['seat-','back-','bolt-','foot-'].map(counts),[5,3,15,4])
  if(id==='person')assert.deepEqual([counts('finger-'),counts('thumb-'),spec.joints.length],[8,2,10])
  if(id==='bay')assert.equal(counts('pane-'),2)
  if(id==='sedan')assert.equal(counts('tyre-'),4)
  for(const p of spec.parts){
    const [box]=p.shapes
    assert(box.size.every(x=>x>0))
    if(/^(foot-|pole$|post$|wall-[012]$|tyre-|sole-)/.test(p.id))assert(Math.abs(box.center[1]-box.size[1]/2)<=.001)
  }
  const [full,reduced]=await Promise.all(['','-reduced'].map(async suffix=>{
    const file=id+suffix+'.glb'
    const result=await measure(spec,dir,file,0)
    assert.deepEqual(result,spec.files[file])
    assert(result.colourDraws<=[8,8,6,10,16,16][names.indexOf(id)])
    assert.equal(Object.keys(result.parts).length,spec.parts.length)
    return result
  }))
  assert.deepEqual(full.dimensions,reduced.dimensions)
  assert(reduced.triangles<full.triangles)
})
