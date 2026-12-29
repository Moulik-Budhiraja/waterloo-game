// Same shelf bounds, bay, first satisfying inputs and ratings as the Crafting
// catalogue. The attempt has no access to a recipe ID or a chosen outcome.
import assert from 'node:assert/strict'
import {createInventory,itemId,bin,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'
import {fits,materials,products} from '../../../src/things/crafting-system/catalogue.ts'
import {rangeBeacon} from '../../../src/things/electronics-bench/beacon.ts'
import {createDiscovery} from '../../../src/things/recipe-discovery/index.ts'
import {publicDesign,teams} from '../../../src/things/recipe-discovery/projects.ts'
import {sites,catalogue,access} from '../../../src/things/makerspace-equipment/sites.ts'

const actor='player',minute=()=>29855040,all=[...products,rangeBeacon]
const input=itemId('stores','input'),output=itemId('stores','output')
const shelf={kind:'store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main:{...bin([2000,1500,1000],100000,32),separate:true}}}
function stand(saved){
  const inventory=createInventory(undefined,()=>true)
  inventory.register('stores',1,{units:['input','output'].map(key=>({key,owner:'shop',def:shelf,place:{anchor:'stores',offsite:true}}))})
  const run=createCrafting({inventory,minute,seed:37,clear:()=>true,placement:{check:()=>undefined,stage:()=>({commit(){},dispose(){}})}})
  const c=run.service
  c.registerRecipes('electronics-bench',1,[rangeBeacon])
  const d=createDiscovery({inventory,minute,craft:c,saved}),s=d.service
  let place
  c.registerActor(actor,{read:()=>({...place,feet:{x:0,y:0,z:0},ready:true})})
  function station(id,family,tools,location={city:'waterloo',room:'E5',level:1},permitted=()=>true){
    place={...location,anchor:id}
    return c.registerStation({id,family,tools,place,base:{x:-.8,y:0,z:0},point:{x:-.8,y:1.1,z:0},slots:1,
      input:{unit:input,slot:'main'},output:{unit:output,slot:'main'},sample:()=>({power:true,open:true,permitted:permitted()}),
      ...(family==='vehicle-bay'?{bay:{position:{x:-4,y:0,z:0},yaw:0,exit:{x:-4,y:0,z:1}}}:{})})
  }
  function plan(product){
    assert(d.library.openPlan({actor,owner:'projects.walk',copy:'plans',product,revision:1,access:()=>true,foreground:()=>true}).advance(0))
  }
  return {run,inventory,c,d,s,station,plan}
}

function trials(p,r,seed){
  const w=stand(),{c,run,s,inventory}=w
  const tools=r.needs.map(n=>({id:n.capability,capability:n.capability,level:n.level,maxLength:2000,materials:['steel','aluminium']}))
  w.station('bench',r.families[0],tools)
  for(const id of seed??[])w.plan(id)
  const earlier=[],outcomes=[]
  c.observe(e=>{if(e.phase==='terminal')outcomes.push(e)})
  for(;;){
    const units=r.slots.map((slot,i)=>{
      const m=materials.find(m=>fits(slot,m,m.def))
      const unit=c.supply(actor,'unit-'+inventory.serial('crafting-system'),m.id,actor,
        {parent:input,slot:'main',position:'c'+(i+1)},'fixture supplier')
      assert.equal(unit.status,'committed')
      return unit.id
    })
    const quote=s.quote(actor,'bench',units)
    assert.equal(quote.status,'ready',p.id+' '+r.id+' '+quote.reason)
    run.test.force(99)
    assert.equal(s.attempt(quote.id).status,'started')
    for(let i=0;i<1000&&!outcomes.length;i++)run.advance(.25)
    const outcome=outcomes.shift()
    assert.equal(outcome?.outcome,'made',p.id+' '+r.id)
    assert.equal(s.read(actor,outcome.product),'known')
    assert(!teams.has(outcome.product))
    run.advance(.25)
    if(outcome.product===p.id){
      assert.equal(outcome.route,key(p.id,r.id))
      w.d.dispose()
      return earlier
    }
    assert(!seed&&!earlier.includes(outcome.product))
    earlier.push(outcome.product)
    const q={producer:'fixture',serial:inventory.serial('fixture'),minute:minute(),actor,expected:{},
      changes:[{kind:'move',id:outcome.item,place:{anchor:'finished',offsite:true}}]}
    q.expected=inventory.preview(q).expected
    assert.equal(inventory.commit(q).status,'committed')
  }
}
const positions=sites.flatMap(catalogue)
for(const order of [positions,positions.toReversed()]){
  const w=stand()
  w.plan('bike-tail-light')
  const seen=new Set()
  for(const row of order){
    const {id,city,level,site:room,family}=row
    assert(!seen.has(id));seen.add(id)
    let allowed=access(row,{year:2026,month:10,day:6,minute:720},{open:true,staff:true}).permitted
    const off=w.station(id,family,[{id:'iron',capability:'soldering',level:1,powered:true}],{city,level,room},()=>allowed)
    assert.equal(w.c.availability(actor,id).permitted,allowed)
    if(family==='electronics-bench')assert.equal(w.c.list(actor,id).length,2)
    allowed=false
    assert(!w.c.availability(actor,id).permitted)
    assert.equal(w.s.read(actor,'bike-tail-light'),'known')
    off()
    assert(!w.c.station(id))
  }
  assert.equal(seen.size,80)
  w.d.dispose()
}
console.log('80 positions forward and reverse')
const routes=all.filter(publicDesign).flatMap(p=>p.routes.map(r=>[p,r]))
assert.equal(routes.length,596)
const start=Number(process.argv[2]??0),limit=Number(process.argv[3]??routes.length)
let extra=0,count=0
for(const [p,r] of routes.slice(start,limit)){
  const earlier=trials(p,r)
  extra+=earlier.length
  assert.deepEqual(trials(p,r,earlier),[])
  if(++count%50===0)console.log('Routes',count)
}
console.log({start,limit,count,extra})
