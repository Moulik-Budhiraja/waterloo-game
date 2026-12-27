// Run with Node 24 from source. Read only the town, catalogue and selected models.
import assert from 'node:assert/strict'
import {createInventory,itemId,profiles} from '../../../../src/things/inventory-and-ownership/index.ts'
import {readFileSync,existsSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {load} from '../../wishlist.mjs'
import {catalogue,unit} from '../../../../src/things/kitchenware-and-pantry/index.ts'
import {variants} from '../../../../src/things/beds-and-bedroom-furniture/index.ts'

const id='home-state-follows-life',items=load()
const {households,people}=JSON.parse(readFileSync('public/assets/population.json'))
const linked=households.filter(h=>h.home!=null)
const bySize=Object.groupBy(households,h=>h.members.length)
console.log({
  households:new Set(households.map(h=>h.id)).size,people:new Set(people.map(p=>p.id)).size,
  sizes:Object.fromEntries(Object.entries(bySize).map(([k,v])=>[k,v.length])),
  linked:linked.map(h=>[h.id,h.home]),unlinked:households.length-linked.length,
  consumers:items.filter(i=>i.deps.includes(id)).map(i=>i.id),
  required:items.find(i=>i.id===id).deps.map(k=>[k,existsSync('src/things/'+k+'/thing.ts')]),
  bedVariants:variants.length,pantry:catalogue().length,side:catalogue('side').length,
  tins:catalogue('tin').length
})
for(const k of ['side-1','tin-1']){
  const {size,mass}=unit(k)
  console.log(k,'catalogue mm and g',size,mass)
}
for(const path of ['satchel','sink','things/beds-and-bedroom-furniture/garment',
  'things/kitchenware-and-pantry/side-1/side-1-l0','things/food-and-drink-items/tin/tin-1-l0']){
  const b=readFileSync('public/assets/'+path+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
  scene.updateMatrixWorld(true)
  const mm=v=>v.toArray().map(n=>Math.round(n*10000)/10)
  const log=(name,box)=>console.log(name,'mm: min, max, size',mm(box.min),mm(box.max),mm(box.getSize(new Vector3())))
  if(path!=='sink'){log(path,new Box3().setFromObject(scene,true));continue}
  const stack=new Box3()
  for(const name of ['Stack_0','Stack_1','Stack_2','WashPlate','Sponge','Mug']){
    const box=new Box3().setFromObject(scene.getObjectByName(name),true)
    if(name.startsWith('Stack_'))stack.union(box)
    log(name,box)
  }
  log('stack',stack)
}

// Probe the installed ledger only. This exercises capacity and replay, not geometry or gameplay.
const owner='P',producer='home-evidence',key=k=>itemId(producer,k)
const bag=key('bag'),shelf=key('shelf'),store=createInventory()
const anchor={city:'Waterloo',room:'test',level:1,xyz:[0,0,0],q:[0,0,0,1]}
const inside=[340,160,100]
store.register(producer,1,{units:[
  {key:'bag',owner,def:profiles.satchel,place:{actor:owner,slot:'shoulder'}},
  {key:'shelf',owner,def:{kind:'store',mass:4000,size:[380,200,140],fixed:true,
    bins:{row:{inside,opening:inside,grams:1772,count:4,volume:340*160*100,separate:true}}},
    place:{...anchor,anchor:'wall'}},
  ...[1,2,3].map(i=>{
    const k='tin-'+i,{size,mass}=unit(k)
    return {key:k,owner,def:{kind:'tin',size,mass},place:{parent:bag,slot:'main',position:String(i)}}
  })
]})
assert.equal(store.get(bag).gross,1729)
for(const change of [
  {kind:'drop',id:bag,place:{...anchor,anchor:'floor',xyz:[1000,0,0]}},
  ...[1,2].map(i=>({kind:'stow',id:key('tin-'+i),place:{parent:shelf,slot:'row',position:String(i)}}))
]){
  const q={actor:owner,producer,minute:795,serial:store.serial(producer),changes:[change],expected:{}}
  const plan=store.preview(q)
  assert.equal(plan.status,'valid')
  q.expected=plan.expected
  assert.equal(store.commit(q).status,'committed')
  assert.equal(store.commit(q).status,'duplicate')
}
const restored=createInventory(JSON.parse(JSON.stringify(store.save())))
assert.equal(restored.get(bag).gross,843)
assert.equal(restored.load(shelf).row.mass,886)
assert.deepEqual(restored.contents(bag).map(u=>u.id),[key('tin-3')])
assert.equal(restored.at('floor').length,2)
console.log('after reload: bag gross, shelf payload, floor IDs including descendants, accepted commands',
  restored.get(bag).gross,restored.load(shelf).row.mass,restored.at('floor').length,restored.audit().sequence)
