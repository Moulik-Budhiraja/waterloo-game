import test from 'node:test'
import assert from 'node:assert/strict'
import {createMaterials} from '../src/things/crafting-materials/index.ts'
import {definitions} from '../src/things/crafting-materials/rows.ts'
import {read,write} from '../src/things/crafting-materials/condition.ts'
import {createInventory,key} from '../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../src/things/crafting-system/index.ts'
import {fixture,seven,sevenAgain,shelfRoute} from '../tools/things/crafting-materials/live.mjs'

const quiet=fn=>{const {warn}=console;console.warn=()=>{};try{return fn()}finally{console.warn=warn}}
const feet={x:0,y:0,z:0},point={x:-.8,y:1.1,z:0},body=()=>({feet,city:'Waterloo',room:'LIB',level:2,ready:true})
const batch=(revision=1,change=d=>d)=>({revision,rows:definitions().map(d=>change({...d,revision}))})
function world(saved={},connected=true){
  const disk={...saved}
  const inventory=createInventory(disk.inventory&&structuredClone(disk.inventory),()=>{disk.inventory=structuredClone(inventory.save())})
  const runtime=createCrafting({inventory,saved:disk.crafting,seed:7,minute:()=>5,clear:()=>true,checkpoint:()=>{disk.crafting=structuredClone(runtime.save())}})
  const crafting=runtime.service
  crafting.registerActor('player',{read:body})
  const materials=createMaterials();materials.publish(batch())
  let leave=connected?materials.connect(crafting):()=>{}
  const f=fixture({inventory,crafting,materials:()=>materials.service,runtime:{advance:runtime.advance,force:runtime.test.force},home:{...body(),point},body})
  if(connected)f.install()
  return {disk,inventory,crafting,materials,f,reconnect(){leave();leave=materials.connect(crafting)},leave:()=>leave(),reload:()=>world(structuredClone(disk))}
}
test('check 6: previews, interruptions, stale stock and one start',()=>{
  const w=world(),{saved,stale}=w.f.six()
  assert.deepEqual(Object.values(stale).every(Boolean),true)
  const next=w.reload();next.f.reloaded(saved)
  assert.equal(next.inventory.history(saved.item).length,1)
})
test('check 7: conditional presence and confirmed stock',()=>{
  const {service}=world().materials,{saved,drawn}=seven(service)
  assert.equal(drawn,3);assert.equal(sevenAgain(world().materials.service,JSON.parse(JSON.stringify(saved))),0)
})
test('check 8: every definition in both cities, also after detaching',()=>{
  const w=world(),r=w.f.eight()
  assert.equal(r.offers,2*definitions().reduce((n,d)=>n+d.sources.length,0))
  const before=w.f.commits()
  w.reconnect();w.f.again()
  assert.equal(w.f.commits(),before)
})
test('the bench offers the same board as the preview',()=>{
  const w=world(),{f,crafting}=w,at='materials/Waterloo',offered=()=>{crafting.select('player',at,shelfRoute);return crafting.offer('player',at)?.units.map(u=>u.id)}
  const maple=f.supply('lumber/sugar-maple/2'),dear=f.supply('lumber/douglas-fir/3'),pine=f.supply('lumber/eastern-white-pine/3')
  // Crafting's own order would take the lowest ID among common stock.
  assert.deepEqual(offered(),[pine]);assert.deepEqual(f.preview().chosen.map(c=>c.id),[pine])
  assert.deepEqual(f.preview({board:dear}).chosen.map(c=>c.id),[dear]);assert.equal(f.preview({board:'nothing'}).status,'invalid')
  assert(maple)
})
test('a stolen board is used only when nothing else fits',()=>{
  const w=world(),{f,crafting,inventory}=w
  const theirs=f.supply('lumber/eastern-white-pine/2','Kitchener'),shop=inventory.get(theirs).owner
  assert.notEqual(shop,'player')
  assert.equal(crafting.take('player',theirs,{case:'case-1',location:'LIB'}).status,'committed')
  let p=f.preview();assert.equal(p.status,'complete',JSON.stringify(p))
  assert.deepEqual([p.status,p.chosen[0].id,p.chosen[0].condition.taken,p.plan.work.terms.includes(JSON.stringify(theirs))],['complete',theirs,true,true])
  // Put it on the bench, because crafting wants free hands for any other board.
  const move={producer:'hands',serial:1,actor:'player',minute:5,expected:{},changes:[{id:theirs,kind:'move',place:{parent:f.store('Waterloo','input'),slot:'main'}}]}
  assert.equal(inventory.commit({...move,expected:inventory.preview(move).expected}).status,'committed')
  const own=f.supply('lumber/white-oak/2')
  p=f.preview()
  assert.equal(p.chosen[0].id,own)
  crafting.select('player','materials/Waterloo',shelfRoute)
  assert.equal(crafting.preview('player','materials/Waterloo',shelfRoute).units[0].id,own)
})
test('only stated, sound and clean stock reaches a bench',()=>{
  const w=world(),{f,crafting}=w,at='materials/Waterloo'
  for(const state of [{state:'broken'},{state:'spent'},{contaminated:true}])f.supply('lumber/eastern-white-pine/2','Waterloo',state)
  // Stock issued without a condition states nothing.
  crafting.supply('player','bare','lumber/eastern-white-pine/2','player',{parent:f.store('Waterloo','input'),slot:'main'},'x')
  const p=f.preview()
  assert.equal(p.status,'incomplete')
  assert.deepEqual(p.rejected.map(r=>r.reason).sort(),['broken','contaminated','spent'])
  assert.deepEqual(crafting.preview('player',at,shelfRoute).units,[])
  assert.equal(f.preview(undefined,'materials-kitchener').status,'incomplete')
})
test('stock from an older edition is never read with new facts',()=>{
  const w=world(),old=w.f.supply('lumber/eastern-white-pine/2'),{plan}=w.f.preview()
  assert.equal(w.materials.publish(batch(2)),true)
  // Nothing about the pine changed, so it still counts. The preview is from the old edition.
  assert.deepEqual(w.f.preview().chosen.map(c=>c.id),[old]);assert.equal(w.materials.service.validate(plan).status,'stale')
  assert.equal(w.materials.publish(batch(3,d=>d.id==='lumber/eastern-white-pine/2'?{...d,properties:{...d.properties,density_kg_m3:399}}:d)),true)
  assert.equal(w.f.preview().status,'incomplete')
})
test('a route needs crafting, knowledge and a station',()=>{
  const lone=world({},false).materials.service
  assert.deepEqual([lone.preview('player','a',shelfRoute).reason,lone.confirm({},1).reason,lone.routes('player')],['crafting','crafting',[]])
  const w=world(),{service}=w.materials
  w.f.supply('lumber/eastern-white-pine/2')
  assert.equal(service.preview('player','nowhere',shelfRoute).reason,'station')
  assert.equal(service.preview('player','materials/Waterloo',key('nothing','x')).reason,'route')
  const known=service.uses('lumber/eastern-white-pine/2',service.routes('player')).routes.map(r=>r.route)
  assert(known.includes(shelfRoute))
  const forget=w.crafting.registerKnowledge({read:(_,p)=>p==='materials-shelf'?'seen':'known'})
  assert.equal(service.preview('player','materials/Waterloo',shelfRoute).reason,'unknown')
  assert(!service.uses('lumber/eastern-white-pine/2',service.routes('player')).routes.some(r=>r.route===shelfRoute))
  forget();w.leave()
  assert.equal(service.preview('player','materials/Waterloo',shelfRoute).reason,'crafting')
  assert.equal(w.crafting.material('lumber/eastern-white-pine/2'),undefined)
})
test('a refused hand-over leaves crafting on its last edition',()=>{
  const w=world()
  assert.equal(quiet(()=>w.materials.publish(batch(2,d=>d.id==='wire/copper/1'?{...d,name:'rifle wire'}:d))),false)
  assert.deepEqual([w.materials.service.status().revision,w.materials.service.status().diagnostic],[1,'prohibited'])
  assert.equal(w.crafting.material('wire/copper/1').name,definitions().find(d=>d.id==='wire/copper/1').name)
})
test('the condition line survives a round trip',()=>{
  for(const state of [{state:'intact',contaminated:false},{state:'broken',contaminated:true,spoiled:true},{state:'intact',contaminated:false,charge:40,grade:'fine, straight'}])
    assert.deepEqual(read(write(3,state)),{catalogue:3,state})
  assert.equal(read('fine 45/45'),undefined);assert.equal(read(),undefined)
  assert.throws(()=>write(1,{state:'intact',contaminated:false,charge:101}));assert.throws(()=>write(1,{state:'odd',contaminated:false}))
})
