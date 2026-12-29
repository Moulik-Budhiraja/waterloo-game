// Exercise actual Blender output through the same measurement code as a build.
// These are modelling studies, not review packets or approved references.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {measure} from '../asset-pipeline/measure.mjs'

assert(process.argv.length===3,'Usage: node tools/things/art-reference-set/check-studies.mjs NEW_OUTPUT_DIR')
const root=resolve(process.argv[2])
mkdirSync(root)
const models={
  bench:[8,8000,[2.413,.8382,.6096]],light:[8,8000,[2.183,8.11]],stop:[6,8000,[.758,2.784]],
  bay:[10,32000,[2.4,3]],sedan:[16,48000,[2.02,1.41497,4.6942]],person:[16,48000,[null,1.76]]
}
const previous=new Map()
for(const pass of ['first','second']){
  const dir=join(root,pass)
  const blender=spawnSync('blender',['-b','-t','2','--factory-startup','--python-exit-code','1','-P',
    'tools/things/art-reference-set/studies.py','--',dir],{encoding:'utf8'})
  if(blender.error)throw blender.error
  assert.equal(blender.status,0,blender.stdout+blender.stderr)
  for(const [id,[draws,triangles,bounds]] of Object.entries(models)){
    const spec=JSON.parse(readFileSync(join(dir,id+'.json')))
    const file=await measure(spec,dir,id+'.glb',0)
    assert(file.colourDraws<=draws&&file.triangles<=triangles,id+' budget')
    assert(bounds.every((v,i)=>v===null||Math.abs(file.dimensions[i]-v)<=.002),id+' size')
    if(id==='bench')for(const [prefix,count] of [['seat',5],['back',3],['foot',4]]){
      for(let i=0;i<count;i++){
        const key=prefix==='foot'?`foot-${i>>1}-${i%2}`:`${prefix}-${i}`
        assert(file.parts[key].ranges.length,key)
      }
    }
    if(id==='person')assert.equal(spec.joints.length,10)
    if(pass==='first')previous.set(id,{spec,file})
    else{
      assert.deepEqual({spec,file},previous.get(id),id+' clean rebuild')
      console.log(id,file.triangles,'triangles',file.colourDraws,'draws',Object.keys(file.parts).length,'parts')
    }
  }
}
