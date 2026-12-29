import test from 'node:test'
import assert from 'node:assert/strict'
import {face,lifetime,readMoon} from '../src/things/moon-and-moonlight/index.ts'
import {dot} from '../src/things/sky-and-atmosphere/optics.ts'
import {position} from '../src/things/sun-moon-ephemeris/orbits.ts'
import {observer} from '../src/things/sun-moon-ephemeris/index.ts'

const point={x:588.2,y:-2.1355,z:172.3}
const ephemeris={at(p,t){const {latitude,longitude}=observer(p);return position(t,latitude,longitude)}}
const up=[0,1,0],east=[1,0,0],down=[0,-1,0]
const near=(a,b,tolerance=1e-5)=>assert.ok(Math.abs(a-b)<tolerance,[a,b].join(' vs '))
test('Waterloo Park angular diameters follow distance and the projected clock',()=>{
  for(const [date,size,lit] of [['17T19:30',4.595,.5612755],['24T00:00',4.981,.99910547]]){
    const instant=Date.parse('2026-12-'+date+'Z')
    const input={...ephemeris.at(point,instant),point,moonPhase:0,cloud:.5,environmentRevision:3,skyGeneration:1}
    const s=readMoon(ephemeris,input,true)
    near(540*Math.tan(s.moonDiameterDeg*Math.PI/360)/Math.tan(28*Math.PI/180),size,.002)
    near(s.illuminated,lit)
    assert.equal(s.moonPhase,0)
    assert.equal(s.transmission,.75)
    assert.ok(Object.isFrozen(s.point)&&Object.isFrozen(s.north))
    for(const patch of [{cloud:2},{instant:0},{instant:instant+.5},{moonPhase:1},{point:{...point,z:Infinity}}])
      assert.throws(()=>readMoon(ephemeris,{...input,...patch}),RangeError)
  }
})
test('opposing quarters, pole guard, zenith, nadir and distance limits',()=>{
  for(const [sun,f] of [[up,0],[east,.5],[down,1],[[-1,0,0],.5]])near(face(up,sun,60,43).illuminated,f)
  for(const m of [up,down,[0,0,-1],east]){
    const s=face(m,east,60,0)
    near(dot(s.north,m),0);near(dot(s.right,m),0);near(dot(s.right,s.north),0)
    near(Math.hypot(...s.right),1);near(s.tint[1],.4825)
  }
  near(face(up,east,54.9179,43).moonDiameterDeg,.5684,.0001)
  near(face(up,east,65.6153,43).moonDiameterDeg,.4757,.0001)
  for(const args of [[up,east,Infinity,43],[[0,0,0],east,60,43],[up,east,60,43,-1]])
    assert.throws(()=>face(...args),RangeError)
})
test('failure unwinds, duplicates reject, loss invalidates before cleanup and late completion',()=>{
  const life=lifetime()
  let stale,removed=0
  const add=valid=>{stale=valid;return ()=>{assert.equal(valid(),false);removed++}}
  assert.throws(()=>life.start(add,()=>{throw Error('failed link')}))
  life.start(add,()=>{})
  assert.throws(()=>life.start(add,()=>{}))
  const old=stale
  life.stop();life.stop()
  life.start(add,()=>{})
  assert.equal(old(),false)
  assert.equal(stale(),true)
  life.stop()
  assert.equal(removed,3)
})

import {beam,publication,reader,viewLight} from '../src/things/moon-and-moonlight/index.ts'
import {fixture,input} from '../src/things/time-of-day-lighting/fixture.ts'
import {resolveLighting} from '../src/things/time-of-day-lighting/index.ts'

import {DirectionalLight,HemisphereLight,Mesh,PerspectiveCamera,PlaneGeometry,Scene,ShaderMaterial} from 'three'
import {Air} from '../src/horizon.ts'
import {Waterloo} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createEphemeris} from '../src/things/sun-moon-ephemeris/index.ts'
import {createView,orbitalReader,owner,views} from '../src/things/sun-moon-ephemeris/live.ts'
import {graphics} from '../src/things/material-library/bridge.ts'
import ephemerisThing from '../src/things/sun-moon-ephemeris/thing.ts'
import skyThing,{prepareSky} from '../src/things/sky-and-atmosphere/thing.ts'
import lightingThing,{lightingScenes} from '../src/things/time-of-day-lighting/thing.ts'
import moonThing from '../src/things/moon-and-moonlight/thing.ts'
import {atmosphere} from '../src/things/sky-and-atmosphere/service.ts'
import {bindLights} from '../src/things/time-of-day-lighting/binding.ts'

test('frozen redraws and flight use the applied lunar beam when roof geometry changes',t=>{
  let instant=Date.UTC(2026,11,24),roof=1,writes=0,notifications=0
  const clock=createClock(instant),weather=new Waterloo(true),signal=new AbortController().signal
  weather.choice={sky:'Clear'}
  weather.projection=()=>instant
  const env=createEnvironment(clock,()=>weather.value,weather,{version:()=>roof})
  const orbit=createEphemeris(clock,signal,'live',undefined,true)
  env.register(owner,owner,orbitalReader(orbit.service))
  const player={...point},camera={x:510,y:400,z:425}
  const world=atmosphere({environment:env,ephemeris:orbit.service,instant:weather.projection,observer:()=>player,
    status:()=>({generation:1,event:'skyReady',mode:'analytic',reason:null})})
  const lights={sun:new DirectionalLight(),dome:new HemisphereLight(),air:new Air()}
  const {service,stop}=bindLights(lights,{environment:env,player,instant:weather.projection,inside:()=>0,sky:world.service})
  const view=createView(weather,player,(c,p)=>{if(lights.lighting){writes++;assert(lights.lighting(c,0,p))}})
  const session=view.bind(clock,env,orbit,signal)
  t.after(()=>{stop();session.stop();world.stop();orbit.stop();env.stop();clock.stop()})
  service.bindMoon('moon-and-moonlight',reader(orbit.service))
  service.subscribe('test',()=>notifications++)
  const frame=p=>world.service.frame({position:p},p)
  function draw(p){
    const f=frame(p)
    view.sync(f.instant,f.revision)
    const light=viewLight(service,lights.lighting.flight(),f,p,instant)
    assert.deepEqual(light.point,p)
    assert.equal(light.environmentRevision,env.current().revision)
    assert.equal(light.instant,instant)
    return light
  }
  view.draw()
  const original=draw(player)
  assert.ok(original.moonStrength>0)
  assert.equal(draw(player),original)
  assert.deepEqual([writes,notifications],[1,1])

  // The weather poll still runs while paused. A new roof revision at the
  // same minute does not trigger the panel's onChange callback.
  roof++;weather.project(instant)
  assert.equal(service.current(),original)
  assert.throws(()=>viewLight(service,undefined,frame(player),player,instant),/Stale lunar frame/)
  const ground=draw(player)
  assert.notEqual(ground,original)
  assert.equal(draw(player),ground)
  assert.deepEqual([writes,notifications],[2,2])

  view.draw(camera)
  roof++;weather.project(instant)
  const flight=draw(camera)
  assert.equal(flight,lights.lighting.flight())
  assert.equal(draw(camera),flight)
  assert.equal(service.current(),ground)
  assert.deepEqual([writes,notifications],[4,2])
  const f=frame(camera)
  assert.throws(()=>viewLight(service,undefined,f,camera,instant),/Stale lunar frame/)
  assert.throws(()=>viewLight(service,flight,f,camera,instant+1),/Stale lunar frame/)
  assert.throws(()=>viewLight(service,flight,{...f,generation:2},camera,instant),/Stale lunar lighting/)
  view.draw()
  assert.equal(lights.lighting.flight(),undefined)
  assert.equal(draw(player),service.current())
  assert.deepEqual([writes,notifications],[5,3])

  // A separate eye can read this instant without moving the player's beam.
  const held=service.current()
  assert.deepEqual(draw(camera),service.at(camera))
  assert.equal(service.current(),held)
  assert.deepEqual([writes,notifications],[5,3])
  instant++
  weather.project(instant)
  assert.equal(draw(player).instant,instant)
  assert.equal(draw(player),service.current())
  assert.deepEqual([writes,notifications],[6,4])
})

test('sky retries refresh a paused or flying Moon once without a clock or weather change',async t=>{
  const instant=Date.UTC(2026,11,24),clock=createClock(instant),weather=new Waterloo(true)
  weather.choice={sky:'Clear'}
  weather.projection=()=>instant
  const env=createEnvironment(clock,()=>weather.value,weather)
  const camera=new PerspectiveCamera(),player={...point},city={}
  camera.position.set(510,400,425)
  const gfx={air:new Air(),inside:{value:0},sky:new Mesh(new PlaneGeometry(),new ShaderMaterial()),textures:{sky:null}}
  const lights={sun:new DirectionalLight(),dome:new HemisphereLight(),air:gfx.air}
  // The analytic renderer needs a successful program link, but no framebuffer.
  const renderer={domElement:new EventTarget(),extensions:{has:()=>false},compile(){},
    getContext:()=>({getProgramParameter:()=>true}),properties:{get:()=>({currentProgram:{program:{}}})}}
  let writes=0,coating={}
  const view=createView(weather,player,(c,p)=>{if(lights.lighting){writes++;assert(lights.lighting(c,0,p))}})
  lightingScenes.set(city,lights);graphics.set(gfx,{renderer});views.set(city,view)
  const services={'game-clock':clock,'environment-state':env,
    'material-library':{surfaceAt:()=>({coating}),setEnvironment:value=>{coating=value}}}
  const ctrl=new AbortController(),cleanup=[],prior=globalThis.location
  const ctx={city,camera,gfx,player,scene:new Scene(),rooms:{},signal:ctrl.signal,
    onCleanup:fn=>cleanup.push(fn),get:id=>services[id]}
  const warn=t.mock.method(console,'warn')
  globalThis.location={hostname:'example.org'}
  t.after(()=>{
    ctrl.abort()
    for(const fn of cleanup.reverse())fn()
    env.stop();clock.stop()
    if(prior===undefined)delete globalThis.location
    else globalThis.location=prior
  })
  for(const module of [ephemerisThing,skyThing,lightingThing,moonThing]){
    services[module.id]=(await module.setup({...ctx,id:module.id})).service
  }
  const sky=services['sky-and-atmosphere'],lighting=services['time-of-day-lighting']
  for(const flight of [false,true]){
    const draw=()=>view.draw(flight?camera.position:undefined)
    const beam=()=>flight?lights.lighting.flight():lighting.current()
    const render=()=>{prepareSky(gfx,camera,flight);return gfx.air.lunar.lunarRadius.value}
    draw()
    const radius=render(),before=beam(),main=lighting.current(),start=writes
    assert.ok(radius>0)
    sky.retry()
    assert.equal(render(),radius)
    const refreshed=beam()
    assert.equal(refreshed.skyGeneration,before.skyGeneration+1)
    assert.equal(refreshed.environmentRevision,before.environmentRevision)
    assert.equal(refreshed.instant,before.instant)
    assert.deepEqual(refreshed.point,before.point)
    await Promise.resolve()
    assert.equal(render(),radius)
    assert.equal(beam(),refreshed)
    assert.equal(writes,start+1)

    // An ordinary update can apply the new beam before the first redraw.
    sky.retry()
    draw()
    assert.equal(render(),radius)
    assert.equal(beam().skyGeneration,refreshed.skyGeneration+1)
    assert.equal(writes,start+2)
    if(flight)assert.equal(lighting.current(),main)
  }
  assert.equal(warn.mock.callCount(),0)
})

test('direct normal phase, distance, horizon and cloud factors before twilight',()=>{
  for(const [f,expected] of [[0,0],[.25,.00266],[.5,.0266],[1,.266]])near(beam(f,55,1,0),expected)
  near(beam(1,55,1,.5),.1995)
  near(beam(1,54.9179,.205,0),.133)
  near(beam(1,60,.41,0),.266*(55/60)**2)
  near(beam(1,55,-1,0),0)
  for(const args of [[2,55,1,0],[1,NaN,1,0],[1,55,-2,0],[1,55,1,-1]])
    assert.throws(()=>beam(...args),RangeError)
})
test('park publication follows effective vectors, independent of label and snow',()=>{
  const instant=Date.UTC(2026,11,24)
  const base={...input(0),...ephemeris.at(point,instant),instant,point,moonPhase:0}
  const run=patch=>resolveLighting({...base,...patch},1,reader(ephemeris))
  const s=run({}),m=publication(ephemeris,s,false)
  assert.equal(s.providers.lunar,'bound')
  assert.ok(Object.isFrozen(m.moonRGB)&&Object.isFrozen(m.incomingRay))
  near(s.moonStrength,.213970)
  m.moonRGB.forEach((v,i)=>near(v,[.085241,.129230,.213970][i]))
  assert.deepEqual(run({snowDepthM:.05,moonPhase:.5}).moonRGB,s.moonRGB)
  assert.equal(run({cloud:1}).incomingRay,null)
  const twilight=resolveLighting(input(-9),1,reader(ephemeris))
  near(twilight.moonStrength,Math.max(...reader(ephemeris)(twilight))*.5)
})
test('isolated host falls back on reader failure, recovers once and ignores stale releases',()=>{
  const host=fixture()
  try{
    const {service,apply,registrations}=host
    const bad=service.bindMoon('moon-and-moonlight',()=>{throw Error('injected')})
    apply()
    const failed=service.current()
    assert.equal(failed.providers.lunar,'invalid')
    assert.deepEqual(failed.moonRGB,resolveLighting(failed).moonRGB)
    assert.throws(()=>publication(ephemeris,failed,false),RangeError)
    bad();bad()
    const remove=service.bindMoon('moon-and-moonlight',reader(ephemeris))
    bad();apply()
    assert.equal(registrations().lunar,1)
    assert.equal(service.current().providers.lunar,'bound')
    assert.throws(()=>service.bindMoon('duplicate',reader(ephemeris)),RangeError)
    remove()
    assert.equal(registrations().lunar,0)
  }finally{host.dispose()}
})

import {expected} from '../tools/things/time-of-day-lighting/reference.mjs'
import {waterlooSun} from '../src/weather.ts'

test('station fallback and bound reference retain the same direction at the June night pin',()=>{
  const instant=Date.parse('2026-06-21T23:00:00-04:00')
  const {east,up,south,lunar}=waterlooSun(instant)
  const base={...input(0),instant,sun:[east,up,south],moonDirection:[lunar.x,lunar.y,lunar.z]}
  for(const bound of [false,true]){
    const s=resolveLighting(base,0,bound?reader(ephemeris):undefined)
    assert.equal(s.providers.lunar,bound?'bound':'temporary')
    const ref=expected(base,s)
    near(s.moonStrength,ref.moonStrength,1e-7)
    if(!bound)near(s.moonStrength,.13584)
    for(const key of ['moonRGB','incomingRay','activeDirection'])s[key].forEach((v,i)=>near(v,ref[key][i],1e-7))
  }
})
