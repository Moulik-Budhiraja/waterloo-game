// Run with Node 24 at the game root. Exercise existing services only.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {products} from '../../../../src/things/crafting-system/catalogue.ts'
import {group} from '../../../../src/things/crafting-system/recipes.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
import {definitions} from '../../../../src/things/crafting-materials/rows.ts'
import {createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../../src/things/inventory-and-ownership/graph.ts'
import {createResidents} from '../../../../src/things/resident-model/index.ts'
import {personalities} from '../../../../src/things/personality-traits/index.ts'
import {resolve} from '../../../../src/things/perception/senses.ts'

const rows=products.filter(p=>group.get(p.id)==='sewn')
const routes=rows.flatMap(p=>p.routes)
console.log('consumers',load().filter(i=>i.deps.includes('sewing-and-textiles')).map(i=>i.id))
console.log('sewn',rows.length,'routes',routes.length,'automatic',routes.filter(r=>r.machine).length)
for(const use of ['wear','store','patch'])console.log(use,rows.filter(p=>p.use===use).map(p=>p.id))
console.log('fabric stock',definitions().filter(d=>d.family==='fabric').length)
const fits=({def})=>def.size.slice().sort((a,b)=>a-b).every((n,i)=>n<=[150,300,400][i])
console.log('outside standard tray',rows.filter(p=>!fits(p)).map(p=>p.id))
const town=JSON.parse(readFileSync('public/assets/population.json'))
const {service}=personalities(createResidents(1023,town))
const tailors=town.people.filter(p=>service.hobbies(p.id).some(t=>t.hobby==='sewing'))
console.log('people',town.people.length,'sewing',tailors.length,'13+',tailors.filter(p=>p.age>=13).length)
console.log('home models',readdirSync('public/assets/things/hobby-and-sports-gear-home').filter(n=>n.startsWith('machine-')))
for(const kind of ['open','clear','wall']){
 const seen=resolve({x:0,y:0,z:2,yaw:0,world:'E5'},
  {world:'E5',revision:1,points:[{x:0,y:1.58,z:0,role:'cloth',detail:'appearance',value:'cape'}]},
  {light:()=>1,hits:()=>[{id:'layer',kind}]})
 assert.equal(!!seen.visible,kind!=='wall')
 console.log(kind,seen.visible?.points[0]?.value)
}
for(const [product,stock] of [['drawstring-bag','cotton-cloth'],['fabric-patch','cotton-cloth'],['bucket-hat','denim-cloth']]){
 for(const mode of ['fail','pass','power','miss']){
  const inv=createInventory(undefined,()=>true),id='fixture',unit=itemId(id,id)
  const place={anchor:id,city:'waterloo',room:'E5',level:1}
  const bins={input:bin([500,450,140],5000,4),output:{...bin([400,300,150],2000,1),separate:true}}
  inv.register(id,1,{units:[{key:id,owner:'shop',place:{anchor:id,offsite:true},
   def:{fixed:true,kind:'store',mass:52000,size:[1100,700,1350],bins}}]})
  const run=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),api=run.service
  let power=true
  api.registerActor('player',{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
  api.registerStation({id,family:'sewing-table',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
   tools:[{id:'needle',capability:'sewing',level:1,powered:true}],
   input:{unit,slot:'input'},output:{unit,slot:'output'},
   sample:()=>({open:true,permitted:true,power,tip:mode==='miss'?.021:.020})})
  assert.equal(api.supply('player',stock,stock,'player',{parent:unit,slot:'input'},id).status,'committed')
  const p=api.preview('player',id,key(product,'sew'))
  assert.ok(p.plan,p.reason)
  run.test.force(p.failure-Number(mode==='fail'))
  const events=[]
  api.subscribe({},e=>events.push(e))
  assert.equal(api.start(p.plan,api.nextStart('player')).status,'started')
  for(let tick=1;tick<=Math.round(p.seconds*100);tick++){
   if(mode==='power'&&tick===50)power=false
   run.advance(.01)
  }
  const results=events.filter(e=>e.type==='result')
  assert.equal(results.length,Number(['pass','fail'].includes(mode)))
  const outcome=results[0]?.result
  if(mode==='pass'){
   assert.equal(outcome.outcome,'made')
   assert.equal(api.collect('player',id,outcome.item).status,'committed')
   assert.equal(api.collect('player',id,outcome.item).status,'refused')
   const restored=createInventory(structuredClone(inv.save()),()=>true)
   const replay=createCrafting({inventory:restored,minute:()=>720,clear:()=>true,saved:run.save()})
   assert.equal(replay.service.product(outcome.item).holder,'player')
   replay.dispose()
  }else if(mode==='fail')assert.equal(outcome.outcome,'failed')
  else assert.ok(events.some(e=>e.type===(mode==='power'?'cancel':'miss')))
  console.log(product,mode,p.seconds,p.failure,p.quality,outcome?.waste,events.map(e=>e.type).join(' '))
  run.dispose()
 }
}

// The large store is an inferred test fixture. Check the real bills against it.
const large=[1100,500,300]
let passed=0
for(const product of rows)for(const route of product.routes){
 const inv=createInventory(undefined,()=>true),unit=itemId('large','store')
 const place={anchor:'large',city:'kitchener',room:'test',level:1}
 const bins={input:bin(large,5000,8),output:{...bin(large,2000,1),separate:true}}
 inv.register('large',1,{units:[{key:'store',owner:'shop',place:{anchor:'large',offsite:true},
  def:{fixed:true,kind:'store',mass:52000,size:[1200,700,1350],bins}}]})
 const run=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),api=run.service
 api.registerActor('player',{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
 api.registerStation({id:'large',family:'sewing-table',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
  tools:route.needs.map(n=>({id:n.capability,capability:n.capability,level:n.level})),
  input:{unit,slot:'input'},output:{unit,slot:'output'}})
 for(const slot of route.slots){
  const supply=api.supply('player',slot.id,slot.require.form,'player',{parent:unit,slot:'input'},'fixture')
  assert.equal(supply.status,'committed',product.id+' '+slot.id)
 }
 const p=api.preview('player','large',key(product.id,route.id))
 assert.ok(p.plan,product.id+' '+p.reason)
 run.test.force(99)
 assert.equal(api.start(p.plan,api.nextStart('player')).status,'started')
 run.advance(p.seconds)
 const output=api.waiting('player','large')
 assert.equal(output?.def.kind,product.id)
 assert.equal(api.collect('player','large',output.id).status,'committed')
 passed++
 run.dispose()
}
assert.equal(passed,60)
console.log('large tray collects',passed)
