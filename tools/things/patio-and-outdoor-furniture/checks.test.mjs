import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogue,distribute,variant,models,item} from '../../../src/things/patio-and-outdoor-furniture/catalogue.ts'
import {layout,pose,set,errorRGB,selectLevel} from '../../../src/things/patio-and-outdoor-furniture/layout.ts'
import {define,fit} from '../../../src/things/furniture-asset-contract/index.ts'
import {peakCost} from '../../../src/things/asset-pipeline/index.ts'
const read=(name,f=0)=>JSON.parse(readFileSync('public/assets/things/'+item+'/'+name+'-'+f+'/manifest.json'))
const room={connected:true,route:()=>true,support:{id:'floor',ancestors:[],pose:pose(),gap:([,y])=>y},obstacles:[]}
test('complete catalogue, physical supports and rated grip pairs',()=>{
 const rows=models.flatMap(n=>[read(n),read(n,1)])
 const all=catalogue(rows)
 assert.equal(all.size,80)
 for(const def of all.values()){
   const {data:d,asset:a}=def
   assert.equal(d.roles.reduce((n,r)=>n+r.grams,0),d.dryGrams)
   assert.deepEqual(d.grips[0].rating,{size:d.size,grams:d.dryGrams})
   for(const pair of d.grips[0].operators){
     const [x,y]=pair.map(k=>a.sockets.find(s=>s.id===k).center)
     assert.equal(Math.round(Math.hypot(...x.map((n,i)=>n-y[i]))*1000),d.grips[0].operators.length===1?450:360)
   }
   const peak=peakCost(a,d.variant)
   assert(peak.triangles<=672000&&peak.colourDraws<=896&&!peak.uniqueTextureBytes)
   if(d.variant!=='finish-0')continue
   const check=gap=>fit(def,pose(),{...room,instance:'test',required:d.points.map(p=>p.id),support:{...room.support,gap:([x,,z])=>{
     const [u,,v]=a.sockets.find(s=>s.id===d.bearings[0]).center
     return x===u&&z===v?gap:0
   }}})
   assert(check(.001).ok,def.key);assert(!check(.002).ok)
 }
 assert.throws(()=>catalogue([rows[0],rows[0]]),/Duplicate/)
})
test('hinge front corner reaches farther than either endpoint',()=>{
 const {asset,data}=read('gas')
 for(const sockets of [asset.sockets,...data.levels]){
   const box=sockets.find(s=>s.id==='sweep')
   box.center[1]=1.15;box.size[1]=.54
 }
 assert.match(define(asset,data).errors[0].path,/sweep/)
})
test('dry stock apportionment, palette boundaries, strict pixel tolerance',()=>{
 assert.deepEqual([...distribute({b:{volume:1},a:{volume:1}},4200).values()],[2100,2100])
 assert.throws(()=>distribute({a:{volume:0}},2))
 assert.throws(()=>distribute({a:{volume:1},b:{volume:1}},1))
 assert.deepEqual(variant(59,24),[0,0]);assert.deepEqual(variant(60,75),[1,3])
 assert.equal(selectLevel([0,1,errorRGB(Uint8Array.of(0,0,0,255),Uint8Array.of(0,2,0,255))]),1)
})
for(const name of ['pair','family'])test(name+' side entries, tangent and penetrating cube',()=>{
 const pieces=set(read(name),read('sling')),table=pieces[0].definition.data
 assert.equal(table.slots.length,pieces.length-1)
 const [w,h]=table.size
 for(const move of [null,0,1,null]){
   const obstacles=move===null?[]:[{id:'cube',kind:'solid',type:'box',size:[1,1,1],...pose((w-move*2)/2000+.5,h/1000,0)}]
   const results=layout(pieces,{...room,obstacles})
   assert.equal(results.every(r=>r.ok),move!==1,JSON.stringify(results.map(r=>r.blocking.slice(0,3))))
   if(move!==1)for(const r of results.slice(1))assert(r.points[0].entry.some(k=>/east|west/.test(k)))
 }
 assert(!layout(pieces,{...room,route:()=>false})[1].ok)
})
test('all exported levels bind every named part and retain the envelope',async t=>{
 const {loadLevel}=await import('../../../src/things/asset-pipeline/index.ts')
 t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
 for(const name of models)for(const form of [0,1]){
   const {asset}=read(name,form)
   for(const level of [0,1,2]){
     const lease=await loadLevel(asset,'finish-0',level,new AbortController().signal)
     assert.equal(lease.parts.size,asset.parts.length)
     lease.release()
   }
 }
})
