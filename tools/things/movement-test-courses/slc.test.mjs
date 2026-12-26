import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {createCanvas} from '@napi-rs/canvas'
import {phys,plan,ground} from '../../../tests/world.mjs'
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import {Controls} from '../../../src/input.ts'
import {Chase} from '../../../src/camera.ts'
import {Walker} from '../../../src/physics.ts'
import {Life} from '../../../src/life.ts'
import {Person,getModels} from '../../../src/people.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../../../src/things/physics-and-ragdoll/world.ts'
import {bodyLab} from '../../../src/things/physics-and-ragdoll/lab.ts'
import activity from '../../../src/things/player-activity-state/thing.ts'
import playerController from '../../../src/things/player-controller/thing.ts'
import jump from '../../../src/things/jump-and-landing/thing.ts'
import traversal from '../../../src/things/traversal-markup/thing.ts'
import mantle,{mantleTests} from '../../../src/things/ledge-grab-and-mantle/thing.ts'
import {site} from '../../../src/things/movement-test-courses/sites.ts'
import {courses} from './routes.mjs'
import {measureSite} from './measure.mjs'
import {adapter,sha} from './cases.mjs'

const routes=['slc-ledge','slc-miss'].map(id=>courses().find(c=>c.id===id))

async function patio(t,c,live=false){
  const asset=path=>readFile(new URL('../../../public'+path,import.meta.url))
  t.mock.method(globalThis,'fetch',async path=>new Response(await asset(path)))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(path){
    const data=await asset(path)
    return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  })
  t.mock.method(Date,'now',()=>Date.parse(c.when))
  const walk={renderer:{getContext:()=>({isContextLost:()=>false,drawingBufferWidth:640,drawingBufferHeight:400})},
    waterloo:{value:{year:2026,month:6,day:16,offset:-240,minute:720,sky:'Clear'}},
    terrain:{pending:new Map(),loadStart:async()=>{}},things:{ready:true},
    activityTest:{isolate(value){walk.isolated=value}}}
  globalThis.window=Object.assign(new EventTarget(),{walk})
  globalThis.document={createElement:()=>createCanvas(96,96)}
  globalThis.location=new URL(c.park?'http://localhost/':'http://localhost/?qa')
  const clean=[],owner=new AbortController()
  t.after(()=>{
    owner.abort()
    for(const undo of clean.reverse())undo()
    delete globalThis.window
    delete globalThis.document
    delete globalThis.location
  })
  const avatar=new Person((await getModels()).student).identify('player',0)
  clean.push(()=>avatar.releaseRig())
  const [x,z,yaw,pitch]=c.pose,player=new Walker()
  player.teleport(x,phys.height(x,z),z,yaw)
  phys.walkY=player.y
  const cam=live?new Chase():{yaw,pitch}
  if(live)cam.place(yaw,pitch)
  const controls=live?keyboard(t,cam):{keys:new Set(),clear(){this.keys.clear();this.onClear?.()}}
  const city={life:new Life(),cam,satchels:{},damage:new DamageModel()}
  const services={'damage-model':city.damage,'ground-surfaces':ground.surfaces,'character-animation':avatar.bindings}
  const ctx={physics:phys,plan,ground,rooms:{live:new Map()},people:{selected:[],encounters:{}},
    player,controls,avatar,city,sound:{landing(){},strike(){}},signal:owner.signal,
    get:id=>services[id],onCleanup:fn=>clean.push(fn)}
  const solver=services['physics-and-ragdoll']=phys.bodies=new PhysicsService(liveWorld(ctx))
  clean.push(()=>{solver.dispose();phys.bodies=undefined})
  if(!c.park)bodyLab(ctx,()=>new PhysicsService())
  for(const thing of [activity,playerController,jump,traversal,mantle])services[thing.id]=thing.setup(ctx).service
  await services[traversal.id].ready(0)
  const provider=mantleTests.get(player)
  if(c.park)assert.equal(provider,undefined)
  else assert.equal(provider.city.status().bound,true)
  const take=(cancel=new AbortController())=>{
    const course=site({...ctx,signal:cancel.signal},c.fixtures[adapter])
    clean.push(course.dispose)
    return course
  }
  return {ctx,owner,take,walk,provider,solver,controller:services[playerController.id]}
}

function replay(c,{ctx,solver,controller},course){
  const {controls,city:{cam,life},player:p}=ctx,held=controls.keys,rows=[]
  for(let tick=0;tick<=c.ticks;tick++){
    const inputs=c.inputs.filter(e=>e[0]===tick),{x,y,z}=p
    if(course)rows.push({tick,inputs,held:[...held],player:{x,y,z},
      actorDigest:sha(JSON.stringify(ctx.people.selected)),observations:{[adapter]:course.observe(tick)}})
    else rows.push({tick,grip:p.mantle?.ty,support:p.support?.top})
    if(tick===c.ticks)break
    for(const [,op,code] of inputs){
      if(op==='down')held.add(code)
      else held.delete(code)
      window.dispatchEvent(Object.assign(new Event('key'+op),{code}))
    }
    const input=controls.input={forward:+held.has('KeyW')-+held.has('KeyS'),right:0,run:false,
      jump:inputs.some(([,op,key])=>op==='down'&&key==='Space'),jumpHeld:held.has('Space')}
    controller.frame()
    // Main advances Walker directly during a legacy climb. Managed strokes
    // stay on the player controller's 120 Hz solver instead.
    const walk=!p.mantle||p.mantle.stroke?controller.collect:undefined,n=walk?1:2
    for(let i=0;i<n;i++)life.step(1/60/n,p,input,cam,phys,walk)
    solver.advance(1/60)
    controls.binding.sample()
  }
  return rows
}

for(const c of routes){
  test(c.id+' preserves the reviewed Walker timing and restores the live provider',async t=>{
    const host=await patio(t,c),grid=phys.outdoor.grid,course=host.take()
    await course.prepare(c.seed)
    await course.ready('site')
    assert.equal(host.provider.city.status().bound,false)
    const result=measureSite(c,replay(c,host,course))
    assert.deepEqual(result.summary.diagnostics,[])
    course.dispose()
    assert.equal(host.provider.city.status().bound,true)
    assert.equal(phys.outdoor.grid,grid)
    assert.equal(host.walk.isolated,false)
  })
  test(c.id+' managed grip with the historical walk requires a backed cap',async t=>{
    const host=await patio(t,c),ledge=c.id==='slc-ledge',events=[]
    const stop=host.provider.onMantle(e=>events.push(e.kind))
    host.provider.inferredRim(ledge)
    const rows=replay(c,host)
    stop()
    host.provider.inferredRim(false)
    assert.deepEqual(events,ledge?['reserved','planted','handsFree','supported','finished']:[])
    assert.equal(rows.find(r=>r.grip===4.25)?.tick,ledge?24:undefined)
    assert.equal(rows.find(r=>r.support===4.25)?.tick,ledge?55:undefined)
  })
}

test('a rejected or cancelled SLC setup restores the original grid and provider',async t=>{
  const c=routes[0],{take,provider,walk}=await patio(t,c),grid=phys.outdoor.grid
  const restored=()=>{
    assert.equal(provider.city.status().bound,true)
    assert.equal(phys.outdoor.grid,grid)
    assert.equal(walk.isolated,false)
  }
  const {loadStart}=walk.terrain
  walk.terrain.loadStart=async()=>{throw Error('failed load')}
  await assert.rejects(take().prepare(c.seed),/failed load/)
  restored()
  walk.terrain.loadStart=loadStart
  const invalid=take()
  await invalid.prepare(c.seed)
  await assert.rejects(invalid.ready('wrong site'),/Invalid site/)
  restored()

  const pending=Promise.withResolvers(),cancel=new AbortController(),interrupted=take(cancel)
  walk.terrain.loadStart=()=>pending.promise
  const preparing=interrupted.prepare(c.seed)
  assert.equal(provider.city.status().bound,false)
  assert.notEqual(phys.outdoor.grid,grid)
  cancel.abort()
  restored()

  // A late completion from the old take must never touch its successor.
  walk.terrain.loadStart=loadStart
  const next=take()
  await next.prepare(c.seed)
  const current=phys.outdoor.grid
  pending.resolve()
  await assert.rejects(preparing,{name:'AbortError'})
  interrupted.dispose()
  assert.equal(phys.outdoor.grid,current)
  assert.equal(provider.city.status().bound,false)
  next.dispose()
  restored()
})

test('a missing live mantle provider fails setup without changing its prior state',async t=>{
  const c=routes[0],{take,provider}=await patio(t,c),grid=phys.outdoor.grid
  provider.city.enable(false)
  await assert.rejects(take().prepare(c.seed),/Missing live mantle provider/)
  assert.equal(provider.city.status().bound,false)
  assert.equal(phys.outdoor.grid,grid)
})

test('tearing down the host removes the SLC fixture without restarting a retired owner',async t=>{
  const c=routes[0],{owner,take,provider,walk}=await patio(t,c),grid=phys.outdoor.grid
  const course=take(owner)
  await course.prepare(c.seed)
  await course.ready('site')
  owner.abort()
  course.dispose()
  assert.equal(phys.outdoor.grid,grid)
  assert.equal(walk.isolated,false)
  assert.equal(provider.city.status().bound,false)
})

// Supply the HUD nodes used by Controls. The key handlers, permissions,
// held input, gait requests and jump buffering all run on the game path.
function keyboard(t,cam){
  class Element extends EventTarget{
    classList={toggle(){}}
    firstElementChild={style:{}}
    after(){}
  }
  const nodes=new Map(),canvas=document.createElement
  globalThis.document=Object.assign(new EventTarget(),{
    hasFocus:()=>true,body:new Element(),createElement:tag=>tag==='button'?new Element():canvas(tag),
    getElementById(id){
      if(!nodes.has(id))nodes.set(id,new Element())
      return nodes.get(id)
    }
  })
  const globals={HTMLElement:Element,HTMLButtonElement:Element,innerWidth:640,innerHeight:400}
  Object.assign(globalThis,globals)
  t.after(()=>{for(const name of Object.keys(globals))delete globalThis[name]})
  return new Controls(cam,()=>false,()=>{},()=>{})
}

async function currentMotion(t,c){
  // The animation module imports Cycles, whose constructor uses TypeScript
  // parameter properties. Only this import needs more than type stripping.
  const hook=registerHooks({load(url,context,next){
    if(!url.endsWith('/src/cycles.ts'))return next(url,context)
    const source=stripTypeScriptTypes(readFileSync(new URL(url),'utf8'),{mode:'transform'})
    return {format:'module',source,shortCircuit:true}
  }})
  const [{default:gaits},{finishPose}]=await Promise.all([
    import('../../../src/things/locomotion-gaits/thing.ts'),import('../../../src/things/character-animation/thing.ts')
  ]).finally(()=>hook.deregister())
  const {ctx,provider,solver,controller}=await patio(t,c,true)
  const {controls,avatar,city:{cam,life},player:p}=ctx
  const layout={register:()=>({publish(){},remove(){}})}
  const {service}=gaits.setup({...ctx,get:id=>id==='touch-hud-layout'?layout:ctx.get(id)})
  await t.waitFor(()=>assert(ctx.sound.gaitActor===p,'Current gait clips did not bind'),{timeout:5000})
  const grip=[],flight=[],steps=[],rows=[]
  ctx.onCleanup(service.subscribeResolved(e=>steps.push(e)))
  ctx.onCleanup(ctx.get(jump.id).onFlight(e=>flight.push(e)))
  ctx.onCleanup(ctx.get(mantle.id).onMantle(e=>grip.push(e)))
  provider?.inferredRim(c.id==='slc-ledge')
  const dt=1/(c.park?120:60)
  for(let tick=0;tick<c.ticks;tick++){
    for(const [n,op,code] of c.inputs)if(n===tick)
      window.dispatchEvent(Object.assign(new Event('key'+op),{code}))
    const input=controls.tick(dt,cam)
    if(Math.hypot(input.right,input.forward)>.075)input.facing=cam.yaw
    else delete input.facing
    controller.frame()
    life.step(dt,p,input,cam,phys,controller.collect)
    solver.advance(dt)
    controls.binding.sample()
    life.pose(controller.presentation(),avatar,phys,cam)
    finishPose(avatar,p.elapsed)
    rows.push({tick:tick+1,grip:p.mantle?.grip,top:p.support?.top,grounded:p.grounded,y:p.y,speed:p.speed})
  }
  provider?.inferredRim(false)
  const speed=c.park?7:1.4
  assert(steps.length,'No movement observed from current gait provider')
  assert.equal(steps[0].request.source,'keyboard')
  assert.equal(steps[0].target,speed)
  assert.equal(Math.max(...steps.map(e=>e.speed)),speed)
  assert.equal(steps.find(e=>e.speed===speed)?.track,c.park?'sprint':'walk')
  assert.equal(steps.at(-1).track,'idle')
  assert.equal(controls.keys.size,0)
  assert.equal(controller.readMotion().owner,'walker')
  assert.equal(p.speed,0)
  assert(p.grounded)
  return {rows,grip,flight,steps}
}

const climb=['reserved','planted','handsFree','supported','finished']
for(const c of routes)test(c.id+' uses the current walk and managed grip on the same keys',async t=>{
  const {rows,grip,flight,steps}=await currentMotion(t,c)
  const ledge=c.id==='slc-ledge'
  assert.deepEqual(flight.filter(e=>e.kind==='launch').map(e=>e.step),[35])
  assert.deepEqual(flight.filter(e=>e.kind==='gripAccepted').map(e=>e.step),ledge?[58]:[])
  assert.deepEqual(grip.map(e=>e.kind),ledge?climb:[])
  assert.equal(rows.find(r=>r.grip)?.tick,ledge?29:undefined)
  assert.equal(rows.find(r=>r.top)?.tick,ledge?60:undefined)
  if(ledge){
    assert(rows[28].grip>0&&rows[28].grip<=.56)
    assert(rows[59].grounded&&rows[59].top===4.25&&rows[59].y===4.25)
    assert(steps.some(e=>e.tick>120&&e.speed===1.4&&e.track==='walk'))
    assert(rows[139].grounded&&!rows[140].grounded)
  }
  assert.equal(flight.filter(e=>e.kind==='landingResolved').length,1)
  assert(Math.abs(rows.at(-1).y-3.07)<.001)
})

// Repeat the park approach from the mantle check on the actual city roof,
// with QA disabled. Keep stepping after release until braking completes.
for(const jump of [true,false])test('sprint toward the park roof '+(jump?'with':'without')+' a jump',async t=>{
  const c={park:true,when:routes[0].when,pose:[1066.5183,300.9884,.63166,.18],ticks:204,
    inputs:[[0,'down','KeyW'],[0,'down','ShiftLeft'],...(jump?[[54,'down','Space'],[165,'up','Space']]:[]),
      [165,'up','KeyW'],[165,'up','ShiftLeft']]}
  const {rows,grip,steps}=await currentMotion(t,c)
  assert.deepEqual(grip.map(e=>e.kind),jump?climb:[])
  if(!jump)return assert(rows.every(r=>r.grounded&&r.y<0&&!r.top))
  assert.equal(rows.find(r=>r.grip)?.tick,56)
  assert.equal(rows.find(r=>r.top)?.tick,118)
  assert.equal(grip[1].contacts[0][1],1.495)
  assert(steps.some(e=>e.tick>118&&e.speed===7&&e.track==='sprint'))
  assert(rows.at(-1).top===1.502&&rows.at(-1).y===1.502)
})
