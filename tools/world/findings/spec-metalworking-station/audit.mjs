// Run with Node 24 from source. These are disposable service fixtures, never installed stations.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {products,materials} from '../../../../src/things/crafting-system/catalogue.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
import {createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../../src/things/inventory-and-ownership/graph.ts'

console.log('consumers',load().filter(r=>r.deps.includes('metalworking-station')).map(r=>r.id))
const shop=readFileSync('src/project-shop.ts','utf8')
const columns=shop.match(/for\(const x of \[([\d.,]+)\]\)\{\s+m.frame\(x,0,-5.965/)[1].split(',').map(Number)
assert.ok(shop.includes('column(m,x<33)')&&shop.includes('37.423,0,-6.091'))
console.log('PSE mills, press, lathe',columns.filter(x=>x<33),columns.filter(x=>x>=33),37.423)
const byKind=['cell','lathe','mill','press']
// The first four rows are E5 1101, team bays, PSE and E3. Then CPH, PHY, ECH and Kwartzlab.
const sites=[[0,2,2,2],[4,0,0,0],[0,1,2,1],[2,2,7,1],[0,0,1,0],[0,2,2,2],[1,0,0,0],[1,1,1,1]]
const fixed=byKind.map((_,i)=>sites.reduce((n,r)=>n+r[i],0))
console.log('chosen institutional inventory',fixed,fixed.reduce((n,x)=>n+x,0))
console.log('base products',products.length)
const codes={T:'steel-tube',F:'flat-bar',R:'steel-rod',S:'steel-sheet',C:'caster-set',B:'brass-bar',H:'spring-steel'}
const stock=Object.fromEntries(Object.entries(codes).map(([k,id])=>[k,materials.find(m=>m.id===id)]))
for(const [k,m] of Object.entries(stock))console.log(k,m.id,m.def.mass,m.def.size.join('x'),m.properties.material)
const specs=[
 ['sill-frame',0,2,2200,[550,350,40],'support','jig','rails',2,'TF','FFF'],
 ['parcel-cage',0,3,1800,[300,200,200],'protect','carrier','parcels',1,'RRRRS','RRRRR'],
 ['parts-cart',0,3,2700,[500,300,240],'haul','bench','trays',2,'TSC','FFSC'],
 ['pivot-pin',1,2,22,[60,8,8],'align','hinge','leaves',2,'R','B'],
 ['slide-key',2,2,60,[100,20,4],'align','slide','travel',30,'F','H'],
 ['hanger-plate',3,1,90,[120,25,4],'mount','rack','hooks',2,'F','H']
]
const rows=specs.map(([id,k,d,mass,size,use,on,field,by,...bills])=>{
 const family='steel-'+byKind[k]
 const routes=bills.map((bill,i)=>{
  const slots=[...bill].map((c,j)=>{
   const m=stock[c],[length_mm,width_mm,thickness_mm]=m.def.size
   return {id:'s'+j,name:m.id,source:m.sources.join(' or '),require:{...m.properties,mass_g:m.def.mass,length_mm,width_mm,thickness_mm}}
  })
  const needs=(k?[['','turning','milling','drilling'][k]]:['metal-cutting','metal-joining']).map(capability=>({capability,level:2,covers:'s0',works:'s0'}))
  return {id:i?'b':'a',name:bill,verb:'Work',families:[family],discipline:'metal',difficulty:d,needs,slots,loss:'s0'}
 })
 return {id,name:id,def:{kind:id,mass,size,hands:k?1:2},use,effect:{on,field,by},routes}
})
for(const p of rows)for(const r of p.routes)for(const outcome of ['failed','made','missed','denied','restart','taken']){
 const inv=createInventory(undefined,()=>true),label='sample',unit=itemId(label,label)
 const place={anchor:label,city:'waterloo',room:'PSE',level:1}
 const bins={input:bin([1050,350,150],6000,5),output:{...bin([560,360,250],3000,1),separate:true}}
 inv.register(label,1,{units:[{key:label,owner:'shop',place:{anchor:label,offsite:true},def:{fixed:true,kind:'store',mass:40000,size:[1200,800,850],bins}}]})
 const run=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),api=run.service
 api.registerRecipes('probe',1,rows)
 let power=true,room=place.room
 api.registerActor('player',{read:()=>({...place,room,feet:{x:0,y:0,z:.8},ready:true})})
 api.registerStation({id:label,family:r.families[0],place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
  tools:r.needs.map(n=>({id:n.capability,capability:n.capability,level:2,powered:true,maxLength:1000,materials:r.families[0]==='steel-cell'?['steel']:['steel',r.families[0]==='steel-lathe'?'brass':'spring-steel']})),
  sample:()=>({open:true,permitted:outcome!=='denied',power,tip:outcome==='missed'?.021:.02}),
  input:{unit,slot:'input'},output:{unit,slot:'output'}})
 for(const s of r.slots){
  const disputed=outcome==='taken'&&s.id==='s0'
  const delivery=api.supply('player',s.id,s.name,disputed?'p0001':'player',{parent:unit,slot:'input'},'fixture')
  assert.equal(delivery.status,'committed')
  if(disputed)assert.equal(api.take('player',delivery.id,{case:'case-1',location:'PSE'}).status,'committed')
 }
 const plan=api.preview('player',label,key(p.id,r.id))
 if(outcome==='denied'){assert.equal(plan.reason,'permission');run.dispose();continue}
 assert.ok(plan.plan,plan.reason)
 const events=[]
 api.subscribe({},e=>events.push(e))
 run.test.force(plan.failure-(outcome==='failed'?1:0))
 assert.equal(api.start(plan.plan,api.nextStart('player')).status,'started')
 if(outcome==='restart'){
  run.advance(plan.seconds-.11)
  power=false
  run.advance(.01)
  assert.equal(events.at(-1).type,'cancel')
  assert.equal(events.at(-1).reason,'power')
  assert.equal(api.practice('player','metal').points,0)
  power=true
  const again=api.preview('player',label,key(p.id,r.id))
  assert.deepEqual(again.units,plan.units)
  assert.equal(api.start(again.plan,api.nextStart('player')).status,'started')
 }
 for(let i=0;i<Math.round(plan.seconds*100);i++)run.advance(.01)
 const results=events.filter(e=>e.type==='result')
 assert.equal(results.length,outcome==='missed'?0:1)
 if(outcome==='missed'){
  assert.deepEqual(events.map(e=>e.type),['begin','started','peak','miss','finish'])
 }else{
  const result=results[0].result
  assert.equal(result.outcome,outcome==='failed'?'failed':'made')
  if(result.outcome==='made'){
   assert.equal(result.waste,plan.waste)
   if(outcome==='taken'){
    assert.deepEqual(api.product(result.item).history.claims,['case-1'])
    assert.equal(inv.get(result.item).owner,'p0001')
   }
   room='E5'
   assert.equal(api.collect('player',label,result.item).status,'refused')
   room=place.room
   if(outcome==='made')console.log(p.id,r.id,plan.seconds,plan.failure,plan.quality,result.waste,r.slots[0].require.mass_g)
   assert.equal(api.collect('player',label,result.item).status,'committed')
   assert.equal(inv.get(result.item).grip,p.def.hands)
   assert.equal(api.collect('player',label,result.item).status,'refused')
   const effects=[]
   api.registerVessel({id:'target',use:p.use,on:p.effect.on,read:()=>({open:true,point:{x:0,y:1.05,z:0}}),mix:e=>effects.push(e)})
   assert.equal(api.use('player',result.item).status,'used')
   assert.equal(effects.length,1)
   assert.deepEqual(effects[0].effect,p.effect)
   if(outcome==='taken')assert.ok(api.delivery('player',result.item,'p0001',300,{actor:'p0001',slot:'right'}).reason)
   const restored=createInventory(structuredClone(inv.save()),()=>true)
   const second=createCrafting({inventory:restored,minute:()=>720,clear:()=>true,saved:run.save()})
   second.service.registerRecipes('probe',1,rows)
   assert.equal(second.service.product(result.item).uses,plan.quality-1)
   if(outcome==='taken')assert.deepEqual(second.service.product(result.item).thefts,['case-1'])
   second.dispose()
  }else assert.equal(result.waste,r.slots[0].require.mass_g)
 }
 assert.equal(api.waiting('player',label),undefined)
 run.dispose()
}
console.log('passed',rows.reduce((n,p)=>n+p.routes.length*6,0),'service cases')
const homes=[0,49,50,99,249,250,500,1000].map(n=>{
 const eligible=Math.min(10,Math.floor(n/50)),lathes=Math.floor(eligible/5)
 return [n,eligible-lathes,lathes]
})
console.log('chosen home controls, eligible / cells / lathes',homes)
const units=fixed.reduce((a,b)=>a+b)+2*10
const triangles=[10000,3000,750].map(n=>n*units),calls=[10,5,3].map(n=>n*units)
const mips=Array.from({length:10},(_,i)=>512>>i)
console.log('maximum',units,triangles,calls,'atlas bytes',
 mips.reduce((n,w)=>n+3*16*Math.ceil(w/4)**2,0),mips.reduce((n,w)=>n+3*4*w*w,0))
