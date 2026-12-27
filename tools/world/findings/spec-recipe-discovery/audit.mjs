// Node 24, from the game root. Read-only, using local catalogue and isolated services.
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {fits,materials,products,properties} from '../../../../src/things/crafting-system/catalogue.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
import {rangeBeacon} from '../../../../src/things/electronics-bench/beacon.ts'
import {bin,createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {sites,catalogue} from '../../../../src/things/makerspace-equipment/sites.ts'

const all=[...products,rangeBeacon]
const team=['carbon-drone-frame','inspection-rover','delivery-robot']
const teardown=['bike-tail-light','desk-fan','portable-radio','alarm-clock','line-following-robot','doorbell']
const group=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,a])=>[k,a.length]))
const open=all.filter(p=>!team.includes(p.id))
const equipment=sites.flatMap(catalogue)
const routes=a=>a.flatMap(p=>p.routes)
console.log('Dependants',load().filter(i=>i.deps.includes('recipe-discovery')).map(i=>i.id))
console.log('Base, base routes, materials',products.length,routes(products).length,materials.length)
console.log('With beacon, routes, public, public routes',all.length,routes(all).length,open.length,routes(open).length)
console.log('Public by first discipline',group(open,p=>p.routes[0].discipline))
console.log('Team',all.filter(p=>team.includes(p.id)).map(p=>[p.id,p.routes.length]))
console.log('Teardown',open.filter(p=>teardown.includes(p.id)).map(p=>[p.id,p.def.mass,p.def.size]))
console.log('Sites, IDs, cities',sites.length,new Set(equipment.map(p=>p.id)).size,group(equipment,p=>p.city))
console.log('Electronics rooms',equipment.filter(p=>p.family==='electronics-bench').map(p=>p.id))

// Inspect the current one-use API with no discovery implementation or UI.
const id='test',actor='player',lamp='bike-tail-light',route=key(lamp,'solder')
function trial(variant){
  const inv=createInventory(undefined,()=>true),unit=itemId(id,id)
  const bins={input:bin([500,450,140],5000,4),output:{...bin([400,300,150],2000,1),separate:true}}
  inv.register(id,1,{units:[{key:id,owner:'team',place:{anchor:id,offsite:true},
    def:{fixed:true,kind:'store',mass:48000,size:[1200,1350,750],bins}}]})
  const run=createCrafting({inventory:inv,minute:()=>720,seed:37,clear:()=>true})
  try{
    const c=run.service,place={anchor:id,city:'waterloo',room:'E5',level:1}
    let room=place.room
    c.registerActor(actor,{read:()=>({...place,room,feet:{x:0,y:0,z:.8},ready:true})})
    c.registerStation({id,family:'electronics-bench',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,equipment:unit,
      tools:[{id:'iron',capability:'soldering',level:1,powered:true}],sample:()=>({power:true,open:true,permitted:true,tip:variant==='miss'?.021:0}),
      input:{unit,slot:'input'},output:{unit,slot:'output'}})
    let state='hidden',spent=0
    c.registerKnowledge({read:(a,p)=>a===actor&&p===lamp?state:'hidden',
      allow:(a,t,r)=>a===actor&&t==='try1'&&r===route,spend:()=>spent++})
    const shapes=[]
    for(state of ['hidden','seen','known']){
      const rows=c.list(actor,id)
      if(state==='seen')assert.deepEqual(Object.keys(rows[0]).sort(),['silhouette','status'])
      shapes.push(rows.length)
    }
    assert.deepEqual(shapes,[0,1,2])
    state='seen'
    const pins={}
    for(const kind of ['led-strip','battery-pack']){
      const m=c.material(kind)
      assert.ok(c.candidates(properties(m,m.def)).includes(route))
      const result=c.supply(actor,kind,kind,actor,{parent:unit,slot:'input'},'fixture')
      assert.equal(result.status,'committed')
      pins[kind]=result.id
    }
    const preview=token=>c.preview(actor,id,route,pins,token)
    assert.equal(preview('wrong').reason,'unknown')
    const p=preview('try1')
    assert.ok(p.plan,p.reason)
    const receipts=[],events=[]
    c.observe(r=>receipts.push(r))
    c.subscribe({actor},e=>events.push(e.type))
    run.test.force(variant==='loss'?9:10)
    if(variant==='away')room='E6'
    const start=c.start(p.plan,c.nextStart(actor))
    if(variant==='away'){
      assert.equal(start.status,'refused')
      assert.equal(spent,0)
      room=place.room
      assert.ok(preview('try1').plan)
    }else{
      assert.equal(start.status,'started')
      assert.equal(spent,1)
      assert.equal(preview('try1').reason,'unknown')
      run.advance(2.29)
      assert.equal(receipts.length,0)
      if(variant==='stop')c.cancel(start.job.id)
      run.advance(.11)
    }
    const r=receipts[0]
    const result=[spent,receipts.length,r?.outcome,r?.waste,c.practice(actor,'electronics').points]
    assert.deepEqual(result,variant==='made'?[1,1,'made',160,2]:variant==='loss'?[1,1,'failed',60,1]:
      [variant==='away'?0:1,0,undefined,undefined,0])
    console.log(variant,result,events.join(' '))
  }finally{run.dispose()}
}
for(const variant of ['made','loss','miss','stop','away'])trial(variant)

// Count collisions in the first satisfying material set of each non-team method.
// This deliberately ignores skill, permission, available tools and free work space.
import {match} from '../../../../src/things/crafting-system/rules.ts'
const publicRoutes=open.flatMap(p=>p.routes.map(r=>({p:p.id,r})))
const ambiguous=[]
for(const {p,r} of publicRoutes){
  const selected=r.slots.map(s=>materials.find(m=>fits(s,m,m.def)))
  assert.ok(selected.every(Boolean))
  const matches=publicRoutes.filter(({r:q})=>q.families.some(v=>r.families.includes(v))&&q.slots.length===selected.length&&
    match(q.slots.map(s=>selected.flatMap((m,i)=>fits(s,m,m.def)?[String(i)]:[]))).every(Boolean))
  assert.ok(matches.some(m=>m.p===p&&m.r===r))
  if(matches.length>1)ambiguous.push([p,r.id,selected.map(m=>m.id),matches.map(m=>[m.p,m.r.id])])
  if(p===lamp)console.log('Lamp route',r.id,'material matches',matches.map(m=>[m.p,m.r.id]))
}
console.log('Ambiguous bills',ambiguous.length,'first',JSON.stringify(ambiguous[0]))
