import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group} from 'three'
import {allocation} from '../../../src/things/makerspace-equipment/finish.ts'
import thing from '../../../src/things/makerspace-equipment/thing.ts'
import {Bounds} from '../../../src/physics.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'
import {AudioService} from '../../../src/things/audio-system/index.ts'
import {sites,layout,footprints} from '../../../src/things/makerspace-equipment/sites.ts'
import {municipality} from '../../../src/things/held-props-and-grips/municipality.ts'

function setup(t){
  const previous=globalThis.fetch,stop=[],signal=new AbortController()
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  const inventory=createInventory(undefined,()=>true),damage=new DamageModel()
  const f=furniture(signal.signal,{inventory,damage}),audio=new AudioService()
  let durable=true
  const run=createCrafting({inventory,minute:()=>720,clear:()=>true,seed:37,durable:()=>durable})
  const services={'furniture-asset-contract':f,'crafting-system':run.service,'inventory-and-ownership':inventory,
    'damage-model':damage,'audio-system':audio,'interaction-arbitration':{register:()=>()=>{}}}
  const room={l:{b:{ref:'test'}},level:1,y:6,world:(x,z)=>[x,z],yaw:0,group:new Group(),barriers:new Bounds(),fits:()=>true,cleanup:[],ready:Promise.resolve()}
  const player={x:150,y:6,z:-324}
  const instance=thing.setup({get:k=>services[k],rooms:{active:room,rendered:new Set()},city:{},player,avatar:{},physics:{walls:room.barriers},
    clock:{current:()=>({year:2026,month:10,day:6,minute:720})},checkpoint(){},onCleanup:fn=>stop.push(fn)})
  run.service.registerActor('player',{read:()=>({feet:player,city:municipality(player.x,player.z),room:'test',level:1,ready:true})})
  t.after(()=>{for(const fn of stop.reverse())fn();signal.abort();run.dispose();audio.dispose();globalThis.fetch=previous})
  return {room,api:instance.service,inventory,run,c:run.service,damage,player,setDurable:v=>durable=v}
}

test('all grouped placements reject duplicates and release only their own generation',async t=>{
  const {room,api}=setup(t)
  let granted=false
  for(const site of sites){
    const rows=api.catalogue(site)
    const positions=new Map(rows.map(({kind,id},i)=>[id,{x:150+i%8*2.5,z:-324+Math.floor(i/8)*3.5-footprints[kind][1]/2,yaw:0}]))
    const mount=()=>api.mountGroup(room,site,positions,(_,row)=>granted?{staff:true,member:true,team:row.bay,venture:true}:{})
    const off=await mount()
    assert.equal(allocation(),4194300)
    await assert.rejects(mount())
    assert.equal(room.group.children.length,rows.length)
    for(const row of rows){
      granted=false
      const v=api.read(row.id,'player')
      assert.equal(v.family,row.family)
      assert.ok(v.physical.revision,row.id)
      granted=true
      const after=api.read(row.id,'player')
      if(['innovation','sedra','kwartzlab'].includes(site))assert.deepEqual([v.permitted,after.permitted],[false,true])
      if(site==='cph')assert.equal(after.permitted,false)
      if(site==='rpc'&&row.kind==='laser')assert.equal(v.permitted,row.service)
    }
    off();assert.equal(room.group.children.length,0)
    const again=await mount()
    off();assert.equal(room.group.children.length,rows.length)
    again();assert.equal(room.cleanup.length,0);assert.equal(allocation(),0)
  }
})
test('lattice tries the next orientation, then advances local Z',()=>{
  const calls=[]
  const positions=layout('eastside',[0,0,5,5],(row,p)=>{calls.push(p);return calls.length===3})
  assert.equal(positions.size,1)
  assert.ok(calls[2].z>=calls[0].z)
  assert.equal(layout('eastside',[0,0,1,1],()=>true).size,0)
})
test('sweep obstruction and failed save leave stock in place, retry commits once',async t=>{
  const {room,api,inventory,c,run,setDurable}=setup(t)
  const id='wall'
  const release=await api.mountMachine(room,{kind:'wall',id,x:150,z:-325.15,yaw:0,owner:'shop',access:()=>true})
  const {unit}=api.read(id,'player')
  const route=JSON.stringify(['gear-reducer','wrench'])
  for(const m of ['bearing-set','steel-sheet'])assert.equal(c.supply('player',m,m,'player',{parent:unit,slot:'input'},'fixture').status,'committed')
  const preview=()=>c.preview('player',id,route)
  assert.ok(preview().plan,preview().reason)
  const cube=room.barriers.box(150,-325.15-.2+.275/Math.sqrt(2),.02,.02,0,6.875+.275/Math.sqrt(2),.02)
  assert.equal(preview().reason,'closed')
  for(const cell of room.barriers.grid.cells.values())for(const wall of cube){const i=cell.indexOf(wall);if(i>=0)cell.splice(i,1)}
  run.test.force(99)
  const start=()=>assert.equal(c.start(preview().plan,c.nextStart('player')).status,'started')
  start();run.advance(.4);setDurable(false);run.advance(9.2)
  assert.equal(inventory.contents(unit).length,2)
  assert.equal(c.waiting('player',id),undefined)
  setDurable(true)
  start();run.advance(9.6)
  const result=c.waiting('player',id)
  assert.equal(result?.def.kind,'gear-reducer')
  const restored=createInventory(structuredClone(inventory.save()),()=>true)
  assert.deepEqual(restored.contents(unit).map(v=>v.id),[result.id])
  release()
})

test('specialist revision stays with a loaded job until delivery',async t=>{
  const {room,api,c,run}=setup(t)
  const id='test-printer',family='3d-printer'
  const release=await api.mountMachine(room,{kind:'printer',id,x:150,z:-325.175,yaw:0,owner:'shop',access:()=>true})
  const {unit}=api.read(id,'player')
  const route=JSON.stringify(['cable-clip','print']),changes=[]
  const provider={revision:3,run:()=>3,change:e=>changes.push(e.type)}
  const off=api.bindProcess(family,provider)
  assert.throws(()=>api.bindProcess(family,provider))
  assert.equal(c.supply('player','filament','print-filament','player',{parent:unit,slot:'input'},'fixture').status,'committed')
  run.test.force(99)
  const offer=c.preview('player',id,route)
  assert.equal(offer.seconds,3.6)
  assert.equal(c.start(offer.plan,c.nextStart('player')).status,'started')
  run.advance(.6);off()
  const next=api.bindProcess(family,{revision:4,run:()=>5})
  off()
  assert.equal(api.read(id,'player').process,3)
  api.setPower(id,false);run.advance(.5)
  assert.equal(c.machines(id)[0].status,'paused')
  api.setPower(id,true);run.advance(3.1)
  assert.ok(changes.includes('paused')&&changes.includes('resumed')&&changes.includes('result'))
  assert.equal(c.waiting('player',id).def.kind,'cable-clip')
  assert.equal(api.read(id,'player').process,undefined)
  next();release()
})

test('destroying a loaded cutter cancels exactly once and leaves the stock',async t=>{
  const {room,api,c,inventory,run}=setup(t)
  const id='test-laser'
  const release=await api.mountMachine(room,{kind:'laser',id,x:150,z:-325.35,yaw:0,owner:'shop',access:()=>true})
  const {unit}=api.read(id,'player')
  const events=[]
  c.subscribe({station:id},e=>events.push(e.type))
  c.supply('player','panel','acrylic-sheet','player',{parent:unit,slot:'input'},'fixture')
  assert.equal(c.start(c.preview('player',id,JSON.stringify(['dough-scraper','laser'])).plan,c.nextStart('player')).status,'started')
  run.advance(2)
  assert.equal(c.machines(id).length,1)
  assert.equal(api.destroy(id),true)
  assert.equal(api.destroy(id),false)
  release();run.advance(31)
  assert.equal(events.filter(e=>e==='cancel').length,1)
  assert.ok(!events.includes('result'))
  assert.deepEqual(inventory.contents(unit).map(v=>v.def.kind),['acrylic-sheet'])
  assert.equal(allocation(),0)
})

test('a delayed export cannot attach after room cleanup or displace the next generation',async t=>{
  const {room,api}=setup(t)
  const original=globalThis.fetch
  let waiting,resume
  const requested=new Promise(r=>waiting=r),late=new Promise(r=>resume=r)
  globalThis.fetch=async url=>{waiting();await late;return original(url)}
  const socket={kind:'solder',id:'tool',x:150,z:-325.175,yaw:0,owner:'shop',access:()=>true}
  const first=api.mountMachine(room,socket)
  await requested
  room.cleanup[0]()
  globalThis.fetch=original
  const release=await api.mountMachine(room,socket)
  resume()
  await assert.rejects(first)
  assert.equal(room.group.children.length,1)
  assert.equal(api.read(socket.id,'player').status,'ready')
  release()
  assert.equal(room.group.children.length,0)
  assert.equal(allocation(),0)
})

test('an obstruction rolls back the entire pending group',async t=>{
  const {room,api}=setup(t)
  const rows=api.catalogue('cph')
  const positions=new Map(rows.map(({id},i)=>[id,{x:150+3*i,z:-325,yaw:0}]))
  room.barriers.box(156,-325,.1,.1,0,6,.6)
  await assert.rejects(api.mountGroup(room,'cph',positions,()=>({})),/obstructed/)
  for(const row of rows)assert.equal(api.read(row.id,'player'),undefined)
  assert.equal(room.group.children.length,0)
  assert.equal(room.cleanup.length,0)
  assert.equal(allocation(),0)
})
