import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cabinet,supply,empty,surface,wardrobeFit,accepts} from '../../../src/things/beds-and-bedroom-furniture/storage.ts'
import {station,cases} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
const read=k=>JSON.parse(readFileSync('public/assets/things/beds-and-bedroom-furniture/'+k+'/bed.json'))
function setup(k,save=empty(),i,d){
 const inventory=createInventory(i),damage=new DamageModel(d),api=furniture(new AbortController().signal,{inventory,damage})
 const b=read(k),s=k==='wide'?station(api,b):cabinet(api,inventory,b,save)
 return {b,api,damage,inventory,...s}
}
for(const key of [...cases,'day','captain','day-raised','captain-raised'])test(key,()=>{
 const s=setup(key)
 for(const [id,,,,depth,,,,sign] of s.b.stores){
  if(id.startsWith('bay')){assert(s.inspect().parts[id].access);continue}
  let t=s.inspect().time
  const at=n=>{s.advanceTo(t+n);return s.inspect().parts[id]}
  at(100);assert(s.request('P',id))
  assert.equal(at(750).fraction,.5)
  s.fault.blocked=true;assert.equal(at(760).access,false)
  assert.equal(at(1300).fraction,.5)
  s.fault.blocked=false;at(1500);assert(s.request('P',id))
  assert(!at(2149).access);assert(at(2150).access)
  at(2500);assert(s.request('P',id));s.fault.hand=true;assert.equal(at(3000).fraction,1)
  s.fault.hand=false;at(3200);assert(s.request('P',id));assert.equal(at(4050).fraction,0)
  assert.equal(at(4350).access,false)
  assert.equal(s.inspect().events.filter(e=>e.event==='stop'&&e.part===id).length,2)
 }
 s.release();s.api.clear()
})
test('contents, title and retry',()=>{
 const save=empty(),s=setup('dresser',save),i=s.inventory,part='drawer2',root=s.handle.id
 const ids=supply(i,root,part)
 s.advanceTo(100);assert(s.request('P',part));s.advanceTo(1300)
 assert.equal(s.inspect().gross,51050);assert(!s.transfer('P',part,ids[0]))
 s.advanceTo(1400);assert(s.transfer('P',part,ids[2]))
 s.advanceTo(1850);assert.equal(s.inspect().gross,50700);s.advanceTo(2100)
 assert(s.transfer('P',part,ids[2],true));s.advanceTo(2550);assert.equal(s.inspect().gross,51050)
 s.advanceTo(3000);assert(accepts(save))
 const next=setup('dresser',structuredClone(save),i.save(),s.damage.save())
 assert.deepEqual(next.inspect().parts[part].items,ids)
 assert.equal(next.inventory.load(next.handle.id)[part].volume,13500000)
 assert(!next.transfer('R2',part,ids[2]))
 next.fault.floor=true;assert(!next.transfer('P',part,ids[2]))
 assert.equal(surface('stand',[1000,200]).remaining,3800)
 assert(wardrobeFit('rail',[40,480,1100],7));assert(!wardrobeFit('rail',[40,480,1100],8))
})
test('shared frame',()=>{
 const s=setup('wide'),m=s.damage,target=s.binding.keys.frame,events=[]
 s.api.subscribe({id:s.binding.id},e=>events.push(e.invalidated.length))
 s.advanceTo(100);assert(s.request('P','west'));assert(s.request('R2','east'));s.advanceTo(1989)
 const producer='furniture-asset-contract',actor='P',incident='break',serial=m.next(producer)
 const hit={target,producer,actor,incident,serial,event:'test',revision:m.readPart(target).revision,point:[0,.2,0],normal:[1,0,0],zone:'torso',time:1989,cause:'explicit',dose:100}
 const res=m.applyBatch([hit]);assert.equal(res.status,'accepted',JSON.stringify(res));m.applyBatch([hit])
 s.advanceTo(2200);assert(events.includes(2));assert.equal(s.active.size,0)
 assert.equal(s.events.filter(e=>e.event==='handoff').length,2);assert(!s.events.some(e=>e.event==='commit'))
 s.advanceTo(2300)
 for(const [method,extra] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
 const serial=m.next(producer)
 assert.equal(m[method]({target,revision:m.readPart(target).revision,producer,actor,authorizedBy:s.binding.id,incident:'fix',serial,job:'replace',receipt:'work'+serial,...extra}).status,'accepted')
 }
 assert.equal(s.inspect().record.grade,100);assert.deepEqual(s.inspect().record.occupants,[])
})
test('capacity on each bin and individual rejected dimensions',()=>{
 for(const key of [...cases,'captain','day']){
   for(const [name] of read(key).stores){
     const s=setup(key),i=s.inventory
     const bin=s.def.data.stores.find(b=>b.id===name)
     const slot=bin.id,parent=s.handle.id
     function tryItem(n,mass,size=[10,10,5],commit=false){
       const producer=slot+'-'+n,id=itemId(producer,'parcel')
       i.register(producer,1,{units:[{key:'parcel',owner:'P',def:{kind:'parcel',size,mass},place:{actor:'P',slot:'right'}}]})
       const q={actor:'P',minute:720,producer,serial:1,expected:{},changes:[{kind:'stow',id,place:{parent,slot,position:String(n)}}]}
       const r=i.preview(q)
       if(commit){assert.equal(r.status,'valid',JSON.stringify(r));assert.equal(i.commit({...q,expected:r.expected}).status,'committed')}
       return r
     }
     for(let n=0;n<bin.count;n++)tryItem(n,1,undefined,true)
     assert.equal(tryItem(bin.count,1).reason,'capacity')
     assert.equal(i.load(parent)[slot].slots,0)
     s.release();s.api.clear()
   }
 }
})
test('interruption saves the last clear sample and intended direction',()=>{
 const state=empty(),s=setup('chest',state)
 s.advanceTo(100);assert(s.request('P','drawer2'));s.advanceTo(750);s.fault.blocked=true;s.advanceTo(760)
 const restored=structuredClone(state),r=setup('chest',restored,s.inventory.save(),s.damage.save())
 assert.equal(r.inspect().parts.drawer2.fraction*320,160)
 assert(r.request('P','drawer2'));r.advanceTo(650);assert(r.inspect().parts.drawer2.access)
 r.advanceTo(1000);assert(r.request('P','drawer2'));r.advanceTo(1650);r.fault.blocked=true;r.advanceTo(1660)
 const last=setup('chest',structuredClone(restored))
 assert(last.request('P','drawer2'));last.advanceTo(650);assert.equal(last.inspect().parts.drawer2.fraction,0)
})
test('unequal damage, failed save and duplicate inventory receipts',async()=>{
 const {checkpoints}=await import('../../../src/things/feature-modules/storage.ts')
 const state=empty(),s=setup('chest',state)
 s.advanceTo(100);s.request('P','drawer2');s.advanceTo(750);s.fault.blocked=true;s.advanceTo(760)
 let disk,fail=true
 const open=checkpoints({read:()=>disk,write:(_,data)=>{if(fail)throw Error('full');disk=data}})
 const thing={id:'beds-and-bedroom-furniture',version:1,accepts}
 const slot=open(thing,()=>{})
 assert.throws(()=>slot.write(state),/full/);assert.deepEqual(open(thing,()=>{}).saved,state)
 fail=false;slot.write(state);assert.deepEqual(open(thing,()=>{}).saved,state)
 disk={version:2,data:{newer:true}};open(thing,()=>{}).write(state);assert.equal(disk.version,2)
 const c=setup('dresser'),i=c.inventory
 const ids=supply(i,c.handle.id,'drawer2')
 c.advanceTo(100);c.request('P','drawer2');c.advanceTo(1400)
 assert(c.transfer('P','drawer2',ids[2]));c.advanceTo(2100)
 assert(c.transfer('P','drawer2',ids[2],true));c.advanceTo(3000)
 const q=i.save().entries.at(-1).request
 i.commit(q);assert.equal(i.contents(c.handle.id).length,3);assert.equal(c.inspect().gross,51050)
})
test('oversize, overweight and access revoked at contact',()=>{
 for(const [size,mass] of [[[801,250,60],350],[[300,250,60],10001],[[300,250,60],350]]){
   const s=setup('dresser'),i=s.inventory,part='drawer2',id=itemId('parcel','one')
   i.register('parcel',1,{units:[{key:'one',owner:'P',def:{kind:'garment',mass,size},place:{actor:'P',slot:'right'}}]})
   s.advanceTo(100);assert(s.request('P',part));s.advanceTo(1300)
   const valid=size[0]===300&&mass===350
   assert.equal(s.transfer('P',part,id,true),valid)
   s.fault.denied=true;s.advanceTo(2000)
   assert.equal(i.get(id).holder,'P');assert.equal(s.inspect().gross,50000)
 }
})
test('an interrupted closing stroke remains inaccessible until retry',()=>{
 const s=setup('stand')
 s.advanceTo(100);s.request('P','drawer0');s.advanceTo(1500)
 assert(s.request('P','drawer0'));s.advanceTo(2150);s.fault.hand=true;s.advanceTo(2160)
 assert.equal(s.inspect().parts.drawer0.fraction,.5)
 assert.equal(s.geometry().parts.drawer0.center[2],.15)
 assert.equal(s.geometry().parts.rail0.center[2],.075)
 s.fault.hand=false;s.advanceTo(2400);assert(!s.inspect().parts.drawer0.access)
 assert(s.request('P','drawer0'));s.advanceTo(3050);assert.equal(s.inspect().parts.drawer0.fraction,0)
})
test('the other berth stays made across reload and a make receipt cannot be reused',()=>{
 const state=empty()
 function start(){
   const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
   return station(api,read('wide'),1,{},state,'resident-double')
 }
 const s=start();s.advanceTo(100);assert(s.request('P','west'));s.advanceTo(2200);assert(s.exit('P'));s.advanceTo(3690)
 const next=start();assert.deepEqual(next.folds,[600,0]);assert(next.make(0,'wash'))
 const final=start();assert.deepEqual(final.folds,[0,0]);assert(!final.make(0,'wash'))
})
test('broken runner hides its contents and disables only its drawer',()=>{
 const s=setup('dresser'),m=s.damage,producer='furniture-asset-contract'
 supply(s.inventory,s.handle.id,'drawer2')
 s.advanceTo(100);s.request('P','drawer2');s.advanceTo(1400)
 const target=s.handle.keys.rail2
 assert.equal(m.applyBatch([{target,producer,actor:'P',incident:'test',serial:m.next(producer),event:'snap',revision:m.readPart(target).revision,
 point:[0,.2,0],normal:[1,0,0],zone:'torso',time:1400,cause:'explicit',dose:200}]).status,'accepted')
 assert.equal(s.inspect().parts.drawer2.access,false)
 assert.deepEqual(s.inspect().parts.drawer2.items,[])
 assert(!s.request('P','drawer2'));assert(s.request('P','drawer1'))
 assert.equal(s.inventory.contents(s.handle.id).length,3)
})
