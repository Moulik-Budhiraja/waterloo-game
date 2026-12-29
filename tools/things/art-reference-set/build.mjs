import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {measure,sha} from '../asset-pipeline/measure.mjs'
import assert from 'node:assert/strict'

const root=resolve(process.argv[2])
const dest='public/assets/things/art-reference-set'
const tools='tools/things/art-reference-set'
const photos=JSON.parse(readFileSync(tools+'/photos.json'))
execFileSync(process.execPath,[tools+'/check-studies.mjs',root],{stdio:'inherit'})
const manifest={version:1,script:sha(readFileSync(tools+'/studies.py')),entries:[]}
mkdirSync(dest,{recursive:true})
for(const [id,source] of Object.entries(photos)){
  const spec=JSON.parse(readFileSync(root+'/first/'+id+'.json'))
  const files={}
  for(const suffix of ['','-reduced']){
    const file=id+suffix+'.glb'
    const result=await measure(spec,root+'/first',file,0)
    assert.deepEqual(result,await measure(spec,root+'/second',file,0))
    assert(Object.values(result.parts).every(p=>p.ranges.length))
    files[file]=result
    copyFileSync(root+'/first/'+file,dest+'/'+file)
  }
  assert(files[id+'-reduced.glb'].triangles<files[id+'.glb'].triangles)
  const supports=spec.parts.filter(p=>/^(foot-|pole$|post$|wall-[012]$|tyre-|sole-)/.test(p.id))
  assert(supports.length)
  for(const p of supports){
    const shape=p.shapes[0]
    assert(Math.abs(shape.center[1]-shape.size[1]/2)<=.001,p.id+' contact')
  }
  manifest.entries.push({...spec,source,files,status:'candidate'})
}
writeFileSync(dest+'/manifest.json',JSON.stringify(manifest)+'\n')
