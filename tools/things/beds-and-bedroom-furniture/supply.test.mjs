import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {catalogue,variants,cases,recipe,origin,room,family} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
import {survey,finish,choose} from '../../../src/things/beds-and-bedroom-furniture/supply.ts'
import thing from '../../../src/things/beds-and-bedroom-furniture/thing.ts'
import {cabinet,empty,surface} from '../../../src/things/beds-and-bedroom-furniture/storage.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
const stock=new Map([...variants,...cases].map(k=>[k,JSON.parse(readFileSync('public/assets/things/beds-and-bedroom-furniture/'+k+'/bed.json'))]))
const cities=['Waterloo','Kitchener']
function assignment(city,model,unit,beneficiaries,supplier='probe'){
 return {city,model,unit,room:'bedroom',type:supplier==='probe'?'private':'residence',level:1,key:[city,unit,model,...beneficiaries].join('-'),owner:unit,
   beneficiaries,supplier,source:supplier==='probe'?'required':'verified',loaded:false}
}
function world(){
 const inventory=createInventory(),damage=new DamageModel(),api=furniture(new AbortController().signal,{inventory,damage})
 return {inventory,api}
}
test('both cities, allocations, rights, detached bindings and consumer payloads',()=>{
 const rows=cities.flatMap(city=>catalogue.map((model,i)=>assignment(city,model,'unit'+i,stock.get(model).places.map((_,j)=>'tenant'+j))))
 const plans=survey(rows,stock)
 assert.equal(plans.admitted,28);assert.equal(plans.accepted.flatMap(a=>a.rest).length,38)
 assert.equal(plans.missing.length,28);assert.equal(plans.groups.reduce((s,g)=>s+g.missing,0),28)
 for(const city of cities){
   const local=survey(rows,stock,city,{family:true,rest:true,storage:false})
   assert.equal(local.admitted,14);assert.equal(local.missing.length,2)
   assert(local.missing.every(m=>m.providers.length===1&&m.providers[0]==='registerStorage'))
 }
 for(const owner of ['P','R2'])for(const key of ['captain','dresser'])rows.push(assignment(cities[0],key,'shared',[owner],'Renison'))
 for(const model of ['double','dresser'])rows.push(assignment(cities[1],model,'single',['P'],'Conestoga'))
 const audit=survey(rows,stock)
 assert.deepEqual(audit,survey(rows.reverse(),stock));assert.equal(audit.admitted,34);assert.equal(audit.rejected.length,0)
 assert.equal(audit.accepted.filter(p=>p.assignment.supplier==='Conestoga').flatMap(p=>p.rest).filter(p=>p.beneficiary).length,1)
 const rights=audit.accepted.filter(p=>p.assignment.supplier==='Renison').flatMap(p=>p.contents.map(c=>c.beneficiary))
 assert.deepEqual(new Set(rights),new Set(['P','R2']))
 for(const {assignment:a,rest,retail,contents} of audit.accepted){
   const {inventory,api}=world(),b=stock.get(a.model)
   assert.equal(retail.cents,b.dollars*100);assert.equal(rest.length,b.places.length)
   const {asset,data}=recipe(b),r=api.define(asset,data)
   assert(r.ok,JSON.stringify(r.errors))
   const placement={provider:family,key:a.key,revision:1,owner:a.owner,permitted:a.beneficiaries,
     place:{city:a.city,level:a.level,room:a.room,anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}}
   for(const p of rest)assert(api.fit(r.definition,origin(),room(b,{},[p.id])).ok)
   if(contents.length){
     const provider={placement,room:()=>room(b),issue:()=>true,clear:()=>true}
     const c=cabinet(api,inventory,b,empty(),a.key,(actor,part)=>contents.some(v=>v.id===part&&v.beneficiary===actor),undefined,undefined,provider)
     assert(!c.request('stranger',contents[0].id));assert(c.request(a.beneficiaries[0],contents[0].id));c.release()
   }else{
     const binding=api.bind(r.definition,placement,{room:()=>room(b),ready:()=>true,clear:()=>true,dismount:()=>{}})
     assert.equal(inventory.get(binding.id).place.city,a.city);binding.release()
   }
   api.clear()
 }
 assert.throws(()=>survey([rows[0],rows[0]],stock));assert.equal(survey(rows,new Map()).rejected.length,34)
 if(process.env.BEDROOM_OUT)writeFileSync(process.env.BEDROOM_OUT+'/manifest.json',JSON.stringify({audit,external:[{unit:'single',supplier:'Conestoga',role:'closet rack',owner:'P'}]},null,2))
})
test('unloaded proposal accounting, personal bays and immutable provider registration',async t=>{
 const worldController=new AbortController(),controller=new AbortController(),cleanup=[]
 const {api}=world(),network=[]
 const {service}=thing.setup({signal:worldController.signal,onCleanup:f=>cleanup.push(f),get:id=>id==='furniture-asset-contract'?api:{}})
 t.after(()=>{worldController.abort();cleanup.reverse().forEach(f=>f());api.clear()})
 t.mock.method(globalThis,'fetch',async url=>{
   assert(url.endsWith('/bed.json'));const model=url.split('/').at(-2);network.push(model)
   return Response.json(stock.get(model))
 })
 const requests=[assignment('Waterloo','mirror','a',['P']),assignment('Kitchener','shelf','b',['R2']),assignment('Kitchener','missing','b',[])]
 const local=await service.plan(requests,controller.signal,'Waterloo')
 assert.deepEqual(network,['mirror']);assert.deepEqual(local.accepted[0].contents.map(x=>x.beneficiary),['P',null])
 assert.throws(()=>{local.accepted[0].assignment.beneficiaries[0]='intruder'})
 const all=await service.plan(requests,controller.signal)
 assert.equal(all.unloaded,3);assert.equal(all.admitted,2);assert.equal(all.rejected.length,1)
 assert.equal(all.groups.reduce((n,g)=>n+g.admitted+g.rejected,0),all.requested)
 assert.deepEqual(all.accepted.find(p=>p.assignment.model==='shelf').alarm.clock,[0,0])
 assert.equal(service.audit().published,0);assert.equal(service.stats().tickets,0)
 let removals=0
 const parent={registerFamily(source,revision,rows){
   assert.equal(source,family);assert.equal(revision,1);assert.deepEqual(rows.map(r=>r.key),service.catalogue())
   for(const {asset,data} of rows){assert(Object.isFrozen(data));assert(api.define(asset,data).ok)}
   return ()=>removals++
 }}
 const off=await service.register(parent,controller.signal)
 assert.equal(network.length,stock.size);assert.equal(service.audit().registrations,1)
 assert.deepEqual(service.survey(requests,'Waterloo').missing[0].providers,['registerStorage'])
 await assert.rejects(service.register(parent,controller.signal),/already registered/)
 controller.abort();off();assert.equal(removals,1);assert.equal(service.audit().registrations,0)
 await assert.rejects(service.plan(requests,controller.signal),{name:'AbortError'})
})
test('cancelled manifest cannot publish or enter the unloaded cache',async t=>{
 const controller=new AbortController(),{api}=world(),cleanup=[]
 const {service}=thing.setup({signal:new AbortController().signal,onCleanup:f=>cleanup.push(f),get:id=>id==='furniture-asset-contract'?api:{}})
 t.after(()=>{cleanup.reverse().forEach(f=>f());api.clear()})
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>{controller.abort();return stock.get('bunk')}}))
 await assert.rejects(service.plan([assignment('Waterloo','bunk','unit',['P'])],controller.signal),{name:'AbortError'})
 assert.equal(service.audit().stock,0);assert.equal(service.audit().published,0)
})
test('withheld GLB cannot displace the king or publish after cancellation and teardown',async t=>{
 const lifetime=new AbortController(),cleanup=[],{api}=world()
 // Real GLB decoding, material descriptor binding and release, without a GPU.
 let releases=0,bindings=0
 const library={open:()=>({ready:Promise.resolve(),pack:{arrays:[null,null]},
   attach(){bindings++;return ()=>bindings--},release:()=>releases++})}
 const {service}=thing.setup({signal:lifetime.signal,onCleanup:f=>cleanup.push(f),get:id=>id==='material-library'?library:id==='furniture-asset-contract'?api:{}})
 t.after(()=>api.clear())
 let arriving,deliver
 t.mock.method(globalThis,'fetch',async url=>{
   const bytes=readFileSync('public'+url)
   if(url.endsWith('/bunk/standard-l0.glb')){
     arriving.resolve();await deliver.promise // simulate an uncancellable completion
   }
   return new Response(bytes)
 })
 const king=await service.prepare('king',lifetime.signal),parts=king.model.parts.size
 assert(parts>0);assert.equal(bindings,parts);const before=service.stats();assert.equal(before.tickets,1)
 for(const teardown of [false,true]){
   arriving=Promise.withResolvers();deliver=Promise.withResolvers()
   const controller=new AbortController(),pending=service.prepare('bunk',controller.signal)
   await arriving.promise
   assert.deepEqual(service.stats(),before);assert.equal(king.model.parts.size,parts)
   if(teardown){lifetime.abort();cleanup.reverse().forEach(f=>f())}else controller.abort()
   deliver.resolve();await assert.rejects(pending,{name:'AbortError'})
   assert.equal(service.audit().published,0)
   if(!teardown){assert.deepEqual(service.stats(),before);assert.equal(king.model.parts.size,parts)}
 }
 service.release(king);assert.equal(releases,1);assert.equal(bindings,0);assert.equal(king.model.parts.size,0)
 assert.deepEqual(service.stats(),{tickets:0,bytes:0})
})
test('choice edges, all single finishes, no fallback on empty',()=>{
 const set=new Set(),values=[0,.25,.5,.75]
 for(const a of values)for(const b of values)for(const c of values)for(const d of values)set.add(JSON.stringify(finish(a,b,c,d)))
 assert.equal(set.size,256)
 for(const d of [...values,1-Number.EPSILON]){
   assert.equal(choose([0,1,2,3],d),Math.floor(d*4));assert.equal(choose([2],d),2);assert.equal(choose([],d),undefined)
 }
 assert.throws(()=>choose([1],1))
})
test('authorized stand relocation preserves title, child and clock patch on reload',()=>{
 const {inventory:i,api}=world(),b=stock.get('stand'),s=cabinet(api,i,b,empty()),root=s.handle.id
 const id=itemId('teal','shirt'),actor='P',slot='drawer0'
 i.register('teal',1,{units:[{key:'shirt',owner:actor,def:{kind:'garment',size:[300,250,60],mass:350},place:{actor,slot:'right'}}]})
 function commit(serial,change){
   const q={producer:family,serial,actor,minute:720,expected:{},changes:[change]},p=i.preview(q)
   assert.equal(p.status,'valid',JSON.stringify(p));assert.equal(i.commit({...q,expected:p.expected}).status,'committed')
 }
 commit(1,{kind:'stow',id,place:{parent:root,slot,position:'0'}})
 const previous=i.get(root).place
 assert.equal(previous.city,'Waterloo');const before=surface(b.key,[200])
 const place={...previous,city:'Kitchener',room:'moved',xyz:[3,0,2]}
 commit(2,{kind:'move',id:root,place})
 const r=createInventory(i.save())
 assert.deepEqual(r.get(root).place,place);assert.equal(r.get(root).owner,'household');assert.deepEqual(r.contents(root).map(x=>x.id),[id])
 assert.notDeepEqual(r.get(root).place,previous);assert.deepEqual(r.get(id).place,{parent:root,slot,position:'0'})
 assert.deepEqual(surface(b.key,[200]),before);assert.deepEqual(before.clock,[90,70]);assert.equal(r.get(id).owner,actor)
 s.release();api.clear()
})
