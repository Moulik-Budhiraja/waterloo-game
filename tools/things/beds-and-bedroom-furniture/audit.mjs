import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {family,catalogue,recipe,room} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
import {choose,supply,consumers} from '../../../src/things/beds-and-bedroom-furniture/supply.ts'
import {supply as shirts} from '../../../src/things/beds-and-bedroom-furniture/storage.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
const read=k=>JSON.parse(readFileSync('public/assets/things/'+family+'/'+k+'/bed.json'))
const rows=['Waterloo','Kitchener'].flatMap(city=>catalogue.map(key=>[city,key,key,'probe']))
for(const actor of ['A','B'])for(const key of ['captain','dresser'])rows.push(['Waterloo',key,actor,'Renison'])
for(const key of ['double','dresser'])rows.push(['Kitchener',key,'C','Conestoga'])
function trial(input){
 const inventory=createInventory(),damage=new DamageModel(),api=furniture(new AbortController().signal,{inventory,damage})
 const service=supply(api),handles=[]
 let manifest
 const deliveries={}
 const clear=Object.keys(consumers).map(k=>service.register(k,rows=>deliveries[k]=rows))
 const off=service.subscribe(v=>manifest=v)
 for(const [city,key,tenant,source] of input){
   const b=read(key),{asset,data}=recipe(b),r=api.define(asset,data)
   assert(r.ok,JSON.stringify(r.errors))
   const unit=city+'-'+source+'-'+(source==='probe'?key:'double')
   const p={provider:unit+'-'+tenant+'-'+key,key,revision:1,owner:source,permitted:[tenant],
     place:{city,level:1,room:unit,anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}}
   const beneficiaries=b.places.length===2?[tenant,source==='Conestoga'?null:tenant+'-2']:[tenant]
   const hooks={room:()=>room(b),ready:()=>false,dismount:()=>{}}
   // Simulate the parent issuing the original, then rebind the same permanent ID.
   const issue=api.bind(r.definition,p,hooks)
   issue.release()
   const h=service.attach(b,{placement:p,source,unit,roomType:source==='probe'?'independent':'residence',beneficiaries},inventory,
     room(b,{},data.points.map(pt=>pt.id)),hooks)
   handles.push(h)
   const record=api.read(h.row.id,tenant,720)
   assert(record.ok&&record.place.city===city&&record.grade===100)
   assert.equal(h.row.retail.cents,b.dollars*100)
   assert.equal(h.row.stores.length,b.stores?.length??0)
   if(key==='double'&&source==='Conestoga')assert.deepEqual(h.row.places.map(p=>p.owner),['C',null])
 }
 assert.equal(new Set(manifest.map(r=>r.id)).size,34)
 const probes=manifest.filter(r=>r.source==='probe')
 assert.equal(probes.length,28);assert.equal(probes.flatMap(r=>r.places).length,38)
 assert.deepEqual(manifest.filter(r=>r.source==='Renison'&&r.model==='dresser').map(r=>r.stores[0].beneficiary),['A','B'])
 assert.equal(deliveries['lie-down-and-sleep'].length,31)
 assert.equal(deliveries['furniture-and-mattress-store-interiors'].length,34)
 assert.equal(deliveries['closet-and-wardrobe-contents'].length,9)
 assert.deepEqual(deliveries['alarm-clocks'],[])
 clear.forEach(f=>f())
 const result=manifest
 off();handles.forEach(h=>h.release());api.clear()
 assert.equal(service.snapshot().length,0)
 return result
}
export function audit(){
 const manifest=trial(rows)
 assert.deepEqual(trial([...rows].reverse()),manifest)
 const choices=new Set()
 for(let i=0;i<256;i++){
   const draws=[1,4,16,64].map(d=>Math.floor(i/d)%4/4)
   const v=choose(draws)
   choices.add(v.join('/'))
   assert.deepEqual(choose(draws.map(d=>d+.25-Number.EPSILON)),v)
 }
 assert.equal(choices.size,256)
 assert.equal(choose([0],[[]]),undefined)
 const b=read('stand'),{asset,data}=recipe(b)
 const inventory=createInventory(),api=furniture(new AbortController().signal,{inventory,damage:new DamageModel()})
 const place={city:'Waterloo',level:1,room:'old',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}
 const p={provider:family,key:'moved',owner:'P',revision:1,place}
 const hooks={room:()=>room(b),dismount:()=>{}}
 const {id,release}=api.bind(api.define(asset,data).definition,p,hooks)
 const service=supply(api)
 release()
 const assignment={placement:p,unit:'apartment',source:'personal',roomType:'rental',beneficiaries:['P']}
 const h=service.attach(b,assignment,inventory,room(b),hooks)
 let clocks
 const off=service.register('alarm-clocks',v=>clocks=v)
 assert.deepEqual(clocks[0].value.clock,[90,70])
 const ids=shirts(inventory,id,'drawer0')
 const request={producer:family,actor:'P',serial:1,minute:720,expected:{},changes:[{kind:'move',id,place:{...place,city:'Kitchener',room:'new'}}]}
 const preview=inventory.preview(request)
 assert.equal(preview.status,'valid',JSON.stringify(preview))
 assert.equal(inventory.commit({...request,expected:preview.expected}).status,'committed')
 assert.equal(service.snapshot('Waterloo').length,0)
 assert.equal(clocks[0].city,'Kitchener')
 assert.equal(clocks.length,1)
 off();h.release();api.clear()
 const restored=createInventory(inventory.save())
 const next=furniture(new AbortController().signal,{inventory:restored,damage:new DamageModel()})
 const binding=next.bind(next.define(asset,data).definition,p,hooks)
 assert.equal(binding.id,id)
 assert.equal(restored.get(id).place.city,'Kitchener')
 assert.deepEqual(restored.contents(id).map(i=>i.id).sort(),ids.sort())
 binding.release()
 const moved=supply(next)
 const rebind=moved.attach(b,{...assignment,placement:{...p,place:restored.get(id).place}},restored,room(b),hooks)
 assert.deepEqual(rebind.row.clock.clock,[90,70])
 assert.equal(moved.snapshot().length,1)
 moved.dispose();next.clear()
 return {manifest,choices:choices.size,closet:{source:'Conestoga',tenant:'C',type:'rack'},move:{id,ids,place:restored.get(id).place}}
}
