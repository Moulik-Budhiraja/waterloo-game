import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import {Object3D,PerspectiveCamera,Scene} from 'three'
import {chases} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import harness,{registerCapture} from '../src/things/capture-harness/thing.ts'
import {BicycleService} from '../src/things/bicycle-riding/index.ts'
import {fixture} from '../src/things/bicycle-riding/contact.ts'
import {hosts} from '../src/things/vehicle-framework/providers.ts'
import {roll} from '../src/things/ground-material-behaviour/rolling.ts'
import {controls} from '../src/things/storefront-kit/qa.ts'
import {key} from '../src/things/storefront-kit/index.ts'
import {graphics} from '../src/things/material-library/bridge.ts'
import {laboratory as desks} from '../src/things/desks-and-office-chairs-home/qa.ts'
import {candidate} from '../src/things/desks-and-office-chairs-home/fit.ts'
import {station} from '../src/things/desks-and-office-chairs-home/station.ts'
import {laboratory as sofas} from '../src/things/sofas-and-armchairs/qa.ts'
import {seating} from '../src/things/sofas-and-armchairs/index.ts'
import {furnished} from '../src/things/sofas-and-armchairs/room.ts'
import {furniture} from '../src/things/furniture-asset-contract/index.ts'
import dogs from '../src/things/dog-breeds/thing.ts'
import sleds from '../src/things/sleds-and-toboggans/thing.ts'

// The two live adapters use constructor parameter properties.
const hook=registerHooks({load(url,context,next){
  if(!/\/(bicycle-riding\/thing|pick-up-and-hold\/index)\.ts$/.test(url))return next(url,context)
  const source=stripTypeScriptTypes(readFileSync(new URL(url),'utf8'),{mode:'transform'})
  return {format:'module',source,shortCircuit:true}
}})
const [{default:bicycle},{default:pickup}]=await Promise.all([
  import('../src/things/bicycle-riding/thing.ts'),import('../src/things/pick-up-and-hold/thing.ts')
]).finally(()=>hook.deregister())

function replay(t){
  const cleanup=[]
  globalThis.window=Object.assign(new EventTarget(),{__take:{},walk:{update(){},chase:{place(){}}}})
  globalThis.location={hostname:'localhost',search:'?qa'}
  t.after(()=>{
    try{for(const fn of cleanup.reverse())fn()}
    finally{delete globalThis.window;delete globalThis.location}
  })
  const ctx={onCleanup:fn=>cleanup.push(fn),city:{},get:()=>({}),controls:{},rooms:{live:new Map()},
    physics:{bodies:{afterStep:()=>()=>{},on:()=>()=>{}}},sound:{},signal:new AbortController().signal}
  harness.setup(ctx)
  const read=id=>window.capture.observe(0).observations[id]
  return {ctx,read}
}

test('a normal street replay needs neither a staged companion nor a sled',t=>{
  const {ctx,read}=replay(t)
  Object.assign(ctx,{id:dogs.id,scene:new Scene(),player:{x:6,y:3,z:4,elapsed:2},people:{mobile:false}})
  dogs.setup(ctx)
  const dog=read(dogs.id)
  assert.equal(dog.state,null)
  assert.equal(dog.walk,null)
  assert.deepEqual(dog.records,[])
  assert.equal(dog.owners,0)
  const off=()=>()=>{}
  let held,interact
  const pickup={held:()=>held,plan:()=>undefined,subscribe:off,fits:[]}
  const services={'pick-up-and-hold':pickup,'material-impact-sounds':{observe:off},
    'inventory-and-ownership':{bindUse:off,get:()=>undefined}}
  ctx.get=name=>services[name]
  ctx.id=sleds.id
  sleds.setup(ctx)
  assert.deepEqual(read(sleds.id),{events:[],roots:0,feet:[6,3,4],held:null,fits:[],unit:null,
    winner:null,planned:false,time:0})
  ctx.controls.arbitration={service:{current:()=>({interact})}}
  held={id:'parcel',hands:2}
  interact={key:'carry'}
  const fit={status:'missing',side:'L',position:Infinity,angle:Infinity,gap:Infinity,bend:0}
  pickup.fits.push(fit)
  const state=read(sleds.id)
  assert.deepEqual(state.held,held)
  assert.equal(state.winner,'carry')
  assert.deepEqual(state.fits,[{...fit,position:null,angle:null,gap:null}])
  assert.equal(fit.angle,Infinity)
  fit.status='fit'
  assert.throws(()=>read(sleds.id),/Invalid capture observation for sleds-and-toboggans at position/)
})

test('pickup capture works before a fixture, at placement, and during a reach',async t=>{
  const {ctx,read}=replay(t),activity={}
  Object.assign(ctx,{city:{life:{},strike:-10,satchels:{}},scene:new Scene(),
    player:{x:37,y:5,z:42,elapsed:0,speed:0,running:0},avatar:{bones:{ArmL:new Object3D()}},
    get:()=>({register:()=>()=>{}}),controls:{activity:{read:()=>activity}}})
  const {service}=pickup.setup(ctx)
  const empty=read(pickup.id)
  assert.equal(empty.pose,null)
  assert.equal(empty.fit,null)
  assert.equal(empty.action,null)
  assert.equal(empty.owner,null)
  assert.deepEqual(empty.held,[])
  const placed=(await window.capture.prepare({[pickup.id]:'phone'},1))[pickup.id]
  assert.deepEqual(read(pickup.id),placed)
  assert.equal(placed.grip,0)
  assert.equal(placed.owner,'player')
  assert.equal(placed.pose.length,16)
  assert.equal(placed.events[0].type,'ready')
  activity.action={owner:'pick-up-and-hold',phase:'preparing'}
  service.lastFit={side:'R',status:'approaching',position:.15,angle:.08,gap:.01,bend:0}
  service.fits=[service.lastFit]
  const reaching=read(pickup.id)
  assert.deepEqual(reaching.action,activity.action)
  assert.deepEqual(reaching.fit,service.lastFit)
  assert.deepEqual(reaching.fits,service.fits)
  for(const status of ['stale','missing']){
    Object.assign(service.lastFit,{status,position:Infinity,angle:Infinity})
    const unavailable=read(pickup.id)
    assert.deepEqual(unavailable.fit,{...service.lastFit,position:null,angle:null})
    assert.deepEqual(unavailable.fits,[unavailable.fit])
    assert.equal(service.lastFit.position,Infinity)
  }
  service.lastFit.status='fit'
  assert.throws(()=>read(pickup.id),/Invalid capture observation/)
  service.lastFit.position=.001
  service.lastFit.angle=NaN
  assert.throws(()=>read(pickup.id),/Invalid capture observation/)
})

test('bicycle replay keeps real skid audio and records silence when parked or airborne',t=>{
  const {ctx,read}=replay(t),bike=new BicycleService()
  const cycles={bike,active:-1,phys:{plan:{data:{}}},speed:0,distance:0,charge:100,helmet:false,
    vehicles:[{at:{x:0,y:0},yaw:0,roll:0}],mounted:false,resident:{cents:0,lease:false}}
  hosts.set(ctx.city,{cycles})
  bicycle.setup({...ctx,id:bicycle.id})
  assert.equal(read(bicycle.id).sound.skid,null)
  assert.equal(roll(bike.wheels,0).skid,undefined)
  cycles.speed=5
  for(const w of bike.wheels)w.sample(fixture('ice'))
  for(let i=0;i<3;i++)bike.step(cycles.speed,{pedal:0,steer:0,brake:1},5.55)
  const moving=read(bicycle.id)
  assert.equal(moving.sound.skid.band,3200)
  assert.deepEqual(moving.sound,roll(bike.wheels,cycles.speed))
  assert.deepEqual(moving.events,bike.events)
  for(const w of bike.wheels)w.detach()
  assert.equal(read(bicycle.id).sound.skid,null)
})

test('storefront replay follows streaming, including a loaded leaf without a room or bank',t=>{
  const {ctx,read}=replay(t),id='storefront-kit',live=new Map()
  const layout={b:{base:1},edges:[{length:6,door:{t:3}}]}
  ctx.sound.architecture={live,coatShopGlass(){},shopGlass:{print(){}}}
  ctx.get=()=>({live:()=>[],subscribe:()=>()=>{}})
  const qa=controls(ctx,layout,{})
  ctx.onCleanup(registerCapture(id,qa))
  assert.deepEqual(read(id),{key,loaded:false})
  const model={panels:[{open:0,yaw:.4}]}
  live.set(layout,model)
  assert.deepEqual(read(id),{key,loaded:false})
  const leaf=new Object3D()
  leaf.position.set(1,2,3)
  model.panels[0].parts=[leaf]
  const outside=read(id)
  assert.equal(outside.room,null)
  assert.equal(outside.leaf,1)
  assert.deepEqual(outside.hinge,[1,2,3])
  model.bank={visible:true};leaf.visible=false
  ctx.rooms.live.set(layout,{group:{visible:false}})
  assert.equal(read(id).room,false)
  assert.equal(read(id).leaf,1)
  ctx.rooms.live.get(layout).group.visible=true
  assert.deepEqual(read(id),qa.inspect())
  live.delete(layout)
  assert.deepEqual(read(id),{key,loaded:false})
})

test('desk replay covers an empty room and stations with or without a drawer',async t=>{
  const {ctx,read}=replay(t),id='desks-and-office-chairs-home'
  Object.assign(ctx,{gfx:{},camera:new PerspectiveCamera(),city:{life:{reset(){}}},player:new Walker(),avatar:{pose(){}},
    rooms:{active:{y:1}},controls:{clear(){}},people:{selected:[],models:[],createBody:()=>({identify:()=>({releaseRig(){}})})}})
  graphics.set(ctx.gfx,{renderer:{}})
  chases.set(ctx.camera,{place(){},tick(){}})
  const controller={draw(){},cancel(){}},subscribe=()=>()=>{}
  const world={subscribe,actor:()=>controller,player:controller,end(){},arbitration:{current:()=>({})}}
  const service={subscribe,controls:controller,prepare:v=>v,publish({x,z,room,desk,chair,space,initial}){
    return {q:{x,y:room.y,z},fit:candidate(desk,chair,space),release(){},
      work:station(id,desk,chair,initial,()=>{},()=>{},()=>false,()=>{}),
      read:()=>({condition:[{cause:undefined},{cause:'impact'}]})}
  }}
  const qa=desks(ctx,service,world)
  ctx.onCleanup(registerCapture(id,{observe:qa.inspect,dispose:qa.dispose}))
  const empty=read(id)
  assert.equal(empty.clearances,null)
  assert.equal(empty.inventory,null)
  assert.equal(empty.work,null)
  await qa.fixture()
  const full=read(id)
  assert.equal(full.inventory.letter,null)
  assert.equal(full.work.motion,null)
  assert.equal(full.work.device,null)
  assert.deepEqual(full.station.condition,[{cause:null},{cause:'impact'}])
  await qa.fixture('secretary')
  assert.equal(read(id).inventory.letter.def.kind,'letter')
})

test('sofa replay covers absent furniture, a restored room, and an occupied seat',t=>{
  const {ctx,read}=replay(t),id='sofas-and-armchairs'
  Object.assign(ctx,{gfx:{},camera:new PerspectiveCamera()})
  graphics.set(ctx.gfx,{renderer:{}})
  const api=furniture(ctx.signal),owner=seating(api)
  ctx.onCleanup(api.clear)
  ctx.onCleanup(owner.clear)
  const qa=sofas(ctx,owner,()=>{})
  ctx.onCleanup(registerCapture(id,{observe:qa.inspect,dispose:qa.dispose}))
  const empty=read(id)
  assert.equal(empty.state,null)
  assert.equal(empty.motion,null)
  assert.equal(empty.measurements,null)
  assert.ok(empty.contacts.length)
  const room=furnished('track',()=>[])
  try{qa.restore({...room.checkpoint(),cover:empty.input})}finally{room.dispose()}
  const active=read(id)
  assert.equal(active.requests,0)
  assert.ok(active.state.condition.length>0)
  assert.ok(active.state.condition.every(part=>part.cause===null))
  assert.ok(qa.actor('resident','bay1'))
  qa.advance(1000)
  const occupied=read(id)
  assert.equal(occupied.motion.actors[0].next,null)
  assert.deepEqual(occupied.state.occupants,['bay1'])
})
