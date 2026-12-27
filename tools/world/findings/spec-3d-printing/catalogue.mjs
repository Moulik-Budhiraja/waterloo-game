// Run with Node 24 from the game root. Measure catalogue rows, not installed rooms.
import {machine} from '../../../../src/things/makerspace-equipment/machines.ts'
import {sites,catalogue} from '../../../../src/things/makerspace-equipment/sites.ts'
import {readAsset,costFor} from '../../../../src/things/asset-pipeline/index.ts'
import {load} from '../../wishlist.mjs'
import {products,materials} from '../../../../src/things/crafting-system/catalogue.ts'
import {runs,risk,quality} from '../../../../src/things/crafting-system/rules.ts'
const placements=sites.flatMap(catalogue)
const printers=placements.filter(row=>row.family==='3d-printer')
const rows=[]
for(const product of products)for(const route of product.routes){
  const tool=route.needs.find(n=>n.capability==='printing')
  if(!tool)continue
  const stock=route.slots.map(s=>materials.find(m=>m.properties.form===s.require.form&&m.properties.material===s.require.material))
  const d=route.difficulty
  rows.push({product:product.id,route:route.id,level:tool.level,stock:stock.map(m=>m.id),
    loss:route.loss,grams:stock.reduce((n,m)=>n+m.def.mass,0),result:product.def.mass,
    size:product.def.size,run:runs[d-1],risk:risk(d,0,0),quality:quality(d,0,0),effect:product.effect})
}
function count(list){
  return {routes:list.length,results:new Set(list.map(r=>r.product)).size}
}
const basic=rows.filter(r=>r.level===1)
const fits=basic.filter(r=>r.stock.length<=4&&Math.max(...r.size)<=256)
const printer=machine('printer')
const manifest=readAsset(printer.asset)
const output=printer.data.stores.find(s=>s.id==='output')
// All six rotations are permitted here. Pair the shortest axes first.
const sorted=axes=>[...axes].sort((a,b)=>a-b)
const opening=sorted(output.opening)
const tray=fits.filter(r=>sorted(r.size).every((n,i)=>n<=opening[i]))
const samples=['cable-clip','camera-mount','earbud-case','gear-set','hinge-pair']
console.log(JSON.stringify({
  consumers:load().filter(i=>i.deps.includes('3d-printing')).map(i=>i.id).sort(),
  registry:{total:placements.length,printers:printers.length,unique:new Set(printers.map(row=>row.id)).size,
    sites:Object.fromEntries(sites.map(site=>[site,printers.filter(r=>r.site===site).length])),
    variants:Object.fromEntries(Object.entries(Object.groupBy(printers,r=>r.variant)).map(([k,v])=>[k,v.length]))},
  all:count(rows),basic:count(basic),withinBedAndSlotCount:count(fits),
  stockAndOutputScreen:count(tray),opening,
  costs:[0,1,2].map(level=>costFor(manifest,'printer',level,{instance:'fixture'},1)),
  excluded:basic.filter(r=>!tray.includes(r)),examples:fits.filter(r=>samples.includes(r.product)&&r.route==='print')
},null,2))

// Optional service probe, using the stock machine stores and an isolated operator.
if(process.argv.includes('--exercise')){
  const {createInventory,itemId,key}=await import('../../../../src/things/inventory-and-ownership/index.ts')
  const {createCrafting}=await import('../../../../src/things/crafting-system/index.ts')
  const {default:assert}=await import('node:assert/strict')
  const bins=Object.fromEntries(printer.data.stores.map(s=>[s.id,s]))
  const id='test',unit=itemId(id,id),place={anchor:id,city:'waterloo',room:'E5',level:1}
  for(const row of basic){
    const inv=createInventory(undefined,()=>true)
    inv.register(id,1,{units:[{key:id,owner:'shop',place:{anchor:id,offsite:true},
      def:{fixed:true,kind:'store',mass:printer.mass,size:printer.size,bins}}]})
    const runtime=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37})
    const c=runtime.service
    try{
      c.registerActor('player',{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
      c.registerStation({id,family:printer.family,place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
        tools:[{id:'head',capability:printer.capability,level:1,powered:true,maxLength:256}],
        input:{unit,slot:'input'},output:{unit,slot:'output'}})
      for(const [i,m] of row.stock.entries()){
        const supply=c.supply('player','lot-'+i,m,'player',{parent:unit,slot:'input'},'fixture')
        if(supply.status!=='committed'){
          assert.equal(i,bins.input.count)
          console.log(row.product,row.route,'input',supply.reason)
          break
        }
      }
      const preview=c.preview('player',id,key(row.product,row.route))
      if(!tray.includes(row)){
        console.log(row.product,row.route,'preview',preview.status,preview.reason)
        continue
      }
      assert.ok(preview.plan,preview.reason)
      runtime.test.force(99)
      assert.equal(c.start(preview.plan,c.nextStart('player')).status,'started')
      runtime.advance(preview.seconds)
      const result=c.waiting('player',id)
      assert.equal(result?.def.kind,row.product)
      assert.equal(c.collect('player',id,result.id).status,'committed')
      assert.equal(c.collect('player',id,result.id).status,'refused')
      console.log(row.product,row.route,'collected',result.gross)
    }finally{runtime.dispose()}
  }
}
