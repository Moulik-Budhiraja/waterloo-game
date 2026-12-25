import fs from 'node:fs'
import assert from 'node:assert/strict'
import {inventory} from '../character-animation/inventory.mjs'
import {read,sha} from './manifest.mjs'
import {validateFamily} from '../../../src/things/everyday-motion-library/index.ts'

const files=(dir,suffix)=>fs.readdirSync(dir,{recursive:true}).filter(p=>p.endsWith(suffix)).sort()
export function reconcile(recipes,assets){
  const declared=new Map(),actual=new Set(),owners=new Set()
  for(const r of recipes){
    assert(!owners.has(r.family),'duplicate family')
    owners.add(r.family)
    for(const v of r.variants)for(const role of r.roles??[r.role]){
      const key=[r.owner,r.family,v.id,role].join('/')
      assert(!declared.has(key))
      declared.set(key,r.revision)
    }
  }
  for(const asset of assets)for(const {row} of validateFamily(asset)){
    assert(!actual.has(row.key)&&declared.get(row.key)===row.revision&&row.review.bodies?.length,'orphan or unreviewed '+row.key)
    actual.add(row.key)
  }
  assert.deepEqual(actual,new Set(declared.keys()))
  return [...actual].sort()
}
export function coverage(families){
  const consumers=files('design/wishlist','.json').flatMap(path=>{
    const items=read('design/wishlist/'+path)
    return Array.isArray(items)?items.filter(x=>x.deps?.includes('everyday-motion-library')).map(x=>({path,id:x.id})):[]
  })
  const registrations=[...families.values()].sort().map(path=>path+'/recipe.json')
  const scanned=files('tools/things','/recipe.json').map(p=>'tools/things/'+p).filter(p=>{
    const r=read(p)
    return r.family&&r.bind
  })
  assert.deepEqual(registrations,scanned)
  const recipes=registrations.map(read)
  const motionPaths=files('public/assets/things','/manifest.json').map(p=>'public/assets/things/'+p).filter(p=>read(p).motion)
  // Movement owns base tracks. Verify their declarations independently
  // without treating a stride as an upper-body performance.
  const bases=[]
  const paths=motionPaths.filter(path=>{
    const asset=read(path),{recipe,index}=asset.motion
    if(index||recipe.family||!recipe.tracks)return true
    const source='tools/things/'+asset.item+'/'+asset.model+'/recipe.json'
    assert.deepEqual(recipe,read(source))
    assert.deepEqual(asset.clips.map(c=>c.id),recipe.tracks.flatMap(([name])=>['cycle','start','stop'].map(mode=>name+'-'+mode)))
    for(const [name,file] of Object.entries(asset.files)){
      const data=fs.readFileSync(path.replace(/manifest.json$/,name))
      assert.equal(sha(data),file.sha256)
    }
    bases.push({path,source,clips:asset.clips.map(c=>c.id)})
    return false
  })
  assert.deepEqual(paths,recipes.map(r=>'public/assets/things/'+r.owner+'/'+r.family+'/manifest.json').sort())
  const assets=paths.map(read),keys=reconcile(recipes,assets)
  const skins=inventory().map(f=>f.path)
  assert.deepEqual(skins,files('public','.glb').filter(p=>{
    const b=fs.readFileSync('public/'+p)
    return JSON.parse(b.subarray(20,20+b.readUInt32LE(12))).skins?.length
  }))
  const required=new Set(skins.map(path=>path.split('/').at(-1).slice(0,-4)))
  const costs=[]
  for(const asset of assets){
    const dir='public/assets/things/'+asset.item+'/'+asset.model+'/'
    for(const row of asset.motion.index){
      const reviewed=new Set(row.review.bodies.map(b=>b.name))
      for(const name of required)assert(reviewed.has(name),row.key+' missing '+name)
    }
    for(const variant of asset.variants){
      const bytes=fs.statSync(dir+variant.outputs[0]).size
      assert(bytes===asset.files[variant.outputs[0]].bytes&&bytes<=262144)
      costs.push(bytes)
    }
  }
  const bytes={count:costs.length,total:costs.reduce((a,b)=>a+b,0),largest:Math.max(...costs)}
  const pending=consumers.filter(c=>!recipes.some(r=>r.owner===c.id)).map(c=>c.id).sort()
  const hug=structuredClone(assets.find(a=>a.model==='hug'))
  hug.motion.index.pop()
  assert.throws(()=>reconcile(recipes,[...assets.filter(a=>a.model!=='hug'),hug]))
  assert.throws(()=>reconcile([...recipes,{...recipes.find(r=>r.family==='typing'),owner:'duplicate'}],assets))
  return {consumers,registrations,paths,skins,keys,pending,bytes,bases}
}
