import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group} from 'three'
import equipment from '../makerspace-equipment/thing.ts'
import {Bounds} from '../../physics.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {AudioService} from '../audio-system/index.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import laser from './thing.ts'
import {rpc} from './path.ts'
import {cph,long,stocks,triangle,square,key} from './stencil.ts'

async function visit(t,snapshot,id=rpc,kind='acrylic-sheet'){
  const previous=globalThis.fetch,stop=[],signal=new AbortController()
  const inventory=createInventory(snapshot?.inventory,()=>true),damage=new DamageModel()
  const f=furniture(signal.signal,{inventory,damage}),audio=new AudioService()
  const run=createCrafting({inventory,minute:()=>720,clear:()=>true,seed:37,saved:snapshot?.craft})
  const c=run.service,services={'furniture-asset-contract':f,'crafting-system':c,'inventory-and-ownership':inventory,
    'damage-model':damage,'audio-system':audio,'interaction-arbitration':{register:()=>()=>{}}}
  const room={l:{b:{ref:'E5'}},level:2,y:6,world:(x,z)=>[x,z],yaw:0,group:new Group(),barriers:new Bounds(),fits:()=>true,cleanup:[],ready:Promise.resolve()}
  const player={x:150,y:6,z:-324}
  const ctx={signal:signal.signal,get:k=>services[k],rooms:{active:room,rendered:new Set()},city:{},player,avatar:{},physics:{walls:room.barriers},
    clock:{current:()=>({year:2026,month:10,day:6,minute:720})},checkpoint(){},onCleanup:fn=>stop.push(fn)}
  const api=services['makerspace-equipment']=equipment.setup(ctx).service
  const instance=laser.setup({...ctx,saved:snapshot?.laser}),cut=instance.service
  c.registerActor('player',{read:()=>({feet:player,city:municipality(player.x,player.z),room:'E5',level:2,ready:true})})
  t.after(()=>{for(const fn of stop.reverse())fn();signal.abort();run.dispose();audio.dispose()})
  const state={access:true}
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{await api.mountMachine(room,{kind:'laser',id,variant:id===long?'long':undefined,x:150,z:-325.35,yaw:0,owner:'shop',access:()=>state.access})}
  finally{globalThis.fetch=previous}
  const {unit}=api.read(id,'player')
  if(!snapshot)assert.equal(c.supply('player','sample',kind,'player',{parent:unit,slot:'input'},'fixture').status,'committed')
  const preview=()=>cut.previewCut('player',rpc).preview
  const advance=ticks=>{for(let i=0;i<ticks;i++)run.advance(.01)}
  run.test.force(20)
  return {c,cut,api,player,room,advance,preview,inventory,run,state,unit,save:()=>structuredClone({laser:instance.save(),craft:run.save(),inventory:inventory.save()})}
}

test('Exact bill, sweep, stale plan, power interruption, journal restore and one use',async t=>{
  const {player,preview,room,c,api,advance,save}=await visit(t)
  player.z=-323.6
  const plan=preview().plan
  assert.ok(plan,preview().reason)
  player.z+=.001
  assert.equal(preview().status,'blocked')
  player.z=-324
  const obstacle=room.barriers.circle(150,-325.35,.01,6.98,.1)
  assert.equal(preview().reason,'sweep')
  obstacle.breached=true
  const terms=JSON.parse(plan.terms)
  assert.equal(terms.length,7)
  assert.equal(c.start({...plan,terms:JSON.stringify(terms.slice(0,6))},1).reason,'stale')
  assert.equal(c.start(plan,1).status,'started')
  assert.equal(c.start(plan,1).status,'duplicate')
  advance(560);api.setPower(rpc,false);advance(300)
  assert.equal(c.machines(rpc)[0].remaining,25)
  const state=save()
  const restored=await visit(t,state)
  const ready=[]
  restored.cut.subscribe(e=>ready.push(e))
  restored.advance(2500)
  const item=restored.c.waiting('player',rpc)
  assert.equal(item?.def.mass,90)
  assert.equal(ready.length,1)
  assert.equal(restored.cut.cutFor(item.id).stock,plan.units[0].id)
  assert.equal(restored.c.collect('player',rpc,item.id).status,'committed')
  assert.equal(restored.c.collect('player',rpc,item.id).status,'refused')
  let dough=0
  restored.c.registerVessel({id:'counter',use:'scrape',on:'counter',read:()=>({open:true,point:restored.api.read(rpc,'player').point}),mix:e=>dough+=e.effect.by})
  restored.c.use('player',item.id)
  assert.equal(dough,20)
  assert.equal(restored.c.product(item.id).uses,39)
  const corrupt=structuredClone(state)
  corrupt.craft.machines[0].deposit.plan.terms='[[],20,40,1,30,[],"bad"]'
  const broken=await visit(t,corrupt)
  broken.advance(10)
  assert.equal(broken.c.machines(rpc)[0].reason,'inspection')
})

for(const roll of [19,20])test('Interlock, offsite supervision and threshold '+roll,async t=>{
  const {preview,c,cut,advance,player,state,run,inventory,unit}=await visit(t)
  const events=[]
  c.subscribe({station:rpc},e=>events.push(e))
  state.access=false
  assert.equal(preview().reason,'permission')
  assert.equal(c.nextStart('player'),1)
  state.access=true
  const plan=preview().plan
  run.test.force(roll)
  assert.equal(c.start(plan,1).status,'started')
  advance(35)
  assert.equal(events.at(-1).type,'peak')
  advance(14);assert.equal(c.machines().length,0)
  advance(1);assert.equal(c.machines().length,1)
  advance(10);assert.equal(run.running('player'),undefined)
  player.x+=4
  advance(500)
  cut.setExtraction(rpc,false);advance(300)
  assert.equal(c.machines()[0].reason,'extraction')
  assert.equal(c.machines()[0].remaining,25)
  cut.setExtraction(rpc,true);advance(2499)
  assert.equal(c.machines().length,1)
  advance(1)
  const result=events.find(e=>e.type==='result').result
  assert.equal(result.waste,roll===19?700:610)
  assert.equal(c.practice('player','digital').points,roll===19?1:2)
  assert.equal(inventory.contents(unit).length,roll===19?0:1)
  assert.equal(c.waiting('player',rpc),undefined)
  player.x-=4
  assert.equal(c.waiting('player',rpc)?.id,result.item)
  for(const event of ['started','paused','resumed','result'])assert.equal(events.filter(e=>e.type===event).length,1)
})

test('A substitute with the same measurements never inherits the reservation',async t=>{
  const {preview,c,advance,inventory,unit}=await visit(t)
  const plan=preview().plan
  c.start(plan,1);advance(40)
  const request={producer:'replace-sheet',actor:'player',serial:1,minute:720,expected:{},
    changes:[{id:plan.units[0].id,kind:'move',place:{anchor:'away',offsite:true}}]}
  assert.equal(inventory.commit({...request,expected:inventory.preview(request).expected}).status,'committed')
  const other=c.supply('player','replacement','acrylic-sheet','player',{parent:unit,slot:'input'},'fixture')
  advance(20)
  assert.equal(c.machines().length,0)
  assert.equal(inventory.contents(unit)[0].id,other.id)
  assert.equal(preview().plan.units[0].id,other.id)
  assert.equal(c.practice('player','digital').points,0)
})

const rectangle=[[40,20],[40,80],[120,80],[120,20]]
for(const s of stocks)test('Wide bed, immutable '+s.id+' plan, receipt, use and recovery',async t=>{
  const id=cph[0]
  const {c,cut,api,advance,save,inventory,unit}=await visit(t,undefined,id,s.material)
  const events=[]
  cut.subscribe(e=>events.push(e))
  const feed=inventory.get(unit).def.bins.input
  assert.deepEqual(feed.inside,[1100,750,140])
  assert.equal(feed.volume,115500000)
  assert.equal(api.read(id,'player').tools[0].maxLength,1244)
  const d=cut.saveDrawing('player',id,s.id,rectangle.toReversed())
  assert.deepEqual(d.opening,rectangle)
  assert.equal(d.slot,1)
  assert.equal(cut.drawings('other').length,0)
  assert.equal(cut.drawings('player').length,1)
  assert.ok(Object.isFrozen(d.opening[0]))
  assert.ok(Object.isFrozen(cut.previewCut('player',id,1).sheet))
  const p=cut.previewCut('player',id,1).preview
  assert.ok(p.plan,p.reason)
  assert.equal(p.waste,s.mass-10)
  assert.equal(p.failure,20)
  assert.equal(p.quality,40)
  assert.equal(c.start(p.plan,1).status,'started')
  advance(500)
  assert.equal(cut.saveDrawing('player',id,s.id,triangle,1).revision,2)
  assert.deepEqual(cut.previewCut('player',id,1).drawing.opening,triangle)
  advance(2560)
  const item=c.waiting('player',id)
  assert.equal(item?.def.mass,10)
  assert.deepEqual(cut.cutFor(item.id).opening,rectangle)
  assert.deepEqual(events.map(e=>e.type),['drawingSaved','drawingSaved','cutReady'])
  assert.equal(c.collect('player',id,item.id).status,'committed')
  const point=api.read(id,'player').point
  const marks=[]
  let width=159
  cut.registerBoard('board',()=>({open:true,width,depth:200,point}),(m,reloaded)=>marks.push([m,reloaded]))
  assert.equal(c.use('player',item.id).status,'refused')
  assert.equal(c.product(item.id).uses,40)
  width=300
  assert.equal(c.use('player',item.id).status,'used')
  assert.equal(c.product(item.id).uses,39)
  assert.deepEqual(marks[0][0].opening,rectangle.map(([u,v])=>[u+70,v+50]))
  const snapshot=save()
  snapshot.laser.slots.push(['player',{...d,opening:[[0,0]],slot:2}])
  const restored=await visit(t,snapshot,id)
  assert.equal(restored.cut.drawings('player').length,1)
  assert.deepEqual(restored.cut.cutFor(item.id).opening,rectangle)
  restored.cut.registerBoard('board',()=>undefined,(m,reloaded)=>marks.push([m,reloaded]))
  assert.deepEqual(marks[1],[marks[0][0],true])
  assert.equal(restored.c.product(item.id).uses,39)
})

test('Thirty-two slots, explicit replacement, saved shape on a different sheet and extraction stop',async t=>{
  const {c,cut,advance}=await visit(t)
  for(let slot=1;slot<=32;slot++)assert.equal(cut.saveDrawing('player',rpc,'birch',square).slot,slot)
  assert.equal(cut.saveDrawing('player',rpc,'birch',square),undefined)
  assert.equal(cut.saveDrawing('player',rpc,'birch',rectangle,32).revision,2)
  cut.selectDrawing('player',rpc,32,'acrylic')
  const p=c.offer('player',rpc)
  assert.equal(p.route,key(stocks[1]))
  assert.equal(c.start(p.plan,1).status,'started')
  advance(200);cut.setExtraction(rpc,false);advance(200)
  assert.equal(c.machines()[0].remaining,28.6)
  cut.setExtraction(rpc,true);advance(2860)
  assert.deepEqual(cut.cutFor(c.waiting('player',rpc).id).opening,rectangle)
})

test('Long tray differs from the original, which refuses carried card without custody',async t=>{
  const wide=await visit(t,undefined,long)
  assert.deepEqual(wide.api.read(long,'player').bed,[1016,711])
  const {c,inventory,unit}=await visit(t)
  assert.equal(c.supply('player','oversize','cardboard-sheet','player',{parent:unit,slot:'input'},'fixture').status,'refused')
  const carried=c.supply('player','card','cardboard-sheet','player',{actor:'player',slot:'right'},'fixture')
  assert.equal(carried.status,'committed')
  assert.equal(c.preview('player',rpc,key(stocks[2])).status,'blocked')
  assert.equal(inventory.held('player')[0].id,carried.id)
  assert.equal(c.machines().length,0)
})

test('Widen a registered CPH tray without changing its occupied unit or stock ID',async t=>{
  const {upgrade}=await import('./insert.ts')
  const {bin}=await import('../inventory-and-ownership/graph.ts')
  const {itemId}=await import('../inventory-and-ownership/index.ts')
  const inventory=createInventory(undefined,()=>true)
  const id=cph[1],provider='makerspace-equipment/'+id,unit=itemId(provider,id)
  const input=bin([950,650,140],5000,4)
  inventory.register(provider,1,{units:[{key:id,owner:'shop',permitted:['player'],
    def:{kind:'laser-cutter',mass:180000,hands:2,size:[1600,1350,1100],fixed:true,bins:{input}},
    place:{anchor:'test',offsite:true}}]})
  const run=createCrafting({inventory,minute:()=>720,clear:()=>true,seed:37})
  t.after(()=>run.dispose())
  const stock=run.service.supply('player','legacy','thin-birch-ply','player',{parent:unit,slot:'input'},'fixture')
  assert.equal(stock.status,'committed')
  upgrade(inventory,provider,id);upgrade(inventory,provider,id)
  assert.equal(inventory.get(unit).version,2)
  assert.deepEqual(inventory.get(unit).def.bins.input.inside,[1100,750,140])
  assert.equal(inventory.contents(unit)[0].id,stock.id)
})
