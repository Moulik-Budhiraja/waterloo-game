import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {forms,describe,finish} from './model.ts'
import {readAsset} from '../asset-pipeline/index.ts'
import {validate} from '../held-props-and-grips/profiles.ts'
for(const [i,f] of forms.entries())test(f+' dimensions, grips and budgets',()=>{
 const a=readAsset(JSON.parse(readFileSync('public/assets/things/sleds-and-toboggans/'+f+'/manifest.json')))
 const d=describe(a,f)
 validate(d.profile)
 assert.equal(d.mass,[850,1900,320,4990][i])
 assert.equal(d.sockets.length,i===1?4:3)
 for(const [j,c] of d.cost.entries()){
 assert(c.triangles<=[4000,1600,480][j])
 assert(c.colourDraws<=[6,4,2][j])
 assert.equal(c.shadowDraws,c.colourDraws)
 }
 for(const p of Object.values(d.profile.patches))assert(Math.abs(d.size[2]/2000-p.point[2]-.3)<=.00501)
})
test('finish allocation',()=>{
 const counts=new Map()
 for(let n=0;n<512;n++){const k=JSON.stringify(finish(n));counts.set(k,(counts.get(k)||0)+1)}
 assert.equal(counts.size,12)
 for(const [key,n] of counts)assert.equal(n,key.includes('used')?64:32)
})
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {createHash} from 'node:crypto'
for(const f of forms)test(f+' decoded geometry',async()=>{
 const dir='public/assets/things/sleds-and-toboggans/'+f+'/'
 const a=readAsset(JSON.parse(readFileSync(dir+'manifest.json')))
 for(const [i,file] of a.variants[0].outputs.entries()){
   const raw=readFileSync(dir+file)
   assert.equal(createHash('sha256').update(raw).digest('hex'),a.files[file].sha256)
   const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'')
   const bounds=new Box3().setFromObject(scene,true)
   const dims=bounds.getSize(new Vector3()).toArray()
   assert(dims.every((x,j)=>Math.abs(x-a.levels[i].bounds[j])<=.001),JSON.stringify({file,dims}))
   assert(Math.abs(bounds.min.y)<.001)
   for(const p of a.parts){
     const obj=scene.getObjectByName('part__'+p.id+'__'+p.slots[0]+'__l'+i)
     assert(obj,p.id+' '+file)
     let triangles=0
     obj.traverse(o=>{if(o.isMesh)triangles+=o.geometry.index.count/3})
     assert.equal(triangles,a.files[file].parts[p.id].triangles)
   }
 }
})
test('curl follows the collision nose and leaves the grip plane alone',()=>{
 const a=readAsset(JSON.parse(readFileSync('public/assets/things/sleds-and-toboggans/carpet/manifest.json')))
 const d=describe(a,'test')
 const rest=structuredClone(d.shapes)
 const tip=d.shapes.findIndex(s=>s.center[2]<-.46)
 const grip=structuredClone(d.profile.patches)
 d.curve(1)
 assert(d.shapes[tip].center[1]-rest[tip].center[1]>.036)
 assert.deepEqual(d.profile.patches,grip)
 d.curve(0)
 assert.deepEqual(d.shapes,rest)
 assert(d.cost[1].triangles<d.cost[0].triangles)
})
