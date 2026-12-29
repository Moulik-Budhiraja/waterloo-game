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
import {cph,long,stocks,triangle,square,key,router,layout,woodshop,dwe,options,jig,panel,vent} from './stencil.ts'

async function visit(t,snapshot,id=rpc,kind='acrylic-sheet'){
  const previous=globalThis.fetch,stop=[],signal=new AbortController()
  const inventory=createInventory(snapshot?.inventory,()=>true),damage=new DamageModel()
  const f=furniture(signal.signal,{inventory,damage}),audio=new AudioService()
  const state={access:true,supervised:true,durable:true}
  const run=createCrafting({inventory,durable:()=>state.durable,minute:()=>720,clear:()=>true,seed:37,saved:snapshot?.craft})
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
  const cnc=router(id),front=cnc?layout(id).variant==='compact'?.45:.875:.55
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{await api.mountMachine(room,{kind:cnc?'router':'laser',id,variant:id===long?'long':undefined,x:150,z:-324.8-front,yaw:0,
    owner:'shop',access:()=>state.access,run:()=>state.access&&(state.supervised||Math.abs(player.x-150)<.45)})}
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
  const state={access:true,supervised:true,durable:true}
  const run=createCrafting({inventory,durable:()=>state.durable,minute:()=>720,clear:()=>true,seed:37})
  t.after(()=>run.dispose())
  const stock=run.service.supply('player','legacy','thin-birch-ply','player',{parent:unit,slot:'input'},'fixture')
  assert.equal(stock.status,'committed')
  upgrade(inventory,provider,id);upgrade(inventory,provider,id)
  assert.equal(inventory.get(unit).version,2)
  assert.deepEqual(inventory.get(unit).def.bins.input.inside,[1100,750,140])
  assert.equal(inventory.contents(unit)[0].id,stock.id)
})

const shifted=[[190,120],[190,180],[270,180],[270,120]]
for(const [id,stock,kind,opening,mass,waste] of [
  [woodshop,'plywood-sheet',jig,[],120,2380],
  [woodshop,'plywood-sheet',panel,vent,700,1800],
  [woodshop,'plywood-sheet',panel,shifted,700,1800],
  [woodshop,'plywood-sheet',panel,[],700,1800],
  [dwe+'router-1','thin-birch-ply','birch-route',square,10,390]
])test('Route, restore and collect '+kind+' '+JSON.stringify(opening),async t=>{
  const {c,cut,advance,save,unit,inventory}=await visit(t,undefined,id,stock)
  if(kind===panel)assert.equal(cut.saveDrawing('player',id,kind,opening).revision,1)
  if(kind==='birch-route'){
    assert.equal(c.supply('player','large','plywood-sheet','player',{parent:unit,slot:'input'},'fixture').status,'refused')
  }
  const preview=cut.previewCut('player',id,undefined,kind).preview
  assert.ok(preview.plan,preview.reason)
  assert.equal(preview.waste,waste)
  assert.equal(c.start(preview.plan,1).status,'started')
  advance(660)
  const saved=save()
  assert.equal(inventory.contents(unit).length,1)
  const next=await visit(t,saved,id,stock)
  next.advance(2400)
  const item=next.c.waiting('player',id)
  assert.equal(item?.def.mass,mass)
  assert.equal(next.c.collect('player',id,item.id).status,'committed')
  assert.deepEqual(next.cut.cutFor(item.id).opening,opening)
  assert.equal(next.c.collect('player',id,item.id).status,'refused')
  const restored=await visit(t,next.save(),id,stock)
  assert.deepEqual(restored.cut.cutFor(item.id).opening,opening)
  assert.equal(restored.c.practice('player','digital').points,2)
  if(kind===panel)assert.deepEqual(restored.cut.drawings('player')[0].opening,opening)
})

for(const mode of ['staff','alone','stock','destroy','checkpoint','clearance','sweep'])test('Panel interruption · '+mode,async t=>{
  const id=woodshop,{c,cut,advance,state,unit,inventory,api,player,save,run,room}=await visit(t,undefined,id,'plywood-sheet')
  const events=[]
  c.subscribe({station:id},e=>events.push(e))
  function start(){
    const preview=cut.previewCut('player',id,undefined,panel).preview
    assert.ok(preview.plan,preview.reason)
    assert.equal(c.start(preview.plan,c.nextStart('player')).status,'started')
    return preview.units[0].id
  }
  function remove(item){
    const producer='laser-test',q={producer,serial:inventory.serial(producer),minute:720,actor:'player',expected:{},
      changes:[{id:item,kind:'move',place:{anchor:'away',offsite:true}}]}
    assert.equal(inventory.commit({...q,expected:inventory.preview(q).expected}).status,'committed')
  }
  const sheet=start()
  if(mode==='checkpoint'){
    advance(49);state.durable=false;advance(51)
    assert.equal(inventory.contents(unit)[0].id,sheet)
    assert.equal(c.machines().length,0)
    state.durable=true;start();advance(3060)
    const restored=await visit(t,save(),id)
    assert.equal(restored.inventory.contents(unit).length,1)
    assert.equal(restored.c.waiting('player',id).id,c.waiting('player',id).id)
  }else if(mode==='clearance'){
    advance(2900)
    const parcel=c.supply('player','parcel','thin-birch-ply','player',{parent:unit,slot:'output',position:'c1'},'fixture',[200,100,3],100)
    assert.equal(parcel.status,'committed')
    advance(160)
    const m=c.machines()[0]
    assert.equal(m.status,'clearance')
    run.test.force(0);advance(40);remove(parcel.id)
    const handle=c.attach(id)
    handle.ready(m.id);handle.ready(m.id)
    advance(1)
  }else if(mode==='destroy'||mode==='stock'){
    if(mode==='destroy'){advance(200);api.destroy(id)}
    else{advance(100);remove(sheet);advance(1)}
    assert.equal(events.filter(e=>e.type==='cancel').length,1)
    assert.equal(events.some(e=>e.type==='result'),false)
    return
  }else if(mode==='sweep'){
    advance(100)
    const solid=room.barriers.circle(150,-325.515,.01,7.12,.1)
    advance(50)
    assert.equal(c.machines()[0].reason,'sweep')
    solid.breached=true;advance(2960)
  }else{
    advance(100)
    state.supervised=mode==='staff';player.x+=4
    advance(3000)
    assert.equal(!!c.machines().length,!state.supervised)
    player.x-=4
    if(!state.supervised)advance(2960)
  }
  assert.equal(events.filter(e=>e.type==='result').length,1)
  assert.equal(c.waiting('player',id)?.def.mass,700)
  assert.equal(c.practice('player','digital').points,2)
})

test('Fourteen physical sockets, all eleven team aliases, owner restrictions, unload and reload',async t=>{
  const {cut,c,room,api}=await visit(t,undefined,'sedra-fixture-laser','thin-birch-ply')
  const drawing=cut.saveDrawing('player','sedra-fixture-laser','birch',square)
  const {teams,workshops}=cut
  assert.equal(workshops.filter(w=>w.type==='laser').length,9)
  assert.equal(workshops.filter(w=>w.type==='router').length,5)
  assert.equal(new Set(workshops.map(w=>w.id)).size,14)
  assert.equal(teams.length,11)
  let allowed=false
  for(const bay of teams){
    const off=cut.bindTeam(bay,()=>({session:allowed,approved:allowed}))
    const refer=()=>cut.reserveDrawing('player',bay,drawing.slot,rpc)
    allowed=false;assert.equal(refer(),undefined)
    allowed=true
    assert.equal(refer().destination,rpc)
    assert.equal(refer().preapproved,['N2','N3','N4'].includes(bay))
    assert.deepEqual(refer().drawing.opening,square)
    off();assert.equal(refer(),undefined)
  }
  const previous=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    for(const site of new Set(workshops.map(row=>row.site))){
      const rows=workshops.filter(row=>row.site===site)
      const sockets=new Map(rows.map((r,i)=>[r.id,{x:155+i*2.5,z:-325.8-r.depth/2,yaw:0}]))
      const mount=()=>cut.mountWorkshop(room,site,sockets,()=>allowed?{staff:true,academic:true,venture:true,trained:true,member:true,
        course:true,mme:true,approved:true,booking:true,assigned:true}:{})
      const release=await mount()
      await assert.rejects(mount(),/duplicate/)
      for(const row of rows){
        allowed=false
        assert.equal(api.read(row.id,'player').permitted,false)
        allowed=true
        const item=api.read(row.id,'player')
        assert.equal(item.permitted,site!=='cph'&&row.id!==long,row.id)
        assert.deepEqual(item.bed,row.bed)
        assert.ok(item.cost.triangles<=8000&&item.cost.colourDraws<=8&&item.cost.shadowDraws<=8)
        assert.equal(c.offer('player',row.id)?.plan,undefined)
      }
      release();release()
      assert.equal(room.group.children.length,1)
      const again=await mount()
      assert.equal(room.group.children.length,1+rows.length)
      again()
    }
  }finally{globalThis.fetch=previous}
})

test('A delayed router cannot attach over the restarted station',async t=>{
  const {api,room,c}=await visit(t)
  const previous=globalThis.fetch
  let unlock,started
  const pending=new Promise(r=>unlock=r),requested=new Promise(r=>started=r)
  const socket={id:woodshop,kind:'router',x:155,z:-325.675,yaw:0,access:()=>true,owner:'test'}
  try{
    globalThis.fetch=async url=>{started();await pending;return new Response(await readFile('public'+url))}
    const first=api.mountMachine(room,socket)
    await requested
    room.cleanup.at(-1)()
    globalThis.fetch=async url=>new Response(await readFile('public'+url))
    const release=await api.mountMachine(room,socket)
    unlock();await assert.rejects(first)
    assert.equal(room.group.children.length,2)
    assert.equal(c.station(woodshop).family,'cnc-router')
    release()
    assert.equal(c.station(woodshop),undefined)
  }finally{globalThis.fetch=previous}
})

test('Legacy 400 mm shelf blocks the panel before reservation and accepts the drill jig',async t=>{
  const {bin}=await import('../inventory-and-ownership/graph.ts')
  const {itemId}=await import('../inventory-and-ownership/index.ts')
  const {c,cut,inventory,unit}=await visit(t,undefined,woodshop,'plywood-sheet')
  const output={...bin([400,300,150],2000,1),separate:true}
  inventory.register('old-shelf',1,{units:[{key:'shelf',owner:'shop',place:{anchor:'test',offsite:true},
    def:{kind:'store',mass:20000,hands:2,size:[440,320,200],fixed:true,bins:{output}}}]})
  c.updateStation(woodshop,{output:{unit:itemId('old-shelf','shelf'),slot:'output'}})
  assert.equal(cut.previewCut('player',woodshop,undefined,panel).preview.reason,'output')
  assert.equal(cut.previewCut('player',woodshop,undefined,jig).preview.status,'ready')
  assert.equal(inventory.contents(unit).length,1)
  assert.equal(c.nextStart('player'),1)
})

test('Supervised room unload, rebind and collection keep the same panel and operator',async t=>{
  const {cut,c,room,api,player,advance}=await visit(t)
  const previous=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    const site='woodshop',id=woodshop
    const sockets=new Map([[id,{x:156,z:-325.675,yaw:0}]])
    const mount=()=>cut.mountWorkshop(room,site,sockets,()=>({trained:true,supervised:true}))
    const startCleanup=room.cleanup.length
    const old=await mount()
    player.x=156
    const {unit}=api.read(id,'player')
    assert.equal(c.supply('player','streaming','plywood-sheet','player',{parent:unit,slot:'input'},'fixture').status,'committed')
    const p=cut.previewCut('player',id,undefined,panel).preview
    assert.ok(p.plan,p.reason)
    assert.equal(c.start(p.plan,c.nextStart('player')).status,'started')
    advance(100)
    const job=c.machines(id)[0].id
    for(const release of room.cleanup.splice(startCleanup))release()
    player.x=170
    advance(1460)
    assert.ok(Math.abs(c.machines(id)[0].remaining-15)<1e-7)
    const release=await mount()
    old()
    assert.equal(c.machines(id)[0].id,job)
    advance(1500)
    assert.equal(c.waiting('player',id),undefined)
    player.x=156
    const item=c.waiting('player',id)
    assert.deepEqual(cut.cutFor(item.id).opening,vent)
    assert.equal(c.collect('player',id,item.id).status,'committed')
    release()
  }finally{globalThis.fetch=previous}
})

import {chooser} from './editor.ts'
import {owner as cutter} from './library.ts'

async function machineEditor(t,lang){
  const old={window:globalThis.window,document:globalThis.document,location:globalThis.location,cancelAnimationFrame:globalThis.cancelAnimationFrame}
  globalThis.window=Object.assign(new EventTarget(),{sedraQA:{}})
  globalThis.location={hostname:'localhost',search:''}
  const machine=await visit(t)
  const {book}=window.cutQA
  const element=()=>({children:[],dataset:{},style:{},append(...ns){this.children.push(...ns)},
    prepend(...ns){this.children.unshift(...ns)},replaceChildren(...ns){this.children=ns},contains(n){return this.children.includes(n)},
    getContext:()=>new Proxy({},{get:()=>()=>{}}),focus(){document.activeElement=this},scrollTo(){},setAttribute(){},remove(){}})
  globalThis.document={documentElement:{lang},head:element(),createElement:element}
  globalThis.cancelAnimationFrame=()=>{}
  const controller=new AbortController(),cleanup=[],providers=new Map(),mount=element()
  t.after(()=>{controller.abort();while(cleanup.length)cleanup.pop()()})
  t.after(()=>{for(const [k,v] of Object.entries(old))if(v===undefined)delete globalThis[k];else globalThis[k]=v})
  let page,visible=false
  const ui={register(_,entry){page=entry;return ()=>{}},present(_,id,model){model.preview(mount);visible=true;return true},
    dismiss(){visible=false;page.close()}}
  const ctx={id:cutter,signal:controller.signal,onCleanup:fn=>cleanup.push(fn),get:k=>k==='ui-framework'?ui:undefined}
  const resolver={register(p){providers.set(p.id,p);return ()=>providers.delete(p.id)}}
  chooser(ctx,resolver,machine.c,machine.api,book,machine.inventory,{})
  const open=async()=>{assert(providers.get(cutter).begin({},{id:rpc}));await Promise.resolve();assert(visible)}
  const find=(id,node=mount)=>node.dataset?.cut===id?node:node.children?.map(n=>find(id,n)).find(Boolean)
  const click=id=>{const b=find(id);assert(visible&&b&&!b.disabled,id);b.onclick({detail:0})}
  const note=()=>visible&&mount.children[0].children[0].children[0].children.at(-1).textContent
  await open()
  return {...machine,open,book,click,note,find}
}

for(const lang of ['en-CA','fr-CA'])test('a save refusal keeps the pinned drawing, route and draft for retry in '+lang,async t=>{
  const {open,c,book,state,click,note,inventory}=await machineEditor(t,lang)
  click('acrylic');click('triangle');click('save');click('pin')
  const before=book.current('player',rpc,stocks[1]),route=c.selection('player',rpc),stock=inventory.save()
  assert.equal(before.slot,1)
  assert.deepEqual(before.opening,triangle)
  await open()
  click('square')
  state.durable=false
  click('run')
  assert.equal(c.nextStart('player'),1)
  assert.deepEqual(book.current('player',rpc,stocks[1]),before)
  assert.equal(c.selection('player',rpc),route)
  assert.deepEqual(inventory.save(),stock)
  assert.equal(note(),lang==='fr-CA'?'Échec de sauvegarde':'Save failed')
  state.durable=true
  click('run')
  assert.equal(c.job(JSON.stringify(['player',1])).status,'working')
  assert.deepEqual(book.current('player',rpc,stocks[1]).opening,square)
})

test('a refused Run cannot pin a route that was never selected',async t=>{
  const {c,book,state,click}=await machineEditor(t,'en-CA')
  const before=book.current('player',rpc,stocks[1])
  assert.equal(c.selection('player',rpc),undefined)
  click('acrylic');click('triangle')
  state.durable=false
  click('run')
  assert.equal(c.selection('player',rpc),undefined)
  assert.deepEqual(book.current('player',rpc,stocks[1]),before)
})

for(const other of [false,true])test('a saved stencil survives '+(other?'another recipe being selected':'reopening a multi-recipe cutter'),async t=>{
  const {c,book,click,open,find}=await machineEditor(t,'en-CA')
  const acrylic=key(stocks[1]),alternative=c.list('player',rpc).find(r=>r.plan&&r.route!==acrylic)
  assert(alternative)
  click('acrylic');click('triangle');click('save')
  const drawing=book.slot('player',1)
  click('back')
  if(other)c.select('player',rpc,alternative.route)
  await open()
  if(other)click('acrylic')
  else{
    assert.equal(c.selection('player',rpc),acrylic)
    assert.equal(find('save').disabled,false)
  }
  click('pin')
  assert.deepEqual(book.current('player',rpc,stocks[1]),drawing)
  assert.deepEqual(drawing.opening,triangle)
  assert.equal(drawing.revision,1)
})
