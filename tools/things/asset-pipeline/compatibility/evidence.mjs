import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readAsset,partsFor,shapesFor,socketsFor} from '../../../../src/things/asset-pipeline/index.ts'
import {validateRecord} from '../review.mjs'
import assert from 'node:assert/strict'

export async function evidence(file,candidate,dir='tools/things/asset-pipeline/compatibility'){
  const findings=[]
  for(const record of file.records){
    const location=join(dir,candidate.id,encodeURIComponent(record.id))
    const read=p=>JSON.parse(readFileSync(join(location,p)))
    const missing=['manifest.json','comparison/complete.json','replay/complete.json'].filter(name=>!existsSync(join(location,name)))
    if(missing.length){
      findings.push({id:record.id,missing})
      continue
    }
    try{
      const asset=readAsset(read('manifest.json'))
      assert.equal(asset.sourceDigest,file.sha256)
      assert.equal(asset.selector,record.id)
      for(const variant of asset.variants){
        for(const {level,sha256} of candidate.levels)assert.equal(asset.files[variant.outputs[level]].sha256,sha256)
        assert.equal(asset.files[variant.outputs[0]].sha256,file.sha256)
      }
      for(const part of asset.parts){
        const state={instance:'test',removed:[part.id]}
        for(const get of [partsFor,shapesFor,socketsFor])assert(!get(asset,state).some(p=>p.part===part.id))
      }
      const [original,replay]=await Promise.all(['comparison','replay'].map(d=>validateRecord(join(location,d,'complete.json'))))
      assert.deepEqual(original,replay)
      assert.equal(original.key,asset.item+'/'+asset.model)
      for(const v of asset.variants)for(const [level,name] of v.outputs.entries()){
        assert.equal(original.inputs['check/set/'+name],asset.files[name].sha256)
        assert(original.levels.some(l=>l.dir===v.id+'-l'+level))
      }
    }catch(e){findings.push({id:record.id,error:e.message})}
  }
  return findings
}
