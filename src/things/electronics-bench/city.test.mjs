import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Scene} from 'three'
import {Bounds} from '../../physics.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {AudioService} from '../audio-system/index.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import equipment from '../makerspace-equipment/thing.ts'
import electronics,{accepts} from './thing.ts'
import {basePositions,positions,crosswalk,permitted} from './city.ts'

const time={year:2026,month:10,day:6,minute:720}
const permit={authorized:true,trained:true,service:true,dry:true,program:'SYDE',venture:true,member:true}
const solder=JSON.stringify(['bike-tail-light','solder']),wire=JSON.stringify(['extension-cord','wire-2'])
const count=(items,prop)=>Object.fromEntries(Object.entries(Object.groupBy(items,x=>x[prop])).map(([k,v])=>[k,v.length]))

test('Stable crosswalk, with partial confirmations and no duplicated Innovation equipment',()=>{
  const ids=positions.map(r=>r.id)
  assert.equal(crosswalk([]).length,9)
  assert.deepEqual(count(basePositions,'finish'),{worn:3,used:6})
  assert.deepEqual(crosswalk([...ids,...ids.toReversed()]),positions)
  assert.deepEqual(count(positions,'city'),{waterloo:24,kitchener:2})
  assert.deepEqual(count(positions,'rating'),{1:2,2:9,3:15})
  assert.equal(new Set(ids).size,26)
  for(const row of basePositions)assert.equal(positions.find(r=>r.id===row.id).finish,row.finish)
  const partial=crosswalk([ids.find(id=>id.includes('/sedra/1/1/'))])
  assert.equal(partial.filter(r=>r.group==='team').length,1)
  assert.equal(partial.find(r=>r.group==='team').seat,'N2')
  assert.ok(accepts({})&&accepts({aliases:ids}))
  for(const bad of [[ids[0],ids[0]],['unknown'],true])assert.equal(accepts({aliases:bad}),false)
})
test('Doors, training, wet service, expired credentials and venue hours',()=>{
  for(const row of positions){
    const grant={...permit,team:row.seat}
    assert.ok(permitted(row,time,grant))
    for(const field of ['service','authorized','trained','dry','open'])assert.equal(permitted(row,time,{...grant,[field]:false}),false)
    assert.equal(permitted(row,time,{...grant,expires:Date.UTC(2026,9,6)/60000+720}),false)
    if(row.site==='laurier'){
      for(const minute of [539,540,1019,1020])assert.equal(permitted(row,{...time,minute},grant),minute>=540&&minute<1020)
      assert.equal(permitted(row,{...time,day:10},grant),false)
    }
    if(row.group==='studio')assert.ok(permitted(row,{...time,minute:0},{...grant,program:'BME'}))
    if(row.group==='team')assert.equal(permitted(row,time,{...grant,team:'other'}),false)
  }
})

// The host, station registration, GLBs, Furniture, custody, crafting and
// damage records are real. Only the surrounding floor and actors are fixtures.
async function world(t,row,{silent=false,pending=false}={}){
  const stop=[],abort=new AbortController(),previous=globalThis.fetch
  const inventory=createInventory(undefined,()=>true),damage=new DamageModel(),audio=new AudioService()
  const f=furniture(abort.signal,{inventory,damage})
  const runtime=createCrafting({inventory,minute:()=>720,clear:()=>true,seed:37}),c=runtime.service
  const services={'furniture-asset-contract':f,'crafting-system':c,'inventory-and-ownership':inventory,
    'damage-model':damage,'audio-system':audio,'interaction-arbitration':{register:()=>()=>{}},
    'player-activity-state':{register:()=>()=>{}},'physics-and-ragdoll':{}}
  const ref=['syde','sedra'].includes(row.site)?'E5':row.site
  const x=152.822009,z=row.city==='waterloo'?-324.405893:5000,y=6.045
  assert.equal(municipality(x,z).toLowerCase(),row.city)
  const room={l:{b:{ref}},level:row.level,y,world:(x,z)=>[x,z],yaw:0,group:new Group(),barriers:new Bounds(),fits:()=>true,cleanup:[],ready:Promise.resolve()}
  const player={x,y,z},ctx={id:'electronics-bench',get:k=>services[k],rooms:{active:room,rendered:new Set()},city:{},player,avatar:{},scene:new Scene(),
    signal:abort.signal,physics:{walls:room.barriers},clock:{current:()=>time},checkpoint(){},onCleanup:fn=>stop.push(fn)}
  const machine=equipment.setup(ctx),host=services['makerspace-equipment']=machine.service
  const feature=electronics.setup(ctx),e=feature.service
  const waiting=Promise.withResolvers()
  globalThis.fetch=async url=>{
    if(pending&&url.endsWith('/instruments.glb'))await waiting.promise
    return new Response(await readFile('public'+url))
  }
  if(silent)audio.register=()=>{throw Error('Audio unavailable')}
  let closed=false
  function close(){
    if(closed)return
    closed=true
    for(const fn of stop.reverse())fn()
    abort.abort()
    runtime.dispose();audio.dispose();globalThis.fetch=previous
  }
  t.after(close)
  const state={...permit,team:row.seat}
  const actor=id=>c.registerActor(id,{read:()=>({feet:player,city:municipality(x,z),room:ref,level:row.level,ready:true})})
  actor('player')
  const socket={kind:'solder',id:row.id,x,z:z-1.175,yaw:0,owner:row.site,sweep:()=>true,actor:()=>({...player,room}),access:()=>true}
  const mount=()=>e.mountSeat(room,socket,row.seat,()=>state,row.rating)
  const events=[]
  c.subscribe({},v=>events.push(v))
  let serial=0
  const supply=(who='player',route=solder)=>{
    const unit=host.read(row.id,who).unit
    return (route===solder?['led-strip','battery-pack']:Array(3).fill('wire-bundle')).map(kind=>{
      const r=c.supply(who,'lot-'+(++serial),kind,who,{parent:unit,slot:'input'},'fixture')
      assert.equal(r.status,'committed',r.reason)
      return r.id
    })
  }
  const preview=(who='player',route=solder)=>c.preview(who,row.id,route)
  function start(who='player',route=solder){
    const p=preview(who,route)
    assert.ok(p.plan,p.reason)
    runtime.test.force(99)
    const r=c.start(p.plan,c.nextStart(who))
    assert.equal(r.status,'started',r.reason)
    return r.job.id
  }
  const advance=ms=>{for(let i=0;i<ms;i+=10)runtime.advance(.01)}
  return {host,runtime,feature,e,c,state,close,actor,socket,mount,supply,preview,start,events,advance,inventory,damage,waiting}
}

for(const row of positions)test('Fitted '+row.id+' '+row.seat,async t=>{
  const w=await world(t,row),release=await w.mount(),route=row.iron?solder:wire
  const {e,c}=w
  assert.ok(e.audit(row.city).find(r=>r.id===row.id).mounted)
  assert.equal(e.read(row.id,'player').capabilities.find(t=>t.capability==='soldering').level,row.iron?row.rating:0)
  if(!row.iron)assert.equal(w.preview().reason,'tools')
  w.supply('player',route)
  w.state.service=false;assert.equal(w.preview('player',route).reason,'permission');w.state.service=true
  w.state.expires=0;assert.equal(w.preview('player',route).reason,'permission');delete w.state.expires
  const id=w.start('player',route)
  w.advance(2400)
  assert.equal(c.job(id).result.outcome,'made')
  assert.equal(w.events.filter(e=>e.type==='result').length,1)
  const item=c.waiting('player',row.id)
  assert.equal(item.def.kind,JSON.parse(route)[0])
  assert.equal(c.collect('player',row.id,item.id).status,'committed')
  assert.equal(c.collect('player',row.id,item.id).status,'refused')
  release();release()
  assert.equal(c.station(row.id),undefined)
})

test('A delayed old load cannot attach after two stops or replace a restarted silent station',async t=>{
  const row=positions[0],old=await world(t,row,{pending:true})
  const first=old.mount()
  old.close();old.close()
  const current=await world(t,row,{silent:true})
  await current.mount()
  old.waiting.resolve()
  await assert.rejects(first)
  assert.deepEqual(current.e.stations(),[row.id])
  current.supply();current.start();current.advance(2400)
  assert.equal(current.events.filter(e=>e.type==='result').length,1)
})

test('Unload during stroke two and after commit preserve the inventory boundary',async t=>{
  const row=positions[0],w=await world(t,row)
  let release=await w.mount()
  const units=w.supply()
  w.start();w.advance(1090);release()
  release=await w.mount();w.advance(2400)
  assert.ok(units.every(id=>w.inventory.get(id)))
  assert.equal(w.c.waiting('player',row.id),undefined)
  w.start();w.advance(2300);release()
  release=await w.mount()
  assert.ok(w.c.waiting('player',row.id))
  assert.equal(w.events.filter(e=>e.type==='result').length,1)
  release()
})

test('Nine simultaneous trained students, six iron reservations, no buffered rival',async t=>{
  const students=[]
  for(const [index,row] of positions.filter(p=>p.group==='studio').entries()){
    const name='r'+(index+1),w=await world(t,row)
    w.actor(name)
    await w.mount()
    const unit=w.host.read(row.id,name).unit
    const q={actor:w.socket.owner,producer:JSON.parse(unit)[0],serial:1,minute:720,expected:{},changes:[
      {id:unit,kind:'grant',recipient:name,uses:['use','storage']}]}
    assert.equal(w.inventory.commit({...q,expected:w.inventory.preview(q).expected}).status,'committed')
    w.supply(name)
    students.push({w,name,row})
  }
  const starts=[]
  for(const {w,name,row} of students){
    if(row.iron)starts.push(w.start(name))
    else assert.equal(w.preview(name).reason,'tools')
  }
  assert.equal(starts.length,6)
  const {w,row}=students[0]
  w.advance(10)
  assert.equal(w.preview().reason,'busy')
  assert.equal(w.events.filter(e=>e.type==='started').length,1)
  w.advance(2390)
  const item=w.c.waiting('r1',row.id)
  assert.equal(item.owner,'r1')
  assert.equal(w.c.collect('r1',row.id,item.id).status,'committed')
  w.supply()
  w.advance(1000)
  assert.equal(w.events.filter(e=>e.type==='started').length,1)
  w.start();w.advance(2400)
  assert.equal(w.c.waiting('player',row.id).owner,'player')
  for(const {w,name,row} of students.slice(1)){
    w.advance(2400)
    assert.equal(w.c.waiting(name,row.id)?.owner,row.iron?name:undefined)
  }
  for(const {w} of students.reverse())w.close()
})

test('Independent component loss, repair, duplicate reports and stale lease',async t=>{
  const row=positions.find(p=>p.seat==='N2'),w=await world(t,row)
  const owner=await w.mount(),events=[]
  w.e.on('damaged',e=>events.push(e))
  const correct={meter:true,iron:true},broken={meter:true,iron:false}
  w.supply()
  w.start();w.advance(490)
  assert.ok(owner.condition(1,broken))
  assert.ok(owner.condition(1,broken))
  assert.equal(owner.condition(1,correct),false)
  assert.equal(owner.condition(3,correct),false)
  assert.equal(w.preview().reason,'tools')
  assert.equal(w.preview('player',wire).reason,'stock')
  assert.ok(owner.condition(2,correct))
  assert.ok(owner.condition(3,{meter:false,iron:true}))
  assert.equal(w.preview('player',wire).reason,'tools')
  assert.ok(w.preview().plan)
  assert.ok(owner.condition(4,correct))
  assert.deepEqual(events.map(e=>e.value),['iron','meter'])
  w.start();w.advance(2400)
  assert.equal(w.events.filter(e=>e.type==='result').length,1)
  owner()
  const next=await w.mount()
  assert.equal(owner.condition(5,broken),false)
  next()
})

test('A prohibited nested effect cannot register or leak a partial preview',async t=>{
  const row=positions[0],w=await world(t,row)
  await w.mount()
  const rogue=structuredClone(w.c.result('range-beacon'))
  rogue.id=rogue.def.kind='revision-b'
  rogue.routes[0].slots[0].require.form='rifle'
  assert.throws(()=>w.c.registerRecipes('adapter',1,[rogue]),/prohibited/)
  assert.equal(w.e.previewFrame('player',row.id,JSON.stringify([rogue.id,'geared'])),undefined)
  assert.equal(w.c.result(rogue.id),undefined)
  assert.equal(w.c.nextStart('player'),1)
})
