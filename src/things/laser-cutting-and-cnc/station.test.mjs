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

async function visit(t,snapshot){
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
  const cut=laser.setup(ctx).service
  c.registerActor('player',{read:()=>({feet:player,city:municipality(player.x,player.z),room:'E5',level:2,ready:true})})
  t.after(()=>{for(const fn of stop.reverse())fn();signal.abort();run.dispose();audio.dispose()})
  const state={access:true}
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{await api.mountMachine(room,{kind:'laser',id:rpc,x:150,z:-325.35,yaw:0,owner:'shop',access:()=>state.access})}
  finally{globalThis.fetch=previous}
  const {unit}=api.read(rpc,'player')
  if(!snapshot)assert.equal(c.supply('player','sample','acrylic-sheet','player',{parent:unit,slot:'input'},'fixture').status,'committed')
  const preview=()=>cut.previewCut('player',rpc).preview
  const advance=ticks=>{for(let i=0;i<ticks;i++)run.advance(.01)}
  run.test.force(20)
  return {c,cut,api,player,room,advance,preview,inventory,run,state,unit,save:()=>structuredClone({craft:run.save(),inventory:inventory.save()})}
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
