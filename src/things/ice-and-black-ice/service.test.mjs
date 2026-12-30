import assert from 'node:assert/strict'
import test from 'node:test'
import {createClock} from '../game-clock/index.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {outlook,waterlooSun} from '../../weather.ts'
import {install} from '../surface-weather-layer/service.ts'
import {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {film} from '../temperature-and-comfort/film.ts'
import thing from './thing.ts'
import {hour} from './water.ts'

const epoch=1768500000000
function scene(t,saved){
  const clock=createClock(epoch)
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Clear'))
  env.replacePins('test',{wind:[0,0],celsius:-4,humidityPct:100,precipitation:'none',rateMmH:0})
  const ctrl=new AbortController(),layerCtrl=new AbortController(),clean=[]
  const ground={groundAt(x,z,level='ground'){
    if(Math.hypot(x-165,z+371)>5)return null
    return {x,y:5,z,level,normal:[0,1,0],code:4,part:'walk'}
  },groundChanged(){return ()=>{}},supportsAt(){return []},groundReady:async()=>{}}
  const layer=install(env,ground,()=>[],layerCtrl.signal,()=>clock.now().instant,async()=>{})
  const deps={'game-clock':clock,'environment-state':env,'surface-weather-layer':layer.service,
    'ground-surfaces':ground,'temperature-and-comfort':{film}}
  const stage=new SurfaceStage(),city={}
  const before=globalThis.location
  globalThis.location={hostname:'example.org'}
  const instance=thing.setup({city,signal:ctrl.signal,saved,gfx:{surfaceStage:stage},
    get:id=>deps[id],onCleanup:f=>clean.push(f),checkpoint(){}})
  globalThis.location=before
  t.after(()=>{
    ctrl.abort()
    for(const fn of clean.reverse())fn()
    layerCtrl.abort();layer.stop();env.stop();clock.stop()
    assert.equal(stage.uniforms.swLocal.value,null)
  })
  return {clock,env,layer,stage,...instance}
}
const hit={x:165.0124,y:5,z:-371.311}
test('quarter-metre field skips the old contact echo, preserves pin, survives checkpoint',async t=>{
  const {service,save,layer,stage,env}=scene(t)
  const receipt={id:'a',instant:epoch,point:hit,phase:'solid',part:'walk',material:'pavers',level:'ground',litres:.015625}
  await service.ready()
  const events=[]
  const off=service.subscribe('test',e=>events.push(e))
  assert.equal(service.acceptMelt(receipt),'accepted')
  assert.equal(service.sample(hit).H,1)
  assert.equal(service.sample({...hit,x:165.3}).H,0)
  assert.equal(stage.uniforms.swCount.value,1)
  assert.equal(layer.contacts.size,0)
  env.replacePins('treatment',{ice:0})
  assert.equal(service.sample(hit).H,0)
  assert.equal(service.sample(hit).I,.25)
  env.clearPins('treatment')
  off();off()
  assert.equal(events.length,1)
  const restored=scene(t,JSON.parse(JSON.stringify(save())))
  assert.equal(restored.service.acceptMelt(receipt),'duplicate')
  assert.equal(restored.service.sample(hit).H,1)
})
test('source can retire, observations cannot accelerate thermal transfer',t=>{
  const {service,clock,env,update}=scene(t)
  const off=service.registerSource('pool',({instant})=>[{...hit,instant,L:2,depth:2,pool:'sink'}])
  update();off();off()
  for(let i=1;i<=4;i++){
    clock.step(1800);env.refresh();update()
    const p=service.sample(hit)
    assert.equal(p.instant,epoch+i*hour/2)
    assert.equal(p.I,i/2)
    assert.deepEqual(service.sample(hit),p)
  }
})

test('a continuous strip across a signed page seam populates both gutters before any contact',async t=>{
  const {field}=await import('./map.ts')
  const {cell,empty,centre}=await import('./water.ts')
  const s=empty(epoch),stage=new SurfaceStage(),map=field(stage)
  t.after(()=>map.stop())
  for(let i=-12;i<=12;i++){
    const c=cell(s,{x:centre(i),y:5,z:.125,A:1,level:'ground',part:'path',area:.0625,capacity:.25})
    c.I=i===0?.125:.25
  }
  map.publish(s)
  const {swLocal,swCount}=stage.uniforms
  assert.equal(swCount.value,2)
  const data=swLocal.value.image.data
  for(let i=-12;i<=12;i++){
    const x=i<0?65+i:67+i
    assert.equal(data[4*(264+x)+1],i?255:128)
  }
  assert.equal(data[4*(264+65)+1],128)
  assert.equal(data[4*(264+66)+1],255)
  assert.equal(map.bytes(),264*264*4)
  const before=swLocal.value
  let releases=0
  before.addEventListener('dispose',()=>releases++)
  const edge=Object.values(s.cells).find(c=>c.x===centre(0))
  edge.pool='puddle'
  edge.crack={x:.0625,z:edge.z,yaw:Math.PI}
  map.publish(s)
  const packed=swLocal.value
  assert.equal(releases,1)
  assert.equal(map.bytes(),2*264*264*4)
  assert.equal(packed.image.height,528)
  assert.deepEqual(packed.image.data.subarray(0,data.length),data)
  const ray=x=>packed.image.data.slice(data.length+4*(264+x),data.length+4*(264+x+1))
  for(const x of [65,67])assert.deepEqual([...ray(x)],[64,128,128,255])
  delete edge.crack
  map.publish(s)
  assert.equal(swLocal.value,packed)
  assert.equal(packed.image.data.subarray(data.length).some(Boolean),false)
  assert.deepEqual(packed.image.data.subarray(0,data.length),data)
  map.stop();map.stop()
  assert.equal(map.bytes(),0)
})

test('a plant commits before notification, retries and mute leave the same fracture',t=>{
  const {qa,service}=scene(t)
  const row={actor:'player',point:hit,yaw:1.4,step:1,foot:'left',speed:2}
  const seen=[]
  service.subscribe('first',e=>{
    if(e.type==='crack')assert.ok(service.sample(hit).crack)
    seen.push(e.type)
  })
  for(const I of [.24999,.25]){
    qa.reset('E','Clear')
    qa.force({pool:'melt',depth:1,I})
    qa.mute()
    seen.length=0
    qa.strike([{...row,miss:true}])
    assert.deepEqual(seen,[])
    qa.strike([{...row,foot:'right'},row])
    assert.equal(qa.motion().events[0].foot,'left')
    assert.equal(seen.filter(e=>e==='crack').length,+(I>=.25))
    const first=service.sample(hit).crack
    assert.equal(!!first,I===.25)
    assert.ok(qa.saveReload())
    qa.strike([row,row,{...row,step:2}])
    assert.deepEqual(service.sample(hit).crack,first)
    assert.equal(seen.filter(e=>e==='crack').length,+(I>=.25))
  }
})

test('adjacent cells can break independently but glaze, black ice and treated pools cannot',t=>{
  const {qa,service}=scene(t)
  qa.reset('E','Clear')
  const other={...hit,x:hit.x-.25}
  qa.force({I:.25})
  const row={actor:'player',foot:'right',point:hit,step:0,speed:2,yaw:0}
  qa.strike([row])
  assert.equal(service.sample(hit).crack,null)
  qa.force({pool:'pool',T:.50001})
  qa.strike([{...row,step:1}])
  assert.equal(service.sample(hit).crack,null)
  qa.force({T:.5})
  qa.force({...other,I:.25,pool:'pool'})
  qa.strike([{...row,step:2},{...row,point:other,step:3}])
  assert.equal(qa.motion().events.filter(e=>e.type==='crack').length,2)
  const loc=service.sample(hit).crack
  assert.equal(loc.x,hit.x)
  assert.equal(service.sample(other).crack.x,other.x)
  qa.force({drain:true,I:0})
  assert.equal(service.sample(hit).crack,null)
  assert.equal(service.sample(other).crack.x,other.x)
})

test('resident and player foot strikes use one deposit read and retain local treatment',t=>{
  const {qa,service,layer}=scene(t)
  qa.reset('E','Clear')
  qa.force({T:.25})
  const strikes=[],points=[]
  for(const [owner,domain] of [['weather-reactions','resident'],['ice-and-snow-footing','player']]){
    service.claimResponse(owner,domain,({H,snowDepthM,treatment})=>strikes.push([domain,H,snowDepthM,treatment]))
  }
  const rows=['1','player'].map(actor=>({actor,foot:'left',point:hit,step:1,speed:1,yaw:0}))
  const weather=layer.service
  const read=({x,y,z,part})=>{
    points.push({x,y,z,part})
    return {ice:.4,snowDepthM:.03}
  }
  weather.coating=read
  weather.sample=()=>assert.fail('unexpected full environment read')
  qa.strike(rows)
  assert.deepEqual(points,rows.map(()=>({...hit,part:'walk'})))
  const expected=[['resident',.4,.03,.25],['player',.4,.03,.25]]
  assert.deepEqual(strikes,expected)
  delete weather.coating
  weather.sample=read
  qa.strike(rows.map(row=>({...row,step:2})))
  assert.deepEqual(strikes,[...expected,...expected])
})

test('specialist readers share one committed strike, can decline and leave without a stale pose',t=>{
  const {qa,service}=scene(t)
  qa.reset('E','Clear')
  qa.force({pool:'shared',I:.25})
  const log=[]
  const events=service.subscribe('weather-reactions',e=>log.push(e.type))
  assert.throws(()=>service.subscribe('weather-reactions',()=>{}))
  const release=service.claimResponse('ice-and-snow-footing','player',e=>{
    assert.ok(Object.isFrozen(e))
    assert.equal(e.H,1)
    assert.equal(e.treatment,0)
    assert.equal(e.snowDepthM,0)
    assert.ok(e.contact)
    log.push('read')
    return {accepted:true}
  })
  const row={actor:'player',foot:'right',point:hit,step:0,speed:2,yaw:0}
  qa.strike([row,row])
  assert.deepEqual(log,['read','strike','crack'])
  release();release();events();events()
  assert.deepEqual(qa.bindings(),{owners:[],sources:[],listeners:[]})
  qa.strike([{...row,step:1}])
  assert.equal(qa.motion().events.filter(e=>e.type==='crack').length,1)
  assert.equal(log.length,3)
})

test('glaze observer samples a wire without footing and cannot feed a missing icicle receipt',t=>{
  const {qa,service}=scene(t)
  qa.reset('E','Clear')
  const wire={...hit,y:10,level:'wire',owner:'power',part:'wire',normal:[0,1,0],family:'metal'}
  const values=[]
  const remove=service.subscribe('ice-storm-glaze',()=>values.push(service.sample(wire)))
  const melt={point:hit,instant:epoch,phase:'solid',material:'pavers',level:'ground',part:'wrong',id:'tip',litres:.01}
  assert.equal(service.acceptMelt(melt),'missingSupport')
  assert.equal(service.acceptMelt({...melt,part:'walk'}),'accepted')
  assert.equal(service.acceptMelt({...melt,part:'walk'}),'duplicate')
  assert.equal(values.length,1)
  assert.equal(values[0].I,0)
  assert.equal(values[0].G,0)
  assert.equal(values[0].contactC,-4)
  remove();remove()
  qa.force({T:.2})
  assert.equal(values.length,1)
})
