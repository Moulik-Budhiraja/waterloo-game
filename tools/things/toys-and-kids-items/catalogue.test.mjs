import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {createHash} from 'node:crypto'
import {accepted,fixture,origin,models,seat,canLift,extension,eligible,appearance} from '../../../src/things/toys-and-kids-items/index.ts'
import {define,fit} from '../../../src/things/furniture-asset-contract/index.ts'
import {costFor} from '../../../src/things/asset-pipeline/index.ts'
const root='public/assets/things/toys-and-kids-items/'
const table=[[510,1050,880,7600,28000],[600,900,650,4500,5500],[1100,12,1100,1350,4200],
 ...Array(3).fill([150,90,80,130,800]),[60,60,60,100,200],[220,210,160,200,1800],
 [250,330,140,350,2600],[280,390,160,470,3600],[300,450,180,600,4800],[280,650,550,1900,6800],[400,900,820,4500,11500],
 [190,190,190,310,1700],[205,205,205,370,2200],[220,220,220,430,2700]]
async function decode(file){
 const b=readFileSync(file)
 return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
const size=o=>new Box3().setFromObject(o,true).getSize(new Vector3()).multiplyScalar(1000).toArray()
for(const [i,k] of models.entries())for(const style of [0,1])test(k+'-'+style,async()=>{
 const folder=root+k+'-'+style+'/',a=JSON.parse(readFileSync(folder+'manifest.json')),d=accepted(a),data=d.data
 assert.deepEqual([...data.size,data.dryGrams,data.cents],table[i])
 assert.equal(data.hands,i>=3&&i<=7?1:2)
 assert.equal(data.stores.length,Number(k.startsWith('pack')))
 if(data.stores.length){
  assert.equal(data.stores[0].volume,[5880000,9792000,15600000][i-8])
  assert(!canLift(d,1,0,[],true))
 }
 const placement=fit(d,origin,fixture(d))
 assert(placement.ok,JSON.stringify(placement.reasons))
 for(const mm of [1,2]){
  const copy=structuredClone(a)
  copy.sockets.find(s=>s.id===data.bearings[0]).center[1]+=mm/1000
  assert.equal(fit(accepted(copy),origin,fixture(d)).ok,mm===1)
 }
 const broken=extension(a);broken.grips[0].operators[0][0]='absent'
 assert(!define(a,broken).ok)
 if(k==='chair'){
  const missing=structuredClone(a)
  missing.parts.splice(missing.parts.findIndex(p=>p.id.startsWith('leg')),1)
  assert(!define(missing,data).ok)
  const e={profile:'supported-child',carer:true,body:true,transfer:true,failed:[],clear:()=>true}
  assert.equal(seat(d,placement,e).dish.bounds,'dish-115')
  assert.equal(seat(d,placement,{...e,clear:k=>k==='dish-180'}).dish.bounds,'dish-180')
  assert(!seat(d,placement,{...e,clear:()=>false}).dish)
  for(const patch of [{profile:'adult'},{carer:false},{transfer:false},{failed:['leg-0']}])assert(!seat(d,placement,{...e,...patch}))
 }
 for(const [level,name] of a.variants[0].outputs.entries()){
  const f=folder+name,scene=await decode(f),cost=costFor(a,'base',level,{instance:k},1)
  assert.equal(createHash('sha256').update(readFileSync(f)).digest('hex'),a.files[name].sha256)
  assert(size(scene).every((x,j)=>Math.abs(x-data.size[j])<=1),String(size(scene)))
  assert(Math.abs(new Box3().setFromObject(scene,true).min.y)<=.001)
  let triangles=0
  for(const p of a.parts){
   const m=scene.getObjectByName('part__'+p.id+'__'+p.slots[0]+'__l'+level)
   assert(p.slots.includes(m.material.name));assert(m.geometry.attributes.color)
   triangles+=m.geometry.attributes.position.count/3
  }
  assert.equal(triangles,cost.triangles)
  assert(triangles<=(a.budget==='small'?[1200,300,80]:[3600,900,200])[level])
 }
})
test('reject unrelated equipment by decoded size',async()=>{
 for(const [file,part,i] of [['loads-qa','Stroller',0],['pack-student','',10]]){
  const scene=await decode('public/assets/things/held-props-and-grips/'+file+'.glb')
  assert(size(part?scene.getObjectByName(part):scene).some((v,j)=>Math.abs(v-table[i][j])>1))
 }
})
test('selection boundaries',()=>{
 assert.deepEqual(appearance(.5,.75,1),{style:1,palette:0})
 for(const [age,key] of [[7,'pack-s'],[8,'pack-m'],[13,'pack-l'],[13,'ball-4'],[14,'ball-5'],[8,'scooter-l']])assert(eligible(key,age))
 assert(!eligible('chair',3));assert(!eligible('ball-5',18))
})
import {graph} from '../../../src/things/inventory-and-ownership/graph.ts'
import {describe} from '../../../src/things/material-library/catalog.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {collection} from '../../../src/things/toys-and-kids-items/index.ts'
test('registered pack needs a second hand even when the well is empty',()=>{
 const controller=new AbortController(),owner=furniture(controller.signal)
 const kids=collection(owner,{},controller.signal)
 for(const key of ['pack-s','pack-m','pack-l'])for(const style of [0,1]){
  const a=JSON.parse(readFileSync(root+key+'-'+style+'/manifest.json')),d=accepted(a,owner)
  const bag=kids.registration(d,{key:'child-pack',owner:'child',place:{actor:'student',slot:'right'}})
  assert.equal(bag.def.socket,'back')
  const units=new Map([['bag',{...bag,id:'bag',version:1,revision:1}]])
  assert.equal(graph(units).views.get('bag').grip,2)
  units.set('cube',{id:'cube',def:{kind:'block',mass:100,size:[60,60,60]},owner:'child',version:1,revision:1,place:{actor:'student',slot:'left'}})
  assert.throws(()=>graph(units),/occupied/)
 }
 controller.abort();owner.clear()
})
test('surface dimensions, wheel bearings and controls',()=>{
 for(const [family,side,roughness] of [['wood',.5,.57],['fabric',.128,.89],['plastics',.25,.41],['metals',.25,.33]]){
  const recipe=describe(family)
  assert.equal(recipe.side,side);assert.equal(recipe.roughness,roughness)
 }
 for(const k of ['stroller','scooter-s','scooter-l','engine','coach','caboose'])for(const style of [0,1]){
  const a=JSON.parse(readFileSync(root+k+'-'+style+'/manifest.json'))
  const wheels=a.parts.filter(p=>p.id.startsWith('wheel-'))
  assert.equal(wheels.length,k==='scooter-s'?3:k==='scooter-l'?2:4)
  const axis=a.kids.kind==='train'?0:2
  const positions=wheels.map(p=>Math.round(p.pivot[axis]*1000))
  assert.equal(Math.max(...positions)-Math.min(...positions),({stroller:580,'scooter-s':450,'scooter-l':640})[k]??100)
  for(const p of wheels){
   const b=a.sockets.find(s=>s.id==='bearing-'+p.id)
   assert.deepEqual(b.center,[p.pivot[0],0,p.pivot[2]])
  }
  if(k==='stroller')assert.deepEqual(a.sockets.filter(s=>s.id.startsWith('push')).map(s=>s.center),[[-.18,1.035,-.425],[.18,1.035,-.425]])
 }
})
import {finish} from '../../../src/things/toys-and-kids-items/render.ts'
test('every level loads with stable parts and the advertised batch cost',async t=>{
 t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
 const signal=new AbortController().signal,owner=furniture(signal),kids=collection(owner,{},signal)
 const rows=await kids.ready()
 assert.equal(rows.length,32)
 assert.equal(kids.catalogue('pack',8).length,2)
 assert.equal(kids.catalogue('train',7).length,6)
 let live=0
 const materials={pack:{arrays:[null,null]},attach(){live++;return ()=>live--}}
 for(const d of rows)for(let level=0;level<3;level++){
  const model=await kids.load(d,level)
  try{
   for(let palette=0;palette<4;palette++){
    const batch=finish(model,d,materials,palette,'used',d.data.family==='stroller'?1:0)
    const cost=kids.cost(d,level)
    assert.equal(batch.ranges.size,d.asset.parts.length)
    assert.equal(batch.group.children.length,cost.colourDraws)
    assert(cost.colourDraws<=(d.asset.budget==='small'?[2,1,1]:[3,2,1])[level])
    assert.equal([...batch.ranges.values()].reduce((n,p)=>n+p.count/3,0),cost.triangles)
    if(!level&&d.data.family==='stroller')assert(Math.abs(size(batch.group)[0]-510)<1)
    batch.release();batch.release()
    assert.equal(live,0)
   }
  }finally{model.release()}
 }
 kids.clear();owner.clear()
})
