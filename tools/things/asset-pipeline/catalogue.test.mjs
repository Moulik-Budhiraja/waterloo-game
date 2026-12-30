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

test('shared item exporters retain their declared authoring script and level',()=>{
  for(const [path,script] of [['teaching-lab-kit/sink','lab.py'],['tabletop-and-bar-games-equipment/dart','bar.py'],['sleds-and-toboggans/wood','build.py'],['dog-breeds/companion','build.py']]){
    const group=inventory.files.filter(f=>f.model===path)
    assert.deepEqual(group.map(f=>f.level),[0,1,2])
    for(const f of group)assert.equal(f.script,join('tools/things',path.split('/')[0],script))
  }
})

test('workshop models keep their own exporter even when an item has several',()=>{
  const files=new Map(inventory.files.map(f=>[f.path,f]))
  for(const [item,name,script] of [
    ['crafting-interface','bcbc10d9bd49','solids.py'],
    ['crafting-interface','01','outlines.py'],
    ['crafting-interface','implements','tools.py'],
    ['makerspace-equipment','bench/sedra-l0','bench.py'],
    ['makerspace-equipment','grey/grey-l2','machines.py'],
    ['laser-cutting-and-cnc','cph/cph-l1','inserts.py'],
    ['laser-cutting-and-cnc','compact/compact-l0','routers.py'],
    ['laser-cutting-and-cnc','chip','routers.py'],
    ['laser-cutting-and-cnc','acrylic','acrylic.py']
  ]){
    const file=files.get('assets/things/'+item+'/'+name+'.glb')
    assert.equal(file.kind,'item')
    assert.equal(file.script,join('tools/things',item,script))
  }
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

import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,cpSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {compatible} from './compatibility/install.mjs'
import {sha,unpack} from './measure.mjs'
test('the companion still requires every unprefixed bone to be declared',()=>{
  const dir='public/assets/things/dog-breeds/companion/'
  const asset=JSON.parse(readFileSync(dir+'manifest.json'))
  const bytes=readFileSync(dir+'companion-l0.glb')
  assert.throws(()=>unpack(bytes,false,{...asset,joints:asset.joints.filter(j=>j.id!=='root')}),/unbound bone.*root/)
  assert.throws(()=>unpack(bytes,false,{...asset,model:'other'}),/unbound bone.*root/)
})
test('installed hulls and byte-sharing levels remain tied to their validated source',()=>{
  const rows=JSON.parse(readFileSync('public/assets/things/asset-pipeline/compatibility.json')).files
  const builds={}
  const files=inventory.files.filter(f=>f.kind==='legacy')
  assert.equal(files.length,rows.length)
  for(const [i,f] of files.entries()){
    assert.equal(rows[i].sha256,f.sha256)
    builds[f.path]={script:f.script,shipped:f.canonical,matches:rows[i].status==='reproduced'}
  }
  assert.deepEqual(JSON.parse(JSON.stringify(compatible(files,builds))),rows)
  assert.deepEqual(rows.filter(f=>f.status!=='reproduced').map(f=>f.path),[])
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
  for(const status of ['mismatch','missing-source']){
    assert.throws(()=>readCompatibility({version:1,files:[{...f,status}]},f.path,f.sha256),/unverified source/)
  }
  f.collision.push(f.collision[0])
  assert.throws(()=>readCompatibility(data,f.path,f.sha256),/collision owner/)
})
test('a newly published model is owned by its build and stays out of the legacy set',t=>{
  const root=mkdtempSync(join(tmpdir(),'catalogue-')),tools=join(root,'tools')
  t.after(()=>rmSync(root,{recursive:true}))
  const base='public/assets/things/',from=base+'asset-pipeline/court-bench'
  const folder=key=>join(root,base,key),source=key=>join(tools,key)
  function publish(key,script){
    cpSync(from,folder(key),{recursive:true})
    const [item,model]=key.split('/'),path=join(folder(key),'manifest.json')
    writeFileSync(path,JSON.stringify({...JSON.parse(readFileSync(path)),item,model}))
    mkdirSync(join(source(script),'..'),{recursive:true})
    writeFileSync(source(script),'')
  }
  publish('street/far-bench','street/far-bench/build.py')
  publish('street/stool','street/build.mjs')
  const look=()=>scan(join(root,'public'),undefined,tools)
  const paths=['far-bench','stool'].map(m=>[0,1,2].map(i=>'assets/things/street/'+m+'/yellow-l'+i+'.glb'))
  let r=look()
  const legacy=r.removed
  assert.equal(legacy.filter(p=>p.startsWith('assets/things/street')).length,0)
  for(const k of ['missing','duplicates','errors'])assert.deepEqual(r[k],[])
  assert.deepEqual(r.files.map(f=>[f.path,f.kind,f.model,f.level,f.script]),[
    ...paths[0].map((p,i)=>[p,'published','street/far-bench',i,source('street/far-bench/build.py')]),
    ...paths[1].map((p,i)=>[p,'published','street/stool',i,source('street/build.mjs')])])
  for(const f of r.files){assert.deepEqual(f.defects,[]);assert.equal(f.records.length,1)}
  // Its level decides the budget, so the full model fails as a far level.
  cpSync(join(folder('street/stool'),'yellow-l0.glb'),join(folder('street/stool'),'yellow-l2.glb'))
  r=look()
  assert.deepEqual(r.files.at(-1).defects.map(d=>d.field??d.reason),['triangles','draws','Differs from its manifest'])
  cpSync(join(from,'yellow-l0.glb'),join(folder('street/stool'),'extra.glb'))
  rmSync(join(folder('street/stool'),'yellow-l2.glb'))
  r=look()
  assert.deepEqual(r.missing,['assets/things/street/stool/extra.glb'])
  assert.deepEqual(r.removed.filter(p=>!legacy.includes(p)),[paths[1][2]])
  rmSync(source('street/far-bench/build.py'));rmSync(source('street/build.mjs'))
  r=look()
  assert.equal(r.missing.length,r.paths.length)
  assert.deepEqual(r.errors.map(e=>e.error),['Missing build script','Missing build script'])
})
