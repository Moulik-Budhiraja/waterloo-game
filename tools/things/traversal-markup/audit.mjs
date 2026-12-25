import {readFileSync,readdirSync,writeFileSync,mkdirSync,copyFileSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readCompatibility,readAsset,partsFor,shapesFor,socketsFor} from '../../../src/things/asset-pipeline/index.ts'
import {dirname,join} from 'node:path'
import {readFamily} from '../placement-data/cli.mjs'
import {external} from './marks.mjs'
const read=p=>JSON.parse(readFileSync(p))
const sha=b=>createHash('sha256').update(b).digest('hex')
const families={
  blocks:r=>[r.kind,r.id,r.levels,r.city?.style??null],
  trees:r=>['vegetation',r[3],r[2]],
  props:r=>[r[2],r[3]],
  streets:r=>[r.type,r.surface,r.w],
  areas:r=>[r.type,r.surface]
}
const scan=root=>readdirSync(root,{recursive:true}).filter(p=>/\.glb$/i.test(p)).sort()
function reconcile(expected,actual){
  const a=new Set(actual),b=new Set(expected)
  assert.equal(a.size,actual.length,'duplicate occurrence')
  assert.equal(b.size,expected.length,'duplicate source')
  const diff=[...actual.filter(k=>!b.has(k)),...expected.filter(k=>!a.has(k))]
  if(diff.length)throw Error('unclassified: '+diff.join(', '))
}
function rows(c,adapters){
  return Object.keys(families).flatMap(k=>{
    if(!adapters[k])throw Error('missing adapter '+k)
    return c[k].map((r,i)=>[k+'/'+(r.id??i),adapters[k](r),sha(JSON.stringify(r))])
  }).sort(([a],[b])=>a<b?-1:a>b?1:0)
}
export function audit(dir){
  const out=external(dir),base='public/assets/things/asset-pipeline/',catalogue=read(base+'compatibility.json')
  const campus=read('public/assets/campus.json'),files=scan('public')
  const expected=read('tools/things/traversal-markup/sources.json')
  reconcile(expected.files,files)
  const scratch=out+'/negative'
  mkdirSync(scratch+'/nested',{recursive:true})
  copyFileSync('public/assets/bench.glb',scratch+'/nested/new.glb')
  assert.throws(()=>reconcile(expected.files,files.concat(scan(scratch))),/unclassified: nested\/new.glb$/)
  rmSync(scratch+'/nested/new.glb')
  assert.throws(()=>rows(campus,{...families,streets:null}),/missing adapter streets/)
  reconcile(expected.files,files.concat(scan(scratch)))
  const records=rows(campus,families)
  reconcile(Object.keys(families).flatMap(k=>campus[k].map((r,i)=>k+'/'+(r.id??i))),records.map(r=>r[0]))
  assert.equal(sha(JSON.stringify(records)),expected.map,'map revision')
  const legacy=new Map(catalogue.files.map(f=>[f.path,f]))
  const assets=files.map(path=>{
    const bytes=readFileSync('public/'+path),digest=sha(bytes)
    assert.equal(bytes.toString('ascii',0,4),'glTF')
    const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
    const old=legacy.get(path),owner=old?'legacy':path.split('/')[2]
    if(old)assert.equal(digest,old.sha256,path)
    const verified=old?.status==='reproduced'?readCompatibility(catalogue,path,digest):null
    const reason=({ 'sign-face-generator':'graphic','room-plates':'graphic','food-and-drink-items':'portable',
      'held-props-and-grips':'portable','sports-equipment-physics':'portable'})[owner]??
      (gltf.skins?.length?'articulated':owner==='asset-pipeline'?'court profile':'requires owner fit')
    return {path,owner,digest,reason,selectors:verified?.records.map(r=>r.id)??[],
      nodes:gltf.nodes.map((n,i)=>[i,n.name??null,n.mesh??null,n.skin??null])}
  })
  reconcile([...legacy.keys()],assets.filter(a=>a.owner==='legacy').map(a=>a.path))
  const replacements=['court-bench','court-bench-light'].map(model=>{
    const asset=readAsset(read(base+model+'/manifest.json'))
    return [model,[{}, {timber:false},{present:false}].map(state=>partsFor(asset,{instance:'audit',...state}).map(p=>p.id))]
  })
  const manifests=[],outputs=new Map(),index=new Map(assets.map(a=>[a.path,a]))
  const terrain=readdirSync('public/assets/things/ground-surfaces').filter(k=>k.endsWith('.bin')).map(k=>k.slice(0,-4))
  reconcile(campus.tiles,terrain)
  const pages=read('public/assets/things/ground-surfaces/manifest.json').pages
  reconcile(campus.tiles,Object.keys(pages))
  for(const tile of terrain){
    const bytes=readFileSync('public/assets/things/ground-surfaces/'+tile+'.bin')
    assert.equal('sha256-'+createHash('sha256').update(bytes).digest('base64'),pages[tile],tile)
  }
  for(const path of readdirSync('public/assets/things',{recursive:true}).sort()){
    if(!path.endsWith('/manifest.json')||path.includes('/placements/'))continue
    const raw=read('public/assets/things/'+path)
    if(!raw.variants)continue
    const asset=readAsset(raw)
    for(const variant of asset.variants)for(const output of variant.outputs){
      const key=join('assets/things',dirname(path),output)
      assert(!outputs.has(key),'duplicate output '+key)
      assert.equal(index.get(key)?.digest,asset.files[output].sha256,key)
      outputs.set(key,path)
    }
    const states=[{},...asset.parts.map(p=>({removed:[p.id]})),{present:false}].map(change=>{
      const state={instance:path,...change}
      return {change,parts:partsFor(asset,state).map(p=>p.id),shapes:shapesFor(asset,state).length,
        sockets:socketsFor(asset,state).map(q=>q.id)}
    })
    manifests.push({path,variants:asset.variants.map(v=>v.id),states})
  }
  const standalone=assets.filter(a=>!outputs.has(a.path)&&!legacy.has(a.path)).map(a=>a.path)
  const layers=[]
  for(const path of readdirSync('public/assets/things',{recursive:true}).sort()){
    const match=path.match(/^([^/]+)\/placements\/([^/]+)\/manifest.json$/)
    if(!match)continue
    const [,owner,family]=match,f=readFamily(owner,family,{audit:true})
    const keys=f.rows().map(r=>[r.id,r.city,r.variant,r.status,r.confidence,r.replaces??null,r.support])
    assert.equal(new Set(keys.map(k=>k[0])).size,keys.length)
    layers.push({owner,family,revision:f.revision,support:'unavailable until live owner fit',keys})
  }
  const summary={manifests:manifests.length,outputs:outputs.size,standalone:standalone.length,files:assets.length,legacy:legacy.size,other:assets.length-legacy.size,rows:records.length,
    layers:layers.length,placements:layers.reduce((n,l)=>n+l.keys.length,0),tiles:campus.tiles.length,
    cities:[...new Set(layers.flatMap(l=>l.keys.map(k=>k[1])))].sort()}
  writeFileSync(out+'/audit.json',JSON.stringify({summary,assets,records,replacements,manifests,standalone,layers,tiles:campus.tiles})+'\n')
  console.log(summary)
}
