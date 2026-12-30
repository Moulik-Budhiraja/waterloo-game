import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../game-clock/index.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {outlook,waterlooSun} from '../../weather.ts'
import {install} from './service.ts'
import {centre} from './film.ts'

const epoch=1791306000000
function scene(t,ready=async()=>{},crowns=()=>[]){
  const clock=createClock(epoch)
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Rain'))
  const ctl=new AbortController()
  const [x,z]=centre(-2,0)
  const surface='ground/'+Math.floor(x*2)+'/'+Math.floor(z*2)
  const p={x,y:0,z,surface}
  env.supply(surface,{exposure:'open'})
  const ground={groundAt(x,z){return {normal:[0,1,0],code:4,part:'path'}},
    groundChanged(){return ()=>{}},groundReady:async()=>{}}
  const layer=install(env,ground,crowns,ctl.signal,()=>clock.now().instant,ready)
  function stop(){ctl.abort();layer.stop()}
  t.after(()=>{stop();env.stop();clock.stop()})
  return {env,clock,layer,service:layer.service,p,surface,stop}
}

test('same committed surface at contacts, after a gap and in a second observer',t=>{
  const {p,env,clock,service}=scene(t)
  const events=[]
  const off=service.subscribe('first',e=>{events.push(e);later()})
  const later=service.subscribe('later',()=>assert.fail('removed listener'))
  assert.equal(service.sample(null),null)
  assert.equal(service.sample(p).wetness,1)
  env.replacePins('weather',{precipitation:'none'})
  assert.equal(service.sample(p).wetness,1)
  clock.step(15)
  env.refresh()
  assert.equal(events.length,2)
  const value=service.sample(p)
  assert.equal(value.wetness,.975)
  assert.equal(value.wetness,env.at(p).wetness)
  assert.deepEqual(service.sample(p),value)
  assert.ok(Object.isFrozen(value.normal))
  assert.equal(events.length,2)
  off();off()
  env.clearPins('weather')
  clock.step(1);env.refresh()
  assert.equal(service.sample(p).wetness,1)
  assert.equal(events.length,2)
})

test('shelter cannot be bypassed by pinning the precipitation type, but a field pin wins',t=>{
  const {env,service,p,surface}=scene(t)
  const roof={...p,enclosure:{exposure:'covered',clearSky:true}}
  env.replacePins('storm',{precipitation:'freezingRain',rateMmH:4})
  assert.equal(env.at(roof).precipitation,'freezingRain')
  assert.equal(service.sample(roof).wetness,0)
  assert.equal(service.sample(p).wetness,1)
  const off=service.contribute('water','wetness',()=>.3)
  assert.equal(service.sample(p).wetness,.3)
  assert.throws(()=>service.contribute('other','wetness',()=>.9))
  service.correct([{surface,values:{wetness:.4,snowDepthM:.03}}])
  assert.equal(service.sample(p).wetness,.4)
  assert.equal(service.sample(p).snowDepthM,.03)
  env.replacePins('manual',{local:[{surface,values:{wetness:0}}]})
  assert.equal(service.sample(p).wetness,0)
  env.clearPins('manual')
  const rows=env.save()
  for(const bad of [[{surface,values:{wetness:NaN}}],[{surface,values:{snowDepthM:21}}],
    [{surface,values:null},{surface,values:null}],[{surface:'unknown',values:{ice:.1}}]])
    assert.throws(()=>service.correct(bad))
  assert.deepEqual(env.save(),rows)
  service.correct([{surface,values:null}])
  off();off()
  assert.equal(service.sample(p).wetness,1)
  assert.equal(env.at({...p,enclosure:{exposure:'inside'}}).wetness,0)
})

test('abort pending work, keep the legacy slot live and reject stale reads',async t=>{
  let done
  const {service,env,stop,p}=scene(t,()=>new Promise(resolve=>{done=resolve}))
  const promise=service.ready()
  stop();stop()
  await assert.rejects(promise,{name:'AbortError'})
  done()
  assert.throws(()=>service.sample(p),{name:'AbortError'})
  assert.equal(env.at(p).wetness,1)
  const release=env.register('replacement','surface-weather-layer',()=>({wetness:.23}))
  assert.equal(env.at(p).wetness,.23)
  release()
})

test('a specialist gets the actual immutable face once per sample and cannot reenter',t=>{
  const {service,p}=scene(t)
  let calls=0,hit
  const remove=service.contribute('spray','wetness',point=>{
    calls++;hit=point
    assert.throws(()=>service.sample(p))
    return point.wetness*.5
  })
  const s=service.sample({...p,normal:[1,0,0]})
  assert.equal(calls,1)
  assert.equal(s.wetness,.125)
  assert.deepEqual(hit.normal,[1,0,0])
  assert.ok(Object.isFrozen(hit.world))
  remove();remove()
})

test('blocked, unknown and upper levels stay distinct at identical east and south',t=>{
  const {service,p}=scene(t)
  const ground=service.sample(p)
  const high=service.sample({...p,y:8,surface:undefined,level:'deck-3',part:'plank',normal:[0,1,0]})
  assert.notEqual(high.key,ground.key)
  assert.equal(high.family,'wood')
  assert.equal(high.exposure,'unknown')
  assert.equal(high.E,1)
  assert.equal(ground.class,4)
  assert.throws(()=>service.sample({...p,normal:[NaN,0,1]}))
  assert.throws(()=>service.sample({...p,rest:[Infinity,0,0]}))
  assert.equal(service.sample(p).wetness,1)
})

test('weather-system gain enters once, cancellation restores the committed front and a fall failure recovers',async t=>{
  const {probes}=await import('../weather-system/sandbox.ts')
  const qa=probes(),world=qa.sandbox(17,epoch)
  const {clock,env}=world
  qa.force({'*':{1:.2,2:.2,8:.6}})
  world.select()
  const rain=env.current()
  assert.equal(rain.origins.precipitation,'provider')
  assert.equal(rain.precipitation,'rain')
  const ctl=new AbortController()
  const index={groundAt(){return {normal:[0,1,0],code:4}},groundChanged:()=>()=>{}}
  const [x,z]=centre(-2,0),p={x,y:0,z,enclosure:{exposure:'open'}}
  const layer=install(env,index,()=>[],ctl.signal,()=>clock.now().instant,async()=>{})
  t.after(()=>{ctl.abort();layer.stop();qa.stop()})
  const sample=()=>layer.service.sample(p)
  const initial=sample().wetness
  assert.ok(initial>0&&initial<1)
  assert.equal(initial,rain.wetness)
  world.select('Clear')
  world.project(epoch+120000)
  assert.ok(Math.abs(sample().wetness-(initial-.2))<1e-6)
  world.project(epoch)
  assert.equal(sample().wetness,initial)
  world.select()
  qa.attachFault('presentation')
  assert.deepEqual(env.trace().failures,['weather-system'])
  assert.equal(sample().wetness,initial)
  qa.attachFault('none')
  assert.equal(env.current().origins.precipitation,'provider')
  assert.equal(sample().wetness,initial)
  assert.deepEqual(env.trace().failures,[])
})

test('rain checks shelter and snow without relighting each drop',t=>{
  const {env,clock,service,layer,p,surface,stop}=scene(t)
  const face={...p,surface:undefined,normal:[0,1,0],level:'ground',part:'path',code:4,triangle:'court/1'}
  let lamps=0,fields=0
  env.register('street','light',(_,p)=>{if(p)lamps++;return {light:.2}})
  const pick=({exposure,snowDepthM})=>({exposure,snowDepthM})
  const compare=(hit=face)=>{
    const a=pick(service.impact(hit))
    assert.deepEqual(a,pick(service.sample(hit)))
    return a
  }
  assert.deepEqual(pick(service.impact(face)),{exposure:'open',snowDepthM:0})
  assert.equal(lamps,0)
  // Even the first impact registers a correction target.
  service.correct([{surface,values:{snowDepthM:.04}}])
  assert.equal(compare().snowDepthM,.04)
  assert.equal(lamps,2)
  env.replacePins('local',{local:[{surface,values:{snowDepthM:0}}]})
  assert.equal(compare().snowDepthM,0)
  env.clearPins('local')
  service.correct([{surface,values:null}])
  const reads=[]
  const off=service.contribute('pool','wetness',h=>{
    reads.push(h)
    assert.throws(()=>env.at(p))
    return h.A*.3
  })
  const drift=service.contribute('snow','snowDepthM',h=>h.B*.03,{fullField:true})
  for(const exposure of ['open','covered','inside','unknown']){
    env.supply(surface,exposure==='unknown'?undefined:{exposure})
    assert.deepEqual(compare(),{exposure,snowDepthM:(exposure==='open'||exposure==='unknown')?.03:0})
    assert.deepEqual(reads.at(-2),reads.at(-1))
    assert.deepEqual(layer.contacts.get(surface),{wetness:reads.at(-1).A*.3})
  }
  assert.equal(reads.length,8)
  const plank={...face,level:'deck-3',part:'plank',y:8}
  env.supply('deck-3/plank',{exposure:'open'})
  assert.equal(compare(plank).snowDepthM,.03)
  off();drift()
  assert.equal(layer.contacts.size,0)
  env.supply(surface,{exposure:'open'})
  let clear=true
  service.contribute('field','ice',()=>{fields++;return clear?null:.3},{fullField:true,bare:()=>clear})
  service.impact(face)
  assert.equal(fields,0)
  clear=false
  compare()
  assert.equal(fields,2)
  env.capture({snowDepthM:.17})
  env.refresh()
  assert.equal(compare().snowDepthM,.17)
  env.release()
  clear=true
  for(const precipitation of ['snow','freezingRain','rain','none']){
    env.replacePins('season',{celsius:-2,precipitation})
    clock.step(.5);env.refresh()
    compare()
    compare({...face,normal:[1,.3,0]})
  }
  assert.throws(()=>service.impact({...face,normal:[0,0,0]}))
  stop()
  assert.throws(()=>service.impact(face),{name:'AbortError'})
})

test('a shared liquid film needs one field lookup per tyre or rain contact',t=>{
  const {p,service,env,surface}=scene(t)
  const hit={...p,surface:undefined,normal:[0,.6,.8],level:'ground',part:'path',code:4}
  let checks=0,reads=0,local=false
  const options={fullField:true,bareInRain:true,rainFilm(x,z,part,code){
    assert.deepEqual([x,z,part,code],[p.x,p.z,'path',4])
    checks++
    return local?undefined:.72
  }}
  service.contribute('rain','ice',()=>{reads++;return local?.3:0},options)
  service.contribute('rain','wetness',h=>{reads++;return Math.max(h.wetness,.72*h.A)},options)
  for(const exposure of ['open','covered','inside']){
    env.supply(surface,{exposure})
    const before=checks,prior=reads
    const a=service.traction(hit),b=service.impact(hit)
    assert.equal(checks,before+2)
    assert.equal(reads,prior)
    const full=service.sample(hit)
    assert.equal(a.wetness,full.wetness)
    assert.equal(a.ice,full.ice)
    assert.deepEqual(b,{exposure,snowDepthM:full.snowDepthM})
  }
  local=true
  const before=reads
  assert.equal(service.traction(hit).ice,.3)
  service.impact(hit)
  assert.equal(reads,before+4)
})

test('reservoir catchment keeps the live shelter, corrections and specialist contacts',t=>{
  const trees=[]
  const {env,service,layer,p,surface,stop}=scene(t,undefined,hit=>{
    if(trees.length)assert.equal(hit.surface,surface)
    return trees
  })
  const face={...p,surface:undefined,normal:[1,2,3],level:'ground',part:'path',
    code:4,triangle:'court/1',owner:'ground-surfaces',run:'path'}
  let lamps=0,reads=0
  env.register('street','light',(_,p)=>{if(p)lamps++;return {light:.2}})
  const pick=({A,exposure})=>({A,exposure})
  const compare=(hit=face)=>{
    const h=pick(service.catchment('fields',hit))
    assert.deepEqual(h,pick(service.sample(hit)))
    return h
  }
  const open=service.catchment('fields',face)
  assert(open.A>0)
  assert.equal(lamps,0)
  service.correct([{surface,values:{ice:.2}}])
  compare()
  assert.equal(lamps,2)
  service.correct([{surface,values:null}])
  for(const exposure of ['inside','covered','open','unknown']){
    env.supply(surface,exposure==='unknown'?undefined:{exposure})
    assert.equal(compare().exposure,exposure)
  }
  env.supply(surface,{exposure:'open'})
  trees.push({...p,row:1,sx:1,sz:1,h:3,type:2,turn:0})
  assert.equal(compare().A,open.A*.25)
  assert.equal(compare({...face,tree:1}).A,open.A)
  trees[0].foliage=0
  assert.equal(compare().A,open.A)
  trees.length=0
  let own=0
  const fields=['wetness','ice'].map(channel=>service.contribute('fields',channel,()=>{
    own++;return .25
  },{fullField:true,bareInRain:true,bare:()=>false}))
  compare()
  assert.equal(own,2)
  service.catchment('other',face)
  assert.equal(own,4)
  env.replacePins('sky',{ice:.51})
  compare()
  assert.equal(own,8)
  env.clearPins('sky')
  fields.forEach(off=>off())
  const off=service.contribute('pool','wetness',h=>{reads++;return h.A*.5})
  compare()
  assert.equal(reads,2)
  assert.deepEqual(layer.contacts.get(surface),{wetness:open.A*.5})
  off()
  env.supply('deck-3/path',{exposure:'covered'})
  assert.equal(compare({...face,level:'deck-3'}).A,0)
  env.capture({snowDepthM:.12});env.refresh()
  // The held environment saves its first reading at this point.
  const before=lamps
  const held=pick(service.catchment('fields',face))
  assert.equal(lamps,before+1)
  assert.deepEqual(held,pick(service.sample(face)))
  env.release()
  assert.throws(()=>service.catchment('fields',{...face,y:NaN}))
  assert.throws(()=>service.catchment('fields',{...face,normal:[0,0,0]}))
  stop()
  assert.throws(()=>service.catchment('fields',face),{name:'AbortError'})
})
