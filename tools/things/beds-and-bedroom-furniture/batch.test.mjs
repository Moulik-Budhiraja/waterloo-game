import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {roomBatch} from '../../../src/things/beds-and-bedroom-furniture/batch.ts'
import {camera,detail} from '../../../src/things/beds-and-bedroom-furniture/verification.ts'
import {mirror} from '../../../src/things/beds-and-bedroom-furniture/mirrors.ts'
import {variants,cases} from '../../../src/things/beds-and-bedroom-furniture/index.ts'

test('all automatic selections keep unqualified reductions out of normal, pane and flight views',async()=>{
 const views=['normal','wide','window',...Array.from({length:81},(_,i)=>'flight'+i)]
 let count=0
 for(const key of [...variants,...cases]){
   const path='public/assets/things/beds-and-bedroom-furniture/'+key+'/'
   const b=JSON.parse(readFileSync(path+'bed.json'))
   const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(path+'standard-l0.glb')).buffer,'')
   for(const profile of ['desktop','touch']){
     const samples=views.map(v=>detail({b,model:{scene}},camera(v),960,540,profile))
     assert(samples.every(p=>p.level===0&&p.triangles>0&&p.draws>0&&p.extent>0))
     assert(samples[3].extent>samples[43].extent);assert.deepEqual(samples[3],samples.at(-1))
     count+=samples.length
   }
 }
 assert.equal(count,5040)
})

test('mirror target survives one disposal, releases once and is fresh after teardown',()=>{
 const a=mirror(.29,1.37),b=mirror(.77,.62)
 assert.equal(a.target,b.target)
 let disposed=0;a.target.addEventListener('dispose',()=>disposed++)
 a.dispose();a.dispose();assert.equal(disposed,0)
 b.dispose();b.dispose();assert.equal(disposed,1)
 const next=mirror(.29,1.37);assert.notEqual(next.target,a.target);next.dispose()
})

test('all six L0 assemblies plus both clipped reflections fit the combined submission budget',async()=>{
 const pieces=[]
 for(const [key,dx,z] of [['bunk',1.5,0],['mirror',1.5,-2],['stand',.65,-.8]]){
   const path='public/assets/things/beds-and-bedroom-furniture/'+key+'/'
   const b=JSON.parse(readFileSync(path+'bed.json'))
   const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(path+'standard-l0.glb')).buffer,'')
   const parts=new Map(Object.keys(b.shapes).map(id=>[id,scene.getObjectByName('part__'+id+'__'+id+'__l0')]))
   for(const x of [-dx,dx])pieces.push({ticket:{model:{parts,scene},b},x,z})
 }
 for(const eye of [new Vector3(.46,2.27,6.1),new Vector3(3,2.4,4)])for(const f of [1,0,.5]){
   const batch=roomBatch(pieces,f,eye)
   assert.equal(batch.panes.length,2);assert.equal(batch.panes[0].target,batch.panes[1].target)
   const calls=batch.root.children.length*28,triangles=batch.root.children.reduce((sum,m)=>sum+m.geometry.index.count/3,0)*28
   console.log({eye:eye.x,f,calls,triangles})
   assert(batch.root.children.every(m=>m.geometry.index.count>0));assert(calls<=288&&triangles<=264000)
   batch.dispose()
 }
})
