// Run with Node 24 from source. Read definitions, generated asset budgets and the two placement schedules.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {machine} from '../../../../src/things/makerspace-equipment/machines.ts'
import {products,materials} from '../../../../src/things/crafting-system/catalogue.ts'
import {engWorld,engYaw} from '../../../../src/eng-plan.ts'
console.log('consumers',load().filter(x=>x.deps.includes('laser-cutting-and-cnc')).map(x=>x.id))
for(const kind of ['laser','router']){
  const m=machine(kind),rows=products.flatMap(p=>p.routes.filter(r=>r.families.includes(m.family)).map(r=>[p,r]))
  console.log(kind,'products',new Set(rows.map(([p])=>p.id)).size,'routes',rows.length)
  for(const [file,asset] of Object.entries(m.asset.files)){
    const parts=Object.entries(asset.parts)
    const cost=list=>['triangles','colourDraws','shadowDraws'].map(k=>list.reduce((n,[,v])=>n+v[k],0))
    console.log(file,'all',cost(parts),'without stock or product',cost(parts.filter(([id])=>!['stock','product'].includes(id))))
  }
  console.log('stores',m.data.stores.map(s=>[s.id,s.types.length,s.inside,s.grams]))
}
for(const id of ['acrylic-sheet','thin-birch-ply','cardboard-sheet','plywood-sheet','dough-scraper','drill-template','bat-house-panel']){
  const d=[...materials,...products].find(v=>v.id===id).def
  console.log(id,d.mass,d.size)
}
console.log('feet',engWorld(-20.759,52.5),'yaw',engYaw,'wide target',engWorld(-20.759,51),'detail target',engWorld(-20.759,51.1))
const table=readFileSync('design/specs/campus-maker-spaces.md','utf8').split('\n').filter(l=>l.startsWith('| E5 ')&&/\| E5 [NSU]\d /.test(l))
console.log('teams',table.map(l=>l.split('|')[1].trim()).join(', '))
// Reconcile the maker schedule with the additional hosted laser and router observations in Coverage.
import {catalogue,sites,access} from '../../../../src/things/makerspace-equipment/sites.ts'
const installed=sites.flatMap(catalogue).filter(r=>['laser','router'].includes(r.kind))
const schedule=Object.fromEntries(Object.entries(Object.groupBy(installed,r=>r.site)).map(([id,rows])=>
  [id,['laser','router'].map(kind=>rows.filter(r=>r.kind===kind).length)]))
for(const row of installed)console.log(row.id,row.variant,row.bed,access(row,{year:2026,month:10,day:6,minute:720},
  {member:true,venture:true,trained:true,academic:true}).permitted)
const additional={DWE:[1,1],ECH:[1,0],IA:[1,0],Kwartzlab:[0,1]}
for(const group of [schedule,additional])console.log(Object.keys(group),[0,1].map(i=>Object.values(group).reduce((n,row)=>n+row[i],0)))

// Isolate the two fit failures with the actual store geometry, then try a larger store.
// Use real Crafting and Inventory, never change game data or assets.
import {createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../../src/things/inventory-and-ownership/graph.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
import assert from 'node:assert/strict'
for(const [kind,product,route,material,waste] of [
  ['laser','folding-lantern','laser-2','cardboard-sheet',100],
  ['router','bat-house-panel','route','plywood-sheet',1800]
])for(const wide of [false,true]){
  const inv=createInventory(undefined,()=>true),machineSpec=machine(kind),label='fixture',unit=itemId(label,label)
  const [a,b]=machineSpec.data.stores,place={anchor:label,city:'waterloo',room:'E5',level:1}
  const input=bin(wide&&kind==='laser'?[1100,750,140]:a.inside,5000,4)
  const output={...bin(wide&&kind==='router'?[520,320,150]:b.inside,2000,1),separate:true}
  inv.register(label,1,{units:[{key:label,owner:'shop',place:{anchor:label,offsite:true},
    def:{fixed:true,kind:'store',mass:machineSpec.mass,size:machineSpec.size,bins:{input,output}}}]})
  const runtime=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),c=runtime.service
  c.registerActor('player',{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
  c.registerStation({id:label,family:machineSpec.family,place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
    tools:[{id:kind,capability:machineSpec.capability,level:2,powered:true,maxLength:kind==='laser'?(wide?1244:900):1500}],
    input:{unit,slot:'input'},output:{unit,slot:'output'}})
  const supply=c.supply('player',material,material,'player',{parent:unit,slot:'input'},'fixture')
  const preview=c.preview('player',label,key(product,route)),events=[]
  c.subscribe({},e=>events.push(e))
  runtime.test.force(99)
  if(preview.plan){
    assert.equal(c.start(preview.plan,1).status,'started')
    for(let i=0;i<3060;i++)runtime.advance(.01)
  }
  const result=events.find(e=>e.type==='result')?.result
  console.log(kind,wide?'wider':'original',supply.status,supply.reason??'',preview.status,preview.reason??'',
    events.map(e=>e.type).join(' '),result?.waste??'no delivery')
  if(wide){
    assert.equal(result?.waste,waste)
    assert.equal(c.collect('player',label,result.item).status,'committed')
    assert.equal(c.collect('player',label,result.item).status,'refused')
  }else{
    assert.equal(result,undefined)
    if(kind==='laser')assert.equal(supply.reason,'size')
    else assert.equal(events.at(-1)?.type,'clearance')
  }
  runtime.dispose()
}
