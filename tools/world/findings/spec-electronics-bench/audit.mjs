// From the game root with Node 24. No renderer, new recipes or live inventory writes.
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {products,materials} from '../../../../src/things/crafting-system/catalogue.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
import {createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../../src/things/inventory-and-ownership/graph.ts'

const family='electronics-bench'
const input=[500,450,140],output=[400,300,150]
const fits=(size,box)=>size.toSorted((a,b)=>b-a).every((v,i)=>v<=box[i])
const rows=products.flatMap(p=>p.routes.filter(r=>r.families.includes(family)).map(r=>{
  const bill=r.slots.map(s=>materials.find(m=>m.id===s.require.form))
  const grams=bill.reduce((n,m)=>n+m.def.mass,0)
  const inTray=bill.length<=4&&grams<=5000&&bill.every(m=>fits(m.def.size,input))
  const onShelf=p.def.mass<=2000&&fits(p.def.size,output)
  return {p,r,bill,grams,inTray,onShelf}
}))
const count=pick=>Object.fromEntries(Object.entries(Object.groupBy(rows,pick)).map(([k,v])=>[k,v.length]))
console.log('Consumers',load().filter(i=>i.deps.includes(family)).map(i=>i.id).sort())
console.log('Results',new Set(rows.map(x=>x.p.id)).size,'routes',rows.length,count(x=>x.r.id.split('-')[0]))
console.log('Difficulties',count(x=>x.r.difficulty),'input/output',count(x=>[x.inTray,x.onShelf].join('/')))
for(const {p,r,inTray,onShelf} of rows)if(!inTray||!onShelf)console.log(p.id,r.id,inTray,onShelf)
let runs=0
for(const {p,r,bill,grams,inTray,onShelf} of rows){
  if(!inTray||!onShelf)continue
  for(const success of [false,true]){
    const inv=createInventory(undefined,()=>true)
    const id='test',unit=itemId(id,id),place={anchor:id,city:'waterloo',room:'E5',level:1}
    const bins={input:bin(input,5000,4),output:{...bin(output,2000,1),separate:true}}
    inv.register(id,1,{units:[{key:id,owner:'team',place:{anchor:id,offsite:true},
      def:{fixed:true,kind:'store',mass:48000,size:[1200,1350,750],bins}}]})
    const runtime=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37})
    const api=runtime.service,actor='player',point={x:0,y:1.05,z:0}
    api.registerActor(actor,{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
    api.registerStation({id,family,place,base:{...point,y:0},point,slots:1,equipment:unit,
      tools:r.needs.map(n=>({id:n.capability,capability:n.capability,level:n.level,powered:true})),
      input:{unit,slot:'input'},output:{unit,slot:'output'}})
    bill.forEach((m,i)=>{
      const stock=api.supply(actor,r.slots[i].id,m.id,actor,{parent:unit,slot:'input'},'fixture')
      assert.equal(stock.status,'committed',p.id+' '+stock.reason)
    })
    const plan=api.preview(actor,id,key(p.id,r.id))
    assert.ok(plan.plan,p.id+' '+plan.reason)
    const roll=plan.failure-(success?0:1),events=[]
    runtime.test.force(roll)
    api.subscribe({},e=>events.push(e))
    assert.equal(api.start(plan.plan,api.nextStart(actor)).status,'started')
    runtime.advance(plan.seconds)
    const results=events.filter(e=>e.type==='result')
    assert.equal(results.length,1,p.id)
    const result=results[0].result
    assert.equal(result.outcome,success?'made':'failed')
    assert.equal(result.waste,success?grams-p.def.mass:bill[r.slots.findIndex(s=>s.id===r.loss)].def.mass)
    if(success){
      const item=result.item
      assert.equal(api.collect(actor,id,item).status,'committed')
      assert.equal(api.collect(actor,id,item).status,'refused')
      const effects=[]
      api.registerVessel({id:'target',use:p.use,on:p.effect.on,read:()=>({open:true,point}),mix:e=>effects.push(e)})
      assert.equal(api.use(actor,item).status,'used')
      assert.deepEqual(effects.map(e=>e.effect),[p.effect])
      const restored=createCrafting({inventory:createInventory(structuredClone(inv.save()),()=>true),
        minute:()=>720,clear:()=>true,saved:runtime.save()})
      assert.equal(restored.service.product(item).uses,plan.quality-1)
      restored.dispose()
    }else assert.equal(api.waiting(actor,id),undefined)
    if(['bike-tail-light','extension-cord','line-following-robot'].includes(p.id))
      console.log(p.id,r.id,roll,result.outcome,result.waste,events.map(e=>e.type).join(' '))
    runtime.dispose()
    runs++
  }
}
console.log('Completed trials',runs)

const {readFileSync}=await import('node:fs')
const campus=readFileSync('design/specs/campus-maker-spaces.md','utf8').split('\n')
  .filter(line=>line.startsWith('| ')&&line.split('|')[3]?.includes('electronics'))
const seats=campus.reduce((sum,line)=>sum+Number(line.split('|')[3].match(/(\d+) electronics/)?.[1]??1),0)
console.log('Campus',campus.map(line=>line.split('|')[1].trim()),seats)
console.log('Combined with Laurier, Kwartzlab and E5 6012',seats+2+1+9)
const {sites,catalogue}=await import('../../../../src/things/makerspace-equipment/sites.ts')
const benches=sites.flatMap(catalogue).filter(row=>row.family===family)
console.log('Equipment',benches.length,benches.map(row=>row.id))
for(const level of [0,1,2]){
  const bytes=readFileSync('public/assets/things/makerspace-equipment/solder/solder-l'+level+'.glb')
  const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
  const primitives=gltf.meshes.flatMap(m=>m.primitives)
  console.log('L'+level,primitives.length,'primitives',primitives.reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0),'triangles')
}
