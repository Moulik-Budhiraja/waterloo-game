// From source, read the shipping catalogue and test its existing routes, without changing the game.
import {products,materials} from '../../../../src/things/crafting-system/catalogue.ts'
import {strokes,runs,quality,risk} from '../../../../src/things/crafting-system/rules.ts'
import {readFileSync} from 'node:fs'
const bills=[
 ['cable-clip','print','print-filament'],
 ['dough-scraper','laser','acrylic-sheet'],
 ['drill-template','route','plywood-sheet'],
 ['bike-tail-light','solder','led-strip','battery-pack'],
 ['napkin-ring','sew','leather-offcut'],
 ['wooden-spoon','blank','hardwood-blank'],
 ['gear-reducer','wrench','steel-sheet','bearing-set']
]
for(const [product,route,...bill] of bills){
 const p=products.find(x=>x.id===product),r=p.routes.find(x=>x.id===route),d=r.difficulty
 const stock=bill.map(id=>materials.find(x=>x.id===id).def)
 console.log([p.id,r.id,...r.families,r.needs.map(t=>[t.capability,t.level]),d,r.machine?.valueOf()?runs[d-1]+.6:strokes[d-1]*.6,
  risk(d,0,0),quality(d,0,0),stock.reduce((a,b)=>a+b.mass,0),p.def.mass,p.def.size,p.use,p.effect])
}
const src=readFileSync('src/eng-foyer.ts','utf8').split('export function garage(')[1]
const n=Number(src.match(/for\(let j=0;j<(\d+);j\+\+\)/)[1])
if(!src.includes('if(j)workBay')||!src.includes('if(j<=2)workBay')||!src.includes('if(main)workBay'))throw Error('Review bay count')
const bays=Array.from({length:n},(_,j)=>[...(j?[j]:[]),...(j<=2?[7+j]:[])]).flat().concat(6).sort()
console.log({bays})
// Chosen installation schedule in spec order. First 3 categories are the automated tools.
const rows=[[35,2,0,0,0,0,0],[0,0,1,0,0,2,1],[0,2,1,0,0,0,0],[2,0,0,0,0,2,0],
 [0,0,0,5,0,4,0],[2,1,0,1,0,2,1],[1,0,0,0,0,0,0],[2,1,1,1,1,2,1],[2,0,0,2,2,0,0]]
const totals=bills.map((_,i)=>rows.reduce((n,row)=>n+row[i],0))
console.log({totals,all:totals.reduce((a,b)=>a+b,0)})

// Exercise the existing service in isolation at the failure boundary for each sample bill.
import assert from 'node:assert/strict'
import {createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../../src/things/inventory-and-ownership/graph.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
for(const [index,[product,route,...bill]] of bills.entries())for(const pass of [false,true]){
 const inv=createInventory(undefined,()=>true)
 const label='fixture',unit=itemId(label,label),place={anchor:label,city:'waterloo',room:'E5',level:1}
 const box=[[500,450,140],[950,650,140],[1050,650,140]][index]??(index===6?[600,450,140]:[500,450,140])
 const bins={input:bin(box,5000,4),output:{...bin([400,300,150],2000,1),separate:true}}
 inv.register(label,1,{units:[{key:label,owner:'shop',place:{anchor:label,offsite:true},def:{fixed:true,kind:'store',mass:45000,size:[2100,1750,1750],bins}}]})
 const runtime=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37})
 const api=runtime.service,r=products.find(p=>p.id===product).routes.find(r=>r.id===route)
 api.registerActor('player',{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
 api.registerStation({id:label,family:r.families[0],place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
  tools:r.needs.map(n=>({id:n.capability,capability:n.capability,level:n.level,powered:index<5,maxLength:index===2?1500:900})),
  input:{unit,slot:'input'},output:{unit,slot:'output'}})
 for(const m of bill){
  const s=api.supply('player',m,m,'player',{parent:unit,slot:'input'},'fixture')
  assert.equal(s.status,'committed',s.reason)
 }
 const preview=api.preview('player',label,key(product,route))
 assert.ok(preview.plan,preview.reason)
 const roll=preview.failure-(pass?0:1),events=[]
 runtime.test.force(roll)
 api.subscribe({},e=>events.push(e))
 assert.equal(api.start(preview.plan,api.nextStart('player')).status,'started')
 for(let i=0;i<Math.round(preview.seconds*100);i++)runtime.advance(.01)
 const results=events.filter(e=>e.type==='result')
 assert.equal(results.length,1)
 const result=results[0].result
 assert.equal(result.outcome,pass?'made':'failed')
 if(pass){
  assert.equal(api.waiting('player',label).id,result.item)
  assert.equal(api.collect('player',label,result.item).status,'committed')
  assert.equal(inv.get(result.item).holder,'player')
  assert.equal(api.collect('player',label,result.item).status,'refused')
  const output=products.find(p=>p.id===product),events=[]
  api.registerVessel({id:'target',use:output.use,on:output.effect.on,
   read:()=>({open:true,point:{x:0,y:1.05,z:0}}),mix:e=>events.push(e)})
  assert.equal(api.use('player',result.item).status,'used')
  assert.equal(events.length,1)
  assert.deepEqual(events[0].effect,output.effect)
  const restored=createInventory(structuredClone(inv.save()),()=>true)
  const replay=createCrafting({inventory:restored,minute:()=>720,clear:()=>true,saved:runtime.save()})
  const kept=replay.service.product(result.item)
  assert.equal(kept.holder,'player')
  assert.equal(kept.uses,preview.quality-1)
  assert.equal(kept.definition,product)
  replay.dispose()
 }else assert.equal(api.waiting('player',label),undefined)
 console.log(product,roll,result.outcome,result.waste,events.map(e=>e.type).join(' '))
 runtime.dispose()
}
