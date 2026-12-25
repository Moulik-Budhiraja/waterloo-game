import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {install,room,candidate,recipe,covers,choose,mount,storeFit,item} from '../../../src/things/hobby-and-sports-gear-home/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
const f=furniture(new AbortController().signal),root='public/assets/things/'+item+'/'
const data=JSON.parse(readFileSync(root+'catalogue.json'))
const all=install(f,data)
test('construction, bounds, file integrity, bearing sign and level alignment',()=>{
  assert.equal(all.length,32)
  for(const [i,d] of all.entries()){
    for(const [file,cost] of Object.entries(d.asset.files)){
      assert.equal(createHash('sha256').update(readFileSync(root+d.asset.model+'/'+file)).digest('hex'),cost.sha256)
      assert.ok(Object.values(cost.parts).reduce((s,p)=>s+p.triangles,0)<=(d.asset.budget==='small'?2000:4000))
    }
    assert.ok(d.asset.levels[0].bounds.every((b,j)=>b*1000<=d.data.size[j]+.001))
    for(const gap of [0,1,2,-1])assert.equal(candidate(f,d,room(d,gap)).ok,gap===0||gap===1,d.key)
    const {asset,extension}=recipe(data.rows[i],data.recipe)
    extension.levels[1].find(s=>s.id===extension.points[0].targets.hand).center[0]+=.002
    assert.equal(f.define(asset,extension).ok,false)
  }
})
test('choices, loads and shelves',()=>{
  assert.equal(new Set(covers).size,24)
  assert.equal(choose([1,2],.5),2)
  const get=k=>all.find(d=>d.data.family===k)
  assert.equal(mount(get('stand'),get('guitar')),true)
  assert.equal(mount(get('stand'),get('guitar'),2099),false)
  assert.equal(storeFit(get('game'),[335,335,370],10000),true)
  assert.equal(storeFit(get('game'),[335,335,250],10000),false)
  assert.equal(get('keyboard').data.points.length,61)
})
test('pipeline decodes every construction, merges all parts and restores vertex positions',async()=>{
  const {model}=await import('../../../src/things/hobby-and-sports-gear-home/render.ts')
  const fetch=globalThis.fetch
  globalThis.fetch=async url=>new Response(readFileSync('public'+url))
  try{
    for(const d of all){
      const h=await model(d,{pack:{arrays:[]},attach:()=>()=>{}},new AbortController().signal)
      try{
        const g=h.mesh.geometry,rest=g.attributes.position.array.slice()
        assert.equal(g.index.count/3,h.cost.triangles)
        assert.equal(h.cost.colourDraws,1)
        h.pose({fraction:1,key:69,turn:.25})
        assert.ok(g.attributes.position.array.every(Number.isFinite))
        if(d.data.family==='game')assert.ok(Math.abs(g.boundingSphere.center.x+.14)<.005)
        h.pose()
        assert.ok(rest.every((v,i)=>Math.abs(v-g.attributes.position.array[i])<1e-6))
      }finally{h.release()}
    }
  }finally{globalThis.fetch=fetch}
})
