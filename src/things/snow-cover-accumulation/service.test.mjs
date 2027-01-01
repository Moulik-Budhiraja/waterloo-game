import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,Matrix4,Mesh,MeshStandardMaterial,Scene} from 'three'
import thing,{coverQA} from './thing.ts'
import {hour} from './index.ts'
import {Air} from '../../horizon.ts'
import {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {createClock} from '../game-clock/index.ts'
import {createWeather} from '../weather-system/index.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {outlook,waterlooSun} from '../../weather.ts'
import {install} from '../surface-weather-layer/service.ts'
import {display} from '../surface-weather-layer/render.ts'
import {fleets,travel} from '../surface-weather-layer/vehicles.ts'
import {curve,derive} from '../temperature-and-comfort/index.ts'

const start=Date.parse('2026-01-15T13:00:00-05:00')
// The real clock, environment, weather and surface layer over flat grass,
// with a roof over everything east of 10 m.
function scene(t,when=start){
  const ctrl=new AbortController(),cleanups=[],clock=createClock(when),city={}
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Clear'),
    undefined,{site:({x})=>({exposure:x>10?'covered':'open'})})
  const weather=createWeather(clock,env,17),stage=new SurfaceStage()
  const ground={revision:1,groundChanged:()=>()=>{},supportsAt:()=>[1],groundReady:async()=>{},
    groundAt:(x,z,level='ground')=>({x,y:0,z,level,normal:[0,1,0],code:1,part:'lawn'})}
  let looks=0
  const layer=install(env,ground,()=>{looks++;return []},ctrl.signal,()=>clock.now().instant,async()=>{})
  const services={'game-clock':clock,'environment-state':env,'weather-system':weather,'surface-weather-layer':layer.service,
    'temperature-and-comfort':{curve,derive,at:()=>({celsius:-4})},'ground-surfaces':ground,
    'snowfall-rendering':{current:()=>null,at:()=>({reach:1})}}
  const {service,update}=thing.setup({city,signal:ctrl.signal,gfx:{air:new Air(),surfaceStage:stage},ground:{},
    get:id=>services[id],onCleanup:f=>cleanups.push(f)})
  t.after(()=>{
    for(const f of cleanups.reverse())f()
    ctrl.abort();layer.stop();weather.stop();env.stop();clock.stop()
  })
  const tick=seconds=>{clock.step(seconds);env.refresh();update()}
  const depthAt=()=>layer.service.sample({x:0,y:0,z:0}).snowDepthM
  return {tick,depthAt,stage,service,layer,env,clock,cleanups,city,looks:()=>looks}
}
test('winter ground starts with the season behind it, summer ground certifies itself bare',t=>{
  const winter=scene(t),p={x:0,y:0,z:0}
  assert.ok(winter.stage.snow.carrying)
  assert.ok(winter.depthAt()>.01&&winter.depthAt()<.3,String(winter.depthAt()))
  assert.equal(winter.layer.service.sample({...p,normal:[1,0,0],part:'wall',surface:'wall/1'}).snowDepthM,0)
  assert.equal(winter.layer.contacts.size,0)
  // A known bare lawn in dry air skips the whole contact estimate.
  const summer=scene(t,Date.parse('2026-07-15T13:00:00-04:00'))
  assert.ok(!summer.stage.snow.carrying)
  assert.equal(summer.depthAt(),0)
  const lawn={...p,level:'ground',normal:[0,1,0],part:'lawn',code:1}
  for(let i=0;i<2;i++)assert.deepEqual(summer.layer.service.coating(lawn),{wetness:0,snowDepthM:0,ice:0,frost:0})
})
test('a field of weeds keeps its snow reading until the snow, the weather or the plant changes',t=>{
  const s=scene(t),{coating}=s.layer.service
  const lawn={x:0,y:0,z:0,level:'ground',normal:[0,1,0],part:'lawn',code:1}
  const first=coating(lawn),n=s.looks()
  assert.ok(first.snowDepthM>.01)
  assert.equal(first.snowDepthM,s.depthAt())
  const again=s.looks()
  for(let i=0;i<50;i++)assert.deepEqual(coating(lawn),first)
  assert.equal(s.looks(),again,'Nothing was traced again')
  assert.ok(again>n)
  // A plant that moves or leans needs its own reading.
  lawn.normal=[0,.6,.8]
  assert.ok(coating(lawn).snowDepthM<first.snowDepthM)
  lawn.normal=[0,1,0]
  coating(lawn)
  s.env.replacePins('test',{precipitation:'snow',rateMmH:36,celsius:-9})
  assert.ok(Math.abs(coating(lawn).snowDepthM-s.depthAt())<1e-9)
  s.tick(10)
  assert.ok(coating(lawn).snowDepthM>first.snowDepthM+5e-4)
  assert.ok(Math.abs(coating(lawn).snowDepthM-s.depthAt())<1e-9)
  s.env.replacePins('test',{precipitation:'rain',rateMmH:8,celsius:3})
  s.tick(60)
  assert.ok(coating(lawn).wetness>0)
})
test('ordinary frames publish at most once in five seconds, a skip lands at once',t=>{
  const s=scene(t),seen=[]
  s.service.subscribe('watch',n=>seen.push(n))
  for(let i=0;i<600;i++)s.tick(1/60)
  assert.equal(seen.length,2)
  assert.throws(()=>s.service.subscribe('watch',()=>{}))
  const {status}=s.clock.skip({owner:'bed',id:'1',reason:'rest',durationMs:20*hour})
  assert.equal(status,'complete')
  assert.equal(seen.length,3)
  assert.equal(seen[2].instant,s.clock.now().instant)
  assert.deepEqual(seen[2].dates.map(d=>d.date),['2026-01-15'])
  s.clock.skip({owner:'bed',id:'2',reason:'rest',durationMs:1000})
  assert.equal(seen.length,3)
})
test('a preview leaves no trace, a new choice only counts from its own instant',t=>{
  const s=scene(t),before=s.depthAt()
  s.clock.preview({owner:'bed',id:'1',reason:'rest',durationMs:9*hour})
  assert.equal(s.depthAt(),before)
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:-9})
  s.tick(3);s.tick(3)
  const cold=s.depthAt()
  // The last seconds before a choice are still open. They had a dry sky.
  s.tick(4)
  s.env.replacePins('test',{precipitation:'snow',rateMmH:36,celsius:-9})
  s.tick(10)
  // 36 mm/h for ten seconds is 0.1 mm, or a millimetre of fresh snow.
  assert.ok(Math.abs(s.depthAt()-cold-.001)<2e-5,String(s.depthAt()-cold))
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:-9})
  const held=s.depthAt()
  s.tick(20)
  assert.ok(Math.abs(s.depthAt()-held)<1e-4)
})
test('a car keeps its snow under a roof, a thaw clears it in shade last',t=>{
  const s=scene(t),{snow}=s.stage
  const open=snow.ride(undefined,1),under=snow.ride(open,0)
  assert.equal(snow.ride(undefined,0).snowDepthM,0)
  assert.equal(under.snowDepthM,open.snowDepthM)
  s.env.replacePins('test',{precipitation:'snow',rateMmH:10,celsius:-9})
  s.clock.skip({owner:'bed',id:'1',reason:'rest',durationMs:2*hour});s.env.refresh()
  const later=snow.ride(under,0)
  assert.ok(later.snowDepthM<=under.snowDepthM&&later.snowDepthM>.9*under.snowDepthM)
  assert.ok(snow.ride(undefined,1).snowDepthM>later.snowDepthM+.15)
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:20})
  s.clock.skip({owner:'bed',id:'2',reason:'rest',durationMs:48*hour})
  assert.equal(snow.ride(later,0).snowDepthM,0)
  assert.ok(!snow.carrying)
})
test('cars and travellers are drawn with the snow they carry under a roof, until it thaws',t=>{
  const s=scene(t),body=new Group(),scenery=new Scene(),car=new Matrix4(),ground={}
  const mesh=new Mesh(new BoxGeometry(),new MeshStandardMaterial())
  body.add(mesh);scenery.add(body);travel(body,0,1,0)
  const bins=Array.from({length:5},()=>({geometry:new BoxGeometry(),instanceMatrix:{count:1},count:0}))
  bins[0].count=1
  fleets.set(ground,{bins,panes:[],parked:[0,0,0,0,0],receivers:bins.map((_,i)=>i?[]:[car])})
  const render=display({city:{},scene:scenery,player:{x:0,y:0,z:0},ground,
    gfx:{surfaceStage:s.stage,textures:{},air:new Air()}},s.env,s.layer)
  t.after(()=>{s.stage.release();mesh.material.dispose();for(const m of [mesh,...bins])m.geometry.dispose()})
  const u=render.uniforms,ride=bins[0].geometry.attributes.swRide
  const go=x=>{
    body.position.x=x;car.makeTranslation(x,0,0)
    s.tick(1/60);render.sync()
    return [ride.getZ(0),u.swMoving.value&&u.swMotion.value[6]]
  }
  render.bind(true)
  // A clear sky and a bare old estimate. Only the lying snow asks for these.
  assert.equal(s.layer.solid().sample(1,1).snowDepthM,0)
  assert.ok(render.needsShelter())
  assert.deepEqual(go(4),[-1,0])
  assert.equal(u.swNeeded.value,1)
  const lying=Math.fround(s.depthAt())
  assert.ok(lying>.01)
  assert.deepEqual(go(12),[lying,lying])
  assert.deepEqual(go(4),[-1,0],'Back in the open they match what lies there')
  assert.deepEqual(go(12),[lying,lying])
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:20})
  s.clock.skip({owner:'bed',id:'1',reason:'rest',durationMs:48*hour})
  assert.deepEqual(go(12),[-1,0])
  assert.equal(u.swNeeded.value,0)
  assert.ok(!render.needsShelter())
})
test('plants keep their reading beside old snow in the layer, which returns without its owner',t=>{
  const before=globalThis.location
  globalThis.location={hostname:'localhost',search:'?qa'}
  t.after(()=>{globalThis.location=before})
  const s=scene(t),{coating,impact,traction}=s.layer.service
  const lawn={x:0,y:0,z:0,level:'ground',normal:[0,1,0],part:'lawn',code:1}
  s.env.replacePins('test',{precipitation:'snow',rateMmH:4,celsius:-5})
  s.tick(600)
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:-5})
  for(let i=0;i<5;i++)s.tick(600)
  assert.ok(s.layer.solid().sample(1,1).snowDepthM>.01)
  const first=coating(lawn)
  assert.equal(first.snowDepthM,s.depthAt())
  coating(lawn)
  const looks=s.looks()
  for(let i=0;i<50;i++)assert.deepEqual(coating(lawn),first)
  assert.equal(s.looks(),looks)
  // The account melts away in full sun first. The layer's own snow stays out.
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:20})
  s.tick(5)
  s.clock.skip({owner:'bed',id:'1',reason:'rest',durationMs:48*hour});s.env.refresh()
  s.env.replacePins('test',{precipitation:'none',rateMmH:0,celsius:-5})
  assert.equal(coating(lawn).snowDepthM,0)
  assert.equal(impact(lawn).snowDepthM,0)
  for(const leave of [()=>coverQA(s.city).bind(false),()=>{for(const f of s.cleanups.splice(0).reverse())f()}]){
    leave()
    s.env.replacePins('test',{precipitation:'snow',rateMmH:4,celsius:-5})
    s.tick(600)
    const own=s.layer.solid().sample(1,1).snowDepthM
    assert.ok(own>.01)
    for(const read of [coating,impact,traction])assert.equal(read(lawn).snowDepthM,own)
  }
})
test('stopping returns the surface to the original layer',t=>{
  const s=scene(t)
  assert.ok(s.depthAt()>0)
  for(const f of s.cleanups.splice(0).reverse())f()
  assert.equal(s.stage.snow,undefined)
  assert.equal(s.depthAt(),0)
  s.clock.step(7200)
})
