import {gallery} from './gallery.mjs'
import {readFileSync,writeFileSync,existsSync,copyFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {sha,measure} from '../asset-pipeline/measure.mjs'
import {loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'

const [, ,mode,dir]=process.argv
assert(dir&&['packet','validate','promote'].includes(mode),'review.mjs packet|validate|promote OUT')
const root=resolve(dir),assets='public/assets/things/art-reference-set/',tools='tools/things/art-reference-set/'
const read=p=>JSON.parse(readFileSync(p))
const manifest=read(assets+'manifest.json'),results=read(root+'/game/results.json')
const ids=['bench','light','stop','bay','sedan','person']
assert.deepEqual(manifest.entries.map(e=>e.model),ids)
assert.deepEqual(results.records.map(r=>r.name),[...ids,'lit'])
assert.equal(manifest.script,sha(readFileSync(tools+'studies.py')))
assert.deepEqual(read(root+'/game/baseline.json'),{requests:[],errors:[]})
const recovery=read(root+'/game/recovery.json')
assert.equal(recovery.closed.handles,0)
assert.equal(recovery.current.ready,'stop')
assert.equal(recovery.faults.length,3)
assert(recovery.fallback.bytes<=67108860&&!recovery.fallback.compressed)
assert.deepEqual(recovery.before,recovery.after)
assert.equal(recovery.closed.allocations,0)
assert.equal(recovery.closed.failures,3)
assert(recovery.faults.every(f=>!f.allocations&&!f.handles))
assert.equal(results.control.empty.length,16)
assert.equal(results.control.positive.length,16)
assert(results.control.empty.every(([c,t])=>!c&&!t))
assert(results.control.positive.every(([c,t])=>c===2&&t===2558))
const backend=read(root+'/game/backend.json')
assert.equal(backend.width,1280)
assert.equal(backend.height,800)
assert.equal(recovery.current.handles,1)
assert(recovery.before.prompt)
const court={}
for(const name of ['close','normal','wide']){
  const {info,camera,prompt,backed,first,count}=read(root+'/game/'+name+'.json')
  assert(Math.abs(info.y-5.7115)<.001&&!info.wet&&!info.blocked)
  assert.equal(backed,4)
  assert.equal(count,40)
  assert(prompt.includes('Sit down'))
  const jpg=readFileSync(root+'/game/'+name+'.jpg')
  const frame=await loadImage(jpg)
  assert.equal(frame.width,1280)
  assert.equal(frame.height,800)
  court[name]={camera,first,count,backed,foot:info.y,jpeg:sha(jpg)}
}
const entries=[]
for(const [i,entry] of manifest.entries.entries()){
  const id=entry.model,inputs={}
  function record(path,key=path){inputs[key]=sha(readFileSync(path))}
  async function image(path){
    const file=root+'/'+path
    const image=await loadImage(readFileSync(file))
    if(path.startsWith('turns/'))assert(image.width===768&&image.height===768,path)
    if(path.startsWith('game/'))assert(image.width===1280&&image.height===800,path)
    record(file,path)
  }
  for(const path of [tools+'studies.py',tools+'turns.mjs',tools+'photos.mjs',tools+'capture.mjs',tools+'inspect.mjs','src/things/art-reference-set/probe.ts',
    'tools/things/asset-pipeline/rig.py','public/assets/things/material-library/manifest.json',
    'src/things/material-library/index.ts','src/things/material-library/shader.ts','src/things/art-reference-set/thing.ts','src/things/level-of-detail/policy.ts'])record(path)
  for(const file of read('public/assets/things/material-library/manifest.json').files){
    const name='public/assets/things/material-library/'+file.name
    record(name)
    assert.equal(inputs[name],file.sha256)
  }
  for(const file of Object.keys(entry.files)){
    assert.deepEqual(await measure(entry,assets,file,0),entry.files[file])
    record(assets+file)
    const copy=root+'/models/'+file
    if(mode==='packet'){
      mkdirSync(root+'/models',{recursive:true})
      copyFileSync(assets+file,copy)
    }
    assert.equal(sha(readFileSync(copy)),inputs[assets+file])
  }
  assert.deepEqual(entry.source,read(tools+'photos.json')[id])
  assert.equal(entry.source.sha256,sha(readFileSync(root+'/photos/'+id+'.source')))
  await image('photos/candidate-'+id+'.png')
  const observations=results.records.filter(r=>r.name===id||id==='light'&&r.name==='lit')
  for(const r of observations){
    assert.equal(r.model.digest,entry.files[id+'.glb'].sha256)
    assert.equal(r.reduced.digest,entry.files[id+'-reduced.glb'].sha256)
    assert.equal(r.fallback.digest,r.model.digest)
    assert(r.fallback.bytes<=67108860&&!r.fallback.compressed)
    assert(r.model.dimensions.every((v,j)=>Math.abs(v-entry.levels[0].bounds[j])<=.002),id+' game bounds')
    assert(Math.abs(r.model.base)<=.001)
    assert(r.model.bytes<=(r.model.compressed?16777296:67108860))
    assert.equal(r.views.length,16)
    assert.equal(r.pairs.length,8)
    assert.equal(r.edges.length,16)
    assert([...r.pairs,...r.edges].every(p=>p.max<=1&&!p.changed&&p.triangles<p.full&&
      p.selected.every(level=>level===Number(p.extent<=p.limit))))
    for(const [j,v] of r.views.entries()){
      assert.equal(v.i,j%4)
      assert.equal(v.radius,[3,12,60,240][Math.floor(j/4)])
      assert.equal(v.triangles,entry.files[id+'.glb'].triangles)
      assert.equal(v.calls,entry.files[id+'.glb'].colourDraws)
      await image('game/'+r.name+'-'+j+'.png')
    }
  }
  const turn='turns/'+id+'/'
  const bounds=read(root+'/'+turn+'bounds.json')
  assert(bounds.dimensions.every((v,j)=>Math.abs(v-entry.levels[0].bounds[j])<=.002),id+' rig bounds')
  record(root+'/'+turn+'bounds.json',turn+'bounds.json')
  const settings=read(root+'/'+turn+'settings.json')
  assert.equal(settings.engine,'Cycles CPU')
  assert.equal(settings.samples,32)
  assert.equal(settings.seed,37)
  assert(!settings.denoise&&!settings.adaptive)
  record(root+'/'+turn+'settings.json',turn+'settings.json')
  for(let j=0;j<26;j++)await image(turn+String(j).padStart(2,'0')+'.png')
  inputs.metadata=sha(JSON.stringify({entry,observations,control:results.control,recovery}))
  // Live crowd frames accompany the packet but do not define an asset version.
  const digest=sha(JSON.stringify(Object.entries(inputs).sort()))
  entries.push({id,status:'candidate',digest,compare:ids[(i+1)%6],inputs,entry,observations})
}
const digest=sha(JSON.stringify(entries.map(e=>[e.id,e.digest])))
const packet={digest,entries,approvals:[],backend,court}
const path=root+'/packet.json'
const html=gallery(packet)
if(mode==='packet'){
  writeFileSync(root+'/index.html',html)
  writeFileSync(path,JSON.stringify(packet,null,2))
}else{
  assert(existsSync(path))
  assert.deepEqual(read(path),packet)
  assert.equal(readFileSync(root+'/index.html','utf8'),html)
  if(mode==='promote')throw Error('No decisions by Moulik. All six candidates remain pending.')
}
console.log(path,digest)
