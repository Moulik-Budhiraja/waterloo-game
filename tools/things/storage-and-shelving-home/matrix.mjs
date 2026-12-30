import {contacts} from './contacts.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
import {box,fixture} from '../../../src/things/storage-and-shelving-home/fixture.ts'
import {appearance,family} from '../../../src/things/storage-and-shelving-home/catalogue.ts'
import {candidate as equipment} from '../../../src/things/home-electronics/index.ts'

export function matrix(){
 const path='public/assets/things/'+family+'/'
 const recipes=JSON.parse(readFileSync(path+'catalogue.json'))
 const inventory=createInventory(),api=furniture(new AbortController().signal,{inventory,damage:new DamageModel()})
 const service=HomeStorage(api,recipes)
 const results={}
 function fit(model,controls={},extra={}){
  return service.candidate(model,{...fixture(service.get(model),controls),...extra})
 }
 assert.equal(service.catalogue().length,16)
 let count=0
 for(const def of service.catalogue()){
  const {asset,data:d}=def,k=asset.model
  contacts(def)
  service.get(k,'soft')
  for(const [file,row] of Object.entries(asset.files)){
   const bytes=readFileSync(path+k+'/'+file)
   assert.equal(bytes.length,row.bytes)
   assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256)
  }
  const {parts,bays}=recipes[k]
  const overlaps=(a,b)=>a[1].every((n,i)=>Math.abs(n-b[1][i])<(a[2][i]+b[2][i])/2-1e-6)
  for(const [i,part] of parts.entries()){
   for(const other of parts.slice(i+1))assert(!overlaps(part,other),k+part[0]+other[0])
   for(const [,x,y,size] of bays)assert(!overlaps(part,[null,[x,y+size[1]/2,0],size]),k+part[0])
  }
  const start=fit(k)
  assert(start.ok,k+' '+start.reason)
  assert.equal(start.fit.points.length,d.points.length)
  assert(start.fit.points.every(p=>p.usable&&p.entry.length&&p.exit.length))
  count+=d.points.length
  for(const s of start.fit.sockets){
   const source=asset.sockets.find(t=>t.id===s.id)
   assert(s.center.every((v,i)=>Math.abs(v-source.center[i]-fixture(def).pose.center[i])<=.001))
  }
  const c=fixture(def)
  const placement={provider:family+'-'+k,key:k,revision:1,owner:'H',permitted:['P','R'],
    place:{city:'Waterloo',room:'shared',level:1,anchor:d.supports[0],support:d.supports[0],xyz:c.pose.center,q:c.pose.rotation}}
  inventory.register(placement.provider,1,{units:[api.registration(def,placement)]})
  assert.equal(inventory.get(itemId(placement.provider,k)).gross,d.dryGrams)
  const binding=api.bind(def,placement,{room:()=>c.room,ready:()=>true,perform:()=>false,dismount:()=>{}})
  assert.equal(api.read(binding.id,'P').grams,d.dryGrams)
  assert.equal(Object.keys(binding.keys).length,d.roles.length)
  binding.release()
  const refusal=[{gap:2},{gap:-1},{exit:false},{entry:false},{arm:'left'},{arm:'right'}]
  const front=d.size[2]/2+(start.leaves.length?d.size[0]/2+32:0)
  const obstacle=z=>({obstacles:[box('limit',[0,1000,z+50],[3000,2000,100],'path')]})
  assert(fit(k,{gap:1}).ok)
  assert(fit(k,obstacle(front+700)).ok,k)
  refusal.push(obstacle(front+699))
  for(const blocked of d.bearings)refusal.push({blocked})
  if(d.installation.length){
   refusal.push({backing:'glass'},{backing:'missing'})
   for(const id of d.installation){
    const s=start.fit.sockets.find(s=>s.id===id)
    refusal.push({obstacles:[box('fixing',s.center.map(n=>1000*n),[2,2,2],'installation')]})
   }
  }
  for(const controls of refusal)assert(!fit(k,controls).ok,k+JSON.stringify(controls))
  assert(!fit(k,{},{rating:d.dryGrams-1}).ok)
  assert(!fit(k,{},{continuous:false}).ok)
  c.room.support.ancestors=[c.room.instance]
  assert(!service.candidate(k,c).ok)
  results[k]={points:d.points.length,refusals:refusal.length,grams:start.gross,leaves:start.leaves,slots:start.slots,sockets:start.fit.sockets}
 }
 assert(fit('console',{obstacles:[box('wall',[0,1000,950],[3000,2000,100])]}).ok)
 assert(!fit('console',{obstacles:[box('wall',[0,1000,949],[3000,2000,100])]}).ok)
 for(const [model,y] of [['tub',580],['boot',480],['shoe',320],['deep',1260],['wire',1260]]){
  const above=offset=>fit(model,{obstacles:[box('overhead',[0,y+5+offset,0],[100,10,100])]})
  assert(above(0).ok);assert(!above(-1).ok)
 }
 const tv={feet:[15000,15000],approved:true,cable:2000,outlet:true,plug:[24,28],sight:Array(5).fill(true),seat:true}
 const screen=patch=>fit('wall',{},{tv:{...tv,...patch}})
 const occupied={obstacles:[box('lamp',[0,1200,0],[100,100,50])]}
 assert(fit('wall',occupied).ok)
 assert(!fit('wall',occupied,{tv}).ok)
 const full=screen({})
 assert.equal(full.gross,116000)
 assert.deepEqual(full.clearances.map(v=>Math.round(v*10)/10),[105,107.5,147.5])
 for(const patch of [{feet:[15001,14999]},{cable:2001},{outlet:false},{approved:false},{plug:[30,30]},{seat:false},{sight:[true,true,true,false,true]}])
  assert(!screen(patch).ok)
 for(const cable of [2000,2001])assert.equal(equipment('standing',{width:1400,depth:360,rating:30000,bend:25,vent:50,cable,approved:true}),cable===2000?'ready':'cable')
 for(const [key,y] of [['study',1150],['display',1225]]){
  assert.equal(Math.round(results[key].sockets.find(s=>s.id==='plane-0').center[1]*1000),y)
 }
 const accessible={frequent:['bay-0'],transfer:true,turn:true}
 assert(fit('study',{height:1175},accessible).ok)
 assert(!fit('study',{height:1176},accessible).ok)
 assert(!fit('study',{},{...accessible,turn:false}).ok)
 const load=(model,size,margin=0)=>fit(model,{},{load:{size,margin,grams:2000,bay:'bay-0'}}).ok
 assert(!load('shoe',[300,290,310]))
 assert(load('boot',[300,290,310]))
 assert(!load('wire',[560,280,390],5))
 assert(load('deep',[560,280,390],5))
 assert(!load('deep',[19,20,30]))
 assert.deepEqual(['wire','deep'].map(k=>service.get(k).data.stores[0].inside[2]-400),[-80,20])
 for(const k of ['china','narrow']){
  const def=service.get(k),[w,,d]=def.data.size
  assert.equal(results[k].leaves.length,4)
  for(const side of [-1,1])for(const y of [650,1100]){
   const t=(w/2-4)/Math.sqrt(8)
   const hit=box('chair',[side*(w/2-2-t),y,d/2+t],[20,20,20])
   assert(!fit(k,{obstacles:[hit]}).ok)
  }
  for(const y of [1020,1380]){
   const slots=results[k].sockets.filter(s=>s.id.startsWith('plane-')&&Math.round(s.center[1]*1000)===y)
   assert.equal(slots.length,2)
   assert.equal(Math.round((Math.abs(slots[0].center[0]-slots[1].center[0])-slots[0].size[0])*1000),80)
  }
 }
 assert.deepEqual([0,.25,.5,.75,.999].map(n=>appearance(n,n).index),[0,1,2,3,3])
 console.log('Verified',count,'approaches,',Object.values(results).reduce((a,r)=>a+r.refusals,0),'refusals, TV, boards, footwear, nested tub and all hinges')
 return results
}
if(import.meta.main)matrix()
