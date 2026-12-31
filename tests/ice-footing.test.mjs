import test from 'node:test'
import assert from 'node:assert/strict'
import {outlook,waterlooSun} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {ground} from '../src/things/environment-state/local.ts'
import {install} from '../src/things/surface-weather-layer/service.ts'
import {SurfaceStage} from '../src/things/surface-weather-layer/shader.ts'
import {film} from '../src/things/temperature-and-comfort/film.ts'
import ice from '../src/things/ice-and-black-ice/thing.ts'

function street(t){
  const instant=1768500000000,clock=createClock(instant)
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Clear'))
  const player={x:165.0124,y:5,z:-371.311},surface=ground(player.x,player.z)
  env.supply(surface,{exposure:'open'})
  env.replacePins('air',{celsius:-4,precipitation:'none',rateMmH:0})
  const ctrl=new AbortController(),weather=new AbortController(),cleanup=[]
  const index={groundAt(x,z,level='ground'){return {x,y:5,z,normal:[0,1,0],level,code:4,part:'walk'}},
    groundChanged:()=>()=>{},groundReady:async()=>{},supportsAt:()=>[]}
  const layer=install(env,index,()=>[],weather.signal,()=>clock.now().instant,async()=>{})
  const samples=t.mock.method(layer.service,'coating')
  const full=t.mock.method(layer.service,'sample')
  const deps={'game-clock':clock,'environment-state':env,'ground-surfaces':index,
    'surface-weather-layer':layer.service,'temperature-and-comfort':{film}}
  const prior=globalThis.location
  globalThis.location={hostname:'example.org'}
  t.after(()=>{
    ctrl.abort()
    for(const fn of cleanup.reverse())fn()
    weather.abort();layer.stop();env.stop();clock.stop()
    if(prior===undefined)delete globalThis.location
    else globalThis.location=prior
  })
  const {qa,service}=ice.setup({city:{},player,signal:ctrl.signal,gfx:{surfaceStage:new SurfaceStage()},
    get:id=>deps[id],onCleanup:f=>cleanup.push(f),checkpoint(){}})
  // Placing the actor clears its motion cache, as after a transfer.
  const probe=()=>{
    const before=samples.mock.callCount(),lit=full.mock.callCount()
    qa.placeActor('player')
    assert.equal(full.mock.callCount(),lit,'a foot does not need the full lighting query')
    return samples.mock.callCount()-before
  }
  return {qa,service,probe,player,env,clock,instant,layer,surface,samples}
}

test('a known bare path skips repeat weather queries but still samples every plant',t=>{
  const {qa,env,layer,surface,probe,player,samples}=street(t)
  assert.equal(probe(),1)
  assert.equal(probe(),0)
  const count=samples.mock.callCount()
  qa.strike([{actor:'player',step:1,foot:'left',point:player,yaw:1,speed:1}])
  assert.equal(samples.mock.callCount(),count+1)
  env.replacePins('patch',{local:[{surface,values:{ice:1}}]})
  assert.equal(probe(),1)
  assert.equal(samples.mock.calls.at(-1).result.ice,1)
  env.clearPins('patch')
  assert.equal(probe(),0)
  layer.service.correct([{surface,values:{ice:.8}}])
  assert.equal(probe(),1)
  assert.equal(samples.mock.calls.at(-1).result.ice,.8)
  layer.service.correct([{surface,values:null}])
  const remove=layer.service.contribute('snow','snowDepthM',()=>.01)
  assert.equal(probe(),1)
  assert.equal(samples.mock.calls.at(-1).result.snowDepthM,.01)
  remove()
  assert.equal(probe(),0)
})

test('frozen deposits, local meltwater and explicit zero overrides take the full footing path',t=>{
  const {env,probe,layer,instant,player,service}=street(t)
  probe()
  assert.equal(probe(),0)
  env.replacePins('storm',{precipitation:'freezingRain',rateMmH:3})
  layer.reset()
  assert.equal(probe(),1)
  env.clearPins('storm')
  layer.reset()
  assert.equal(probe(),0)
  assert.equal(service.acceptMelt({id:'a',instant,point:player,phase:'solid',part:'walk',
    material:'pavers',level:'ground',litres:.015625}),'accepted')
  assert.equal(probe(),1)
  assert.equal(service.sample(player).H,1)
  player.x+=.3
  assert.equal(probe(),0)
  env.replacePins('safe',{ice:0})
  assert.equal(probe(),1)
})

test('moving tyre films match the full contact through warm rain, shelter, freezing and thaw',t=>{
  const {qa,env,layer,surface,player}=street(t)
  qa.reset('E','Clear')
  qa.force({air:{celsius:10,precipitation:'rain',rateMmH:6}})
  qa.advanceFilm(60)
  const read=({wetness,ice,snowDepthM,celsius})=>({wetness,ice,snowDepthM,celsius})
  const check=(code=4,normal=[0,1,0])=>{
    const p={...player,part:'walk',code,normal,level:'ground'}
    const contact=read(layer.service.traction(p))
    assert.deepEqual(contact,read(layer.service.sample(p)))
    return contact
  }
  assert.ok(check().wetness>0)
  assert.equal(check(1).wetness,0)
  for(const exposure of ['inside','covered','open']){
    env.supply(surface,{exposure})
    const {wetness}=check(4,[0,.6,.8])
    if(exposure==='open')assert.ok(wetness>0)
    else assert.equal(wetness,0)
  }
  qa.force({air:{celsius:.5}})
  qa.advanceFilm(300)
  qa.shadeRay('clear')
  const sunny=check()
  qa.shadeRay('opaque')
  assert.ok(check().ice>sunny.ice)
  qa.force({air:{celsius:8}})
  qa.advanceFilm(600)
  assert.equal(check().ice,0)
  qa.force({I:.2,L:0,T:.3})
  assert.ok(check().ice>0)
  env.replacePins('slush',{local:[{surface,values:{ice:0,wetness:.75}}]})
  assert.deepEqual(check(),{wetness:.75,ice:0,snowDepthM:0,celsius:-4})
})

test('a frozen patch overrides the background film only in its own quarter-metre cell through reloads and resets',t=>{
  const {qa,player,layer}=street(t)
  qa.reset('E','Clear')
  const query=(x=player.x,z=player.z)=>{
    const p={x,y:player.y,z,level:'ground',part:'walk',normal:[0,1,0],code:4}
    const {wetness,ice,snowDepthM,celsius}=layer.service.sample(p)
    const local=layer.service.traction(p)
    assert.deepEqual(local,{wetness,ice,snowDepthM,celsius})
    return local.ice
  }
  qa.force({air:{celsius:8,precipitation:'rain',rateMmH:6}})
  qa.advanceFilm(60)
  assert.equal(query(),0)
  qa.force({I:.2,L:0,T:.25})
  assert.ok(query()>0)
  const x=Math.floor(player.x*4)/4,z=Math.floor(player.z*4)/4
  assert.ok(query(x+.2499,z+.2499)>0)
  assert.equal(query(x+.25,z),0)
  assert.equal(query(x,z-.00001),0)
  assert.equal(query(player.x+8,player.z),0)
  assert.equal(query(player.x,player.z-8),0)
  qa.detail('disabled')
  assert.equal(query(),0)
  qa.detail('auto')
  assert.ok(query()>0)
  assert.equal(qa.saveReload(),true)
  assert.ok(query()>0)
  qa.reset('E','Clear')
  assert.equal(query(),0)
})
