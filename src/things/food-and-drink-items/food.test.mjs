import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {families,recipes,portion,physical,legacy,fill,FoodItems} from './index.ts'
import {Generation} from './generation.ts'
import {validate} from './model.ts'
import {readAsset,costFor} from '../asset-pipeline/index.ts'
import {validate as validateGrip} from '../held-props-and-grips/profiles.ts'
import {profile} from './grip.ts'

test('definitions, disclosure and stable legacy keys',()=>{
 const food=new FoodItems()
 assert.equal(families.length,25)
 assert.equal(food.catalogue().length,100)
 assert.equal(food.definition('missing'),undefined)
 assert.deepEqual(food.catalogue({form:'absent'}),[])
 assert.throws(()=>{food.catalogue()[0].size[0]=1})
 assert.deepEqual(legacy('drink',{id:555850424,level:1,xyz:[560.698,10.056,-322.282],product:'drink'}),{key:'short-1',count:3,cents:200,refill:false,inferred:false})
 assert.equal(legacy('snack',{id:43250608,level:1,xyz:[-358.673,5.748,246.878],product:'snack'}).count,2)
 assert.equal(legacy('snack',{id:2100203002,level:1,xyz:[840.935,10.399,-367.641],product:'snack'}).key,'takeout-4')
 assert.equal(legacy('half').cents,1300)
 assert.equal(legacy('drink',undefined,true).cents,0)
 assert.equal(legacy('drink').inferred,true)
 assert.equal(food.definition('tub-1').reference.cents,599)
 assert.equal(food.definition('pint-4').effect,'minor')
 assert.equal(food.definition('tall-4').effect,'alcohol')
 assert.deepEqual(physical(food.definition('frozen-1'),3).actions,[])
 const remove=food.register('extra',1,[{...recipes[0],key:'extra'}])
 assert.throws(()=>food.register('extra',1,[recipes[0]]))
 remove();remove();assert.equal(food.catalogue().length,100)
 for(const r of recipes)for(let i=r.count;i>=0;i--)validateGrip(profile(r,i))
})
test('integer portion boundaries and tapered fill',()=>{
 for(const args of [[1,0,0],[65536,65536,1],[1,2,1],[2,2,-1],[2,2,3],[2,2,.1],[Number.MAX_SAFE_INTEGER,2,1,1]])
  assert.throws(()=>portion(...args))
 assert.equal(portion(1,1,0).remaining,0)
 assert.equal(portion(65535,65535,1).remaining,1)
 assert.equal(portion(Number.MAX_SAFE_INTEGER,65535,65534).remaining,Number(BigInt(Number.MAX_SAFE_INTEGER)*65534n/65535n))
 assert.deepEqual([4,3,2,1,0].map(l=>portion(600,4,l,50).gross),[650,500,350,200,50])
 const ml=[3,2,1,0].map(l=>portion(500,3,l).remaining)
 assert.deepEqual(ml,[500,333,166,0])
 assert.deepEqual(ml.map(x=>+fill([[0,0,30],[500,150,30]],x/500).toFixed(2)),[150,99.9,49.8,0])
})
test('every Blender level, cut range, filled line, grip and socket limit',async()=>{
 for(const rows of families){
  const dir='public/assets/things/food-and-drink-items/'+rows[0].form+'/'
  const a=readAsset(JSON.parse(readFileSync(dir+'manifest.json')))
  assert.equal(a.variants.length,4)
  const shapes=new Set()
  for(const r of rows){
   validate(r,a,1);assert.throws(()=>validate(r,a,1.1),/socket/)
   if(r.drink){
    assert.equal(a.sections.length,33)
    if(r.form==='coffee')assert(fill(a.sections,.5)>(a.sections[0][1]+a.sections.at(-1)[1])/2)
   }
   for(const level of [0,1,2]){
    const name=r.key+'-l'+level+'.glb',data=readFileSync(dir+name)
    assert.equal(createHash('sha256').update(data).digest('hex'),a.files[name].sha256)
    assert(costFor(a,r.key,level,{instance:'test'},1).triangles<=[768,256,96][level])
    if(level)continue
    const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
    const o=scene.getObjectByName('part__serving__finish__l0'),g=o.geometry,tags=g.getAttribute('_food')
    const areas=new Set(),cuts=new Set(),vertices=[]
    for(let i=0;i<tags.count;i++){
     cuts.add(tags.getX(i))
     if(tags.getZ(i)&&tags.getX(i)>=0)areas.add(tags.getZ(i))
     vertices.push(...[0,1,2].map(j=>g.attributes.position.getComponent(i,j)))
    }
    shapes.add(createHash('sha256').update(JSON.stringify(vertices)).digest('hex'))
    assert.equal(areas.size,1,r.key)
    if(!r.drink)for(let i=1;i<=r.count;i++)assert(cuts.has(i),r.key+' cut '+i)
    if(r.fold)assert(cuts.has(-1))
    g.dispose();o.material.dispose()
   }
  }
  assert.equal(shapes.size,4,rows[0].form+' distinct geometry')
 }
})
test('deadline, late completion, interruption and retained refresh',async()=>{
 const events=[],g=new Generation(e=>events.push(e)),loaders=[]
 const wait=()=>new Promise(resolve=>loaders.push(resolve))
 let releases=0
 const value=()=>({release(){releases++}})
 g.advance(1)
 const first=g.start('coffee',1,wait)
 g.advance(19);await assert.rejects(first,/timeout/)
 assert.deepEqual(events.map(e=>e.time),[1,9,11,19])
 g.advance(20)
 const generation=await g.start('coffee',1,async()=>value())
 const refresh=g.start('coffee',1,wait)
 assert.equal(g.current.generation,generation)
 loaders[0](value());loaders[1](value());await Promise.resolve()
 assert.equal(releases,2);assert.equal(g.current.generation,generation)
 g.release();g.release()
 await assert.rejects(refresh,{name:'AbortError'})
 loaders[2](value());await Promise.resolve()
 assert.equal(releases,4);assert(!g.current)
})

test('all portion indices including folded or rigid residue, tilt and reverse loading',async t=>{
 const {createCanvas,Path2D}=await import('@napi-rs/canvas')
 const {serving,finishes}=await import('./model.ts')
 const {Vector3}=await import('three')
 const mocks={document:{createElement:tag=>{assert.equal(tag,'canvas');return createCanvas(512,512)}},Path2D,
  fetch:async path=>{
   assert.match(path,/^\/assets\/things\/food-and-drink-items\/[a-z]+\/[a-z0-9.-]+$/)
   return new Response(readFileSync('public'+path))
  }}
 for(const [name,value] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,name)
  Object.defineProperty(globalThis,name,{configurable:true,value})
  t.after(()=>old?Object.defineProperty(globalThis,name,old):Reflect.deleteProperty(globalThis,name))
 }
 // Real GLB decoder, cut and material binding code. No GPU in this test.
 const listeners=new Set(),materials={pack:{arrays:[]},ready:Promise.resolve({event:'materialsReady'}),
  attach(fn){listeners.add(fn);return ()=>listeners.delete(fn)}}
 t.after(finishes())
 for(const r of recipes.slice().reverse()){
  const s=await serving(r,materials,new AbortController().signal)
  const full=s.pose(r.count)
  for(let i=r.count;i>=0;i--){
   const state=s.pose(i)
   assert.equal(state.grams,physical(r,i).gross,r.key)
   assert.equal(state.pearls,physical(r,i).pearls,r.key)
   assert(s.shapes.length&&state.support>=3&&Math.abs(state.base)<.001,r.key)
   assert.equal(s.parts.flatMap(p=>p.ranges).reduce((n,q)=>n+q.count,0),3*state.triangles,r.key)
   if(!r.drink)assert.equal(s.sockets.some(v=>v.id==='bite'),i>0,r.key)
   if(!i&&r.fold)assert(state.size.every((x,k)=>Math.abs(x-[65,30,45][k])<.001),r.key)
  }
  if(r.drink){
   s.root.rotation.x=.13
   const row=s.pose(1),surface=s.root.getObjectByName('serving-8').geometry
   const heights=[]
   const p=surface.getAttribute('position')
   for(let i=0;i<surface.drawRange.count;i++){
    const v=new Vector3().fromBufferAttribute(p,surface.index.getX(i))
    if(1000*v.y>s.manifest.sections[0][1]+.1)heights.push(v.applyQuaternion(s.root.quaternion).y)
   }
   assert(heights.length&&Math.max(...heights)-Math.min(...heights)<.00001,r.key+' non-level liquid '+row.height)
   s.root.rotation.x=0
  }
  assert.deepEqual(s.pose(r.count),full)
  s.release();s.release()
  assert.equal(listeners.size,0)
  assert.throws(()=>s.pose(0),/released/)
 }
})
