import test from 'node:test'
import assert from 'node:assert/strict'
import {joinSlots,census} from '../../../src/things/soft-furnishings/supply.ts'
import {budget} from '../../../src/things/soft-furnishings/batch.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {fitOpening} from '../../../src/things/soft-furnishings/opening.ts'
import {origin,stock,supported} from '../../../src/things/soft-furnishings/catalogue.ts'
import {compare} from './pair.mjs'
const api=furniture(new AbortController().signal)
const range=Array.from({length:100},(_,i)=>i)
const uniform=(s,p)=>p==='presence'?(s.seed+.5)/100:0
function slot(use,seed,city='Waterloo'){
 const key=city+'-'+use+seed,room='room'+seed
 const spaces=Array.from({length:use==='couch'?3:1},(_,i)=>({key:use+i,width:600,length:600,x:1000*(use==='throw'?4:i+1),z:7000}))
 if(['living','bedroom'].includes(use))spaces[0]={key:'floor',width:8000,length:4400,x:4000,z:4200}
 const s={key,city,room,use,seed,spaces,beneficiary:'household'+seed,
  fits(model,support,turn){
   const ceiling=use==='opening',floor=support==='floor'
   const r={instance:key,support:{id:ceiling?'ceiling':floor?'floor':'shelf',pose:origin,ancestors:[],gap:p=>ceiling?.45-p[1]:p[1]},
    connected:true,required:[],obstacles:[],route:()=>true}
   if(ceiling)return !!fitOpening(api,{id:key,width:1200,height:1200,kind:model,privateStudent:s.student,room:r,approved:()=>true})
   const def=stock(api,model),p=spaces.find(p=>p.key===support),[w,,d]=def.data.size
   return (turn?d:w)<=p.width&&(turn?w:d)<=p.length&&!!supported(api,def,origin,{room:r,capacity:floor?20000:5000,extrema:[],approved:()=>true})
  }}
 return s
}
test('three 100-window cohorts and boundary duplication',()=>{
 for(const [city,student,latestYear,expected] of [
  ['Waterloo',false,2005,{lined:30,vertical:15,venetian:25,roller:25}],
  ['Waterloo',true,2005,{flag:8,foil:4,lined:18,vertical:15,venetian:25,roller:25}],
  ['Kitchener',false,1935,{lace:35,lined:20,vertical:10,venetian:20,roller:10}]]){
  const slots=range.map(i=>Object.assign(slot('opening',i,city),{student,latestYear}))
  const {records,exceptions}=joinSlots(slots,uniform)
  assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(records,r=>r.model)).map(([k,v])=>[k,v.length])),expected)
  assert.equal(exceptions.length,5)
  assert.deepEqual(joinSlots([...slots,...slots].reverse(),uniform).records,records)
  const s=slots[0]
  s.choices=[{source:'supplied',date:'',stock:'roller'}]
  assert.equal(joinSlots([s],uniform).records[0].model,'roller')
  s.choices.push({source:'saved',date:'',stock:null})
  for(let i=0;i<2;i++)assert.equal(joinSlots([s],uniform).records.length,0)
 }
})
test('eligible living and bedroom rooms',()=>{
 const rooms=range.flatMap(i=>['living','couch','throw'].map(use=>slot(use,i)))
 const {records}=joinSlots(rooms,uniform)
 for(const [prefix,n] of [['rug',60],['cushion',125],['folded',40]])assert.equal(records.filter(r=>r.model.startsWith(prefix)).length,n)
 assert.equal(joinSlots(range.map(i=>slot('bedroom',i)),uniform).records.length,35)
 assert.deepEqual(joinSlots([]),{records:[],exceptions:[],duplicates:0})
})
test('budget and pair guardrails',()=>{
 assert(budget(56,128,201984,0))
 assert(!budget(55,128,201984,0))
 assert(!budget(56,128,201984,1))
 assert(!compare([0,0,0,255],[3,0,0,255],[1],[1]).ok)
 assert(!compare([0,0,0,255],[0,0,0,255],[1],[0]).ok)
})
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {lift} from '../../../src/things/soft-furnishings/hosts.ts'
import {room} from '../furniture-asset-contract/fixture.mjs'
test('one original follows Inventory to Kitchener on reload',()=>{
 const item=joinSlots([slot('couch',35)],uniform).records[0]
 const inventory=createInventory(),damage=new DamageModel(),signal=new AbortController().signal
 const f=furniture(signal,{inventory,damage}),r=room()
 r.required=[];r.support.id='shelf'
 const p={provider:'soft-furnishings',key:item.id,revision:1,owner:item.beneficiary,
  place:{city:item.city,anchor:'floor',support:'shelf',xyz:[0,0,0],q:[0,0,0,1],level:0,room:"test"}}
 const h=f.bind(stock(f,item.model),p,{room:()=>r,dismount(){}})
 const q={id:h.id,actor:p.owner,producer:p.provider,operation:'moving'}
 const e={profile:'adult',minute:720,clear:true,stance:true,level:true,reach:true}
 const g={carry:true,detached:true,permission:true,route:true,level:true,hand:true,body:true,barrier:false}
 assert(lift(f,{room:r,loaded:false},q,e,g).contact(e,g,true))
 for(const [kind,place] of [['throw',{anchor:'flight',offsite:true}],['settle',{...p.place,city:'Kitchener',room:'destination'}]]){
  const request={producer:p.provider,actor:p.owner,minute:721,serial:inventory.serial(p.provider),expected:{},changes:[{id:h.id,kind,place}]}
  const preview=inventory.preview(request)
  assert.equal(preview.status,'valid')
  assert.equal(inventory.commit({...request,expected:preview.expected}).status,'committed')
 }
 h.release();f.clear()
 const restored=createInventory(inventory.save()),v=restored.get(h.id)
 assert.equal(restored.audit().count,1)
 assert.equal(v.owner,p.owner)
 assert.equal(v.place.city,'Kitchener')
 assert.equal(v.place.room,'destination')
 const moved=census([slot("couch",35)],()=>({...v.place,owner:v.owner,condition:100}),uniform)
 assert.equal(moved.cities[1].moved,1)
 assert.deepEqual(moved.records,[{...item,...v.place,owner:v.owner,condition:100}])
})
import {stress} from '../../../src/things/soft-furnishings/batch.ts'
import {readFileSync} from 'node:fs'
test('stress batches match shipped mesh counts before GPU submission',async()=>{
 const old=globalThis.fetch
 globalThis.fetch=async url=>new Response(readFileSync('public'+url))
 let owners=0
 const library={ready:Promise.resolve(),pack:{arrays:[{},{}]},stats:()=>({}),release(){},
  attach(){owners++;return ()=>{owners--}}}
 const renderer={info:{memory:{geometries:0}},renderBufferDirect(){},render(scene,camera){
  for(const m of scene.children)if(m.isMesh)this.renderBufferDirect(camera,scene,m.geometry,m.material,m,null)
 }}
 try{
  const result=await stress(api,library,new AbortController().signal,renderer)
  assert.equal(result.pieces,504);assert.equal(result.ledger.length,12)
  assert.equal(owners,0)
  console.log(result)
 }finally{globalThis.fetch=old}
})
