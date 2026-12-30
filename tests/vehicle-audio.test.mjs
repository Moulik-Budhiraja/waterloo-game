import test from 'node:test'
import assert from 'node:assert/strict'
import {contact,targets,inferred,programme,advance} from '../src/things/vehicle-audio/model.ts'
import {createAudio} from '../src/things/vehicle-audio/index.ts'
import {AudioService} from '../src/things/audio-system/index.ts'
const wheels=Array.from({length:4},()=>({down:true,skidding:false,slip:0,feel:null}))
const s={id:'test',serial:1,generation:1,ready:true,speed:0,rpm:3000,profile:'four',load:0,gear:'drive',point:{x:2,y:0,z:0},time:0,halfLength:2,yaw:0,wheels}
const get=v=>targets({...s,...v},contact(wheels,v.speed??0))
const close=(a,b)=>assert(Math.abs(a-b)<1e-8)
test('shaft order, independent load, shift, power loss and Doppler',()=>{
  for(const [profile,hz,idle] of [['four',100,.045],['v6',150,.05],['v8',200,.06],['diesel',150,.075]]){
    const q=get({profile,load:1,rpm:-3000})
    close(q.engine,idle*4);close(q.firing,hz);close(q.harmonics.reduce((a,b)=>a+b),q.engine)
    close(get({profile,shifting:true,load:1}).engine,idle)
  }
  close(get({profile:'diesel',cylinders:8,rpm:12000}).firing,640)
  close(get({closing:120}).firing,34300/273);close(get({closing:-120}).firing,34300/413)
  close(get({speed:-14,ready:false}).motor,.198)
  close(get({load:.5,turbo:true}).turbo,.00875)
  for(const [v,r] of [[0,750],[10,2250],[20,2750],[-21,6000],[52.5,6000]])close(inferred(v,0),r)
  close(inferred(2,0,true),650)
})
test('regeneration, hybrid and warning interlocks',()=>{
  const ev={electric:true,warning:true,rpm:0,regen:-1}
  close(get({...ev,speed:20}).whine,.06)
  close(get({...ev,speed:-6.5}).hum,.04)
  for(const patch of [{gear:'neutral'},{gear:'park'},{rpm:750},{warning:false},{ready:false},{speed:8}])close(get({...ev,...patch}).hum,0)
})
test('slush, ice and unloaded wheels never contribute twice',()=>{
  const wet=wheels.map(w=>({...w,feel:{kind:'asphalt',cover:1,wetness:1,ice:0,slush:1,soft:0}}))
  close(contact(wet,-7).hiss,.3)
  wet[0].down=wet[1].down=false
  wet[2].feel.ice=wet[3].feel.ice=.5
  close(contact(wet,14).hiss,.15)
  close(contact(wet.map(w=>({...w,down:false})),14).gain,0)
})
test('virtual clocks advance independently and preserve half orders',()=>{
  const p=programme('a',true)
  advance(p,get({}),.01);close(p.shaft,1)
  advance(p,get({}),.01);close(p.shaft,0)
  assert.deepEqual(programme('á'),programme('á'));assert.notEqual(programme('á').shaft,programme('a').shaft)
})
test('gated requests do not create a device, and stale serials and generations have no effect',()=>{
  const a=new AudioService(),service=createAudio(a),p=service.register('test',1)
  assert.equal(p.sample(s),'accepted')
  assert.equal(p.sample(s),'stale')
  const copy=service.read(s.id);copy.point.y=99
  assert.equal(service.read(s.id).point.y,0)
  const next=service.register('test',2)
  assert.equal(p.sample({...s,serial:2}),'stale')
  assert.equal(next.sample({...s,load:NaN}),'invalid')
  assert.equal(next.sample({...s,generation:2}),'accepted')
  next.dispose();next.dispose();assert.equal(service.read(s.id),null)
  service.dispose();service.dispose();a.dispose()
})
test('handling-only samples use the ground detector once per wheel, release on lift, and isolate observers',()=>{
  const a=new AudioService(),service=createAudio(a),port=service.register('handling',1),events=[]
  service.observe(()=>{throw Error('observer')})
  service.observe(e=>events.push(e))
  for(let serial=1;serial<=16;serial++){
    const slip=serial<=12?1.2:3
    assert.equal(port.sample({...s,serial,time:serial/120,wheels:[{slip,down:serial!==16,feel:null}]}),'accepted')
    assert.equal(service.trace()[0].q.skid>0,serial===15)
  }
  assert.equal(events.length,16)
  service.register('handling',2)
  assert.equal(service.read(s.id),null)
  service.dispose();a.dispose()
})

import {tier,score} from '../src/things/vehicle-audio/events.ts'
test('structural thresholds use the larger moving-side crush and never mutate a body',()=>{
  const a=Object.freeze({mass:1000}),b=Object.freeze({mass:2000})
  for(const [impulse,kind] of [[843.6,undefined],[855,'trim'],[2850,'panel'],[9120,'body']]){
    for(const sides of [[a,b],[b,a]])assert.equal(tier({impulse,sides}),kind)
  }
  assert.equal(tier({impulse:855,sides:[{mass:1,fixed:true},b]}),undefined)
  assert.equal(tier({impulse:1,sides:[{mass:1000,crush:8}]}),'body')
  assert.equal(tier({impulse:NaN,sides:[a]}),undefined)
  for(const [kind,hz,ms,f] of [['trim',1900,60,210],['panel',1200,120,130],['body',820,180,85]]){
    const {layers}=score(kind)
    assert.equal(layers[3].hz,f)
    for(let i=0;i<3;i++){
      assert.equal(layers[i].hz,hz);close(layers[i].start,.0003*i*ms);close(layers[i].length,.0004*ms)
    }
  }
})
test('tempered glass has one snap and twelve staggered grains, retained laminate only snaps',()=>{
  const {layers}=score('burst')
  assert.equal(layers.length,13);assert.equal(layers[0].hz,4500)
  for(const [i,l] of layers.slice(1).entries()){
    close(l.start,.02+i*.025);assert.equal(l.hz,2600+300*(i%6));close(l.level,.04)
  }
  close(layers.at(-1).start+layers.at(-1).length,.395)
  assert.equal(score('crack').layers.length,1)
})
test('a lost station cancels the second beep, stale edges and repeated pane receipts stay silent',()=>{
  const audio=new AudioService(),service=createAudio(audio),port=service.register('operator',1)
  const heard=[]
  service.observe(e=>{if(e.phase==='committed'&&e.reason!=='sample')heard.push(e.reason)})
  const car={...s,horn:'heavy',authorized:true,supply:true}
  port.sample(car)
  const down={id:s.id,generation:1,serial:2,time:0,receipt:'a',kind:'horn',edge:'double'}
  assert.equal(port.signal(down),'accepted')
  assert.equal(port.signal(down),'stale')
  port.sample({...car,time:.25,serial:3,authorized:false})
  port.sample({...car,time:.32,serial:4})
  port.signal({...down,time:.33,serial:5,edge:'repeat'})
  const pane={...down,time:.4,serial:6,kind:'pane',installation:1,part:'left',burst:true}
  port.signal(pane)
  assert.equal(port.signal({...pane,serial:7}),'duplicate')
  port.signal({...pane,serial:8,installation:2,claimed:true})
  port.signal({...pane,serial:9,installation:3})
  assert.deepEqual(heard,['horn','burst','burst'])
  service.dispose();assert.equal(audio.stats().handles,0);audio.dispose()
})

import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {contacts} from '../src/things/vehicle-audio/contacts.ts'
test('the live solver emits one panel contact with unchanged rebound, and disconnects on teardown',()=>{
  function solve(listen){
    const solver=new PhysicsService(),off=[],hits=[],calls=[],retired=[]
    const ctx={player:{elapsed:0},city:{drive:{}},onCleanup:f=>off.push(f),
      get:id=>id==='damage-model'?{subscribe:()=>()=>{}}:solver}
    if(listen)contacts(ctx,{}, {signal:e=>calls.push(e),endEpisode:e=>retired.push(e)})
    solver.on('impact',e=>hits.push(e))
    for(const side of [-1,1]){
      assert(solver.registerBody({owner:'cars',id:String(side),mass:1000,position:[side*.51,0,0],
        gravity:false,velocity:[-side*5,0,0],parts:[{id:'chassis',shape:{kind:'box',half:[.5,.5,.5]}}]}).ok)
    }
    for(let i=0;i<15;i++)solver.advance(1/120)
    const result=solver.states().map(s=>s.velocity)
    for(const fn of off.reverse())fn()
    solver.dispose()
    if(listen){
      assert.equal(calls.length,1);assert.equal(hits.length,1);assert.deepEqual(retired,[calls[0].episode])
      const {x,y,z}=calls[0].point
      assert.deepEqual([x,y,z],hits[0].point)
      assert.equal(tier(calls[0]),'panel')
    }
    return result
  }
  assert.deepEqual(solve(true),solve(false))
})
test('an interrupted hold cannot return on repeat or a retired binding',()=>{
  const a=new AudioService(),service=createAudio(a),port=service.register('player',1)
  const car={...s,supply:true,authorized:true,horn:'compact'}
  const e={id:s.id,generation:1,serial:2,time:0,receipt:'test',kind:'horn',edge:'down'}
  port.sample(car);port.signal(e)
  assert.equal(a.stats().handles,2)
  service.interrupt(false)
  port.signal({...e,edge:'repeat',serial:3})
  assert.equal(a.stats().handles,1)
  port.remove(s.id)
  assert.equal(port.sample({...car,serial:4}),'stale')
  assert.equal(port.sample({...car,serial:5,generation:2}),'accepted')
  assert.equal(port.signal({...e,serial:6}),'stale')
  service.dispose();a.dispose()
})

import {equipment} from '../src/things/vehicle-audio/fleet.ts'
import {providers} from '../src/things/vehicle-audio/rush.ts'
test('installed fuel, hybrids, inferred horns and unpowered sections',()=>{
  assert.equal(equipment('truck','g').profile,'v8')
  assert.equal(equipment('grt','d').profile,'diesel')
  assert.equal(equipment('grt','b').warning,false)
  assert.equal(equipment('grt','unknown').profile,undefined)
  assert.equal(equipment('pickup','petrol').horn,'van')
  assert.equal(equipment('motorcycle','petrol').horn,undefined)
  assert.equal(equipment('trailer','none').profile,undefined)
  for(const f of ['h','p']){
    assert.equal(equipment('sedan',f).profile,undefined)
    assert(equipment('sedan',f,false,{electric:true}).electric)
    assert.equal(equipment('utility',f,false,{profile:'v6'}).profile,'v6')
  }
})
test('ports unwind, crew owns a single occurrence and page leases share a motor',()=>{
  const r=providers(s)
  assert(r.braking&&!r.cleared&&r.pump.sockets.pump.x===3&&!r.dry)
  close(r.cabin,.09);close(r.full,.18)
  assert.deepEqual([r.crew,r.stock,r.regular,r.one,r.none],[1,0,1,['motor'],0])
})
test('cabin filters independent motor, tread, skid and warning groups',()=>{
  const q=targets({...s,electric:true,warning:true,profile:undefined,speed:4},contact(wheels,4),{motor:0,tread:0,warning:.25})
  close(q.motor,0);close(q.hum,.02)
})
test('stale page cannot remove or overwrite a newer binding',()=>{
  const audio=new AudioService(),v=createAudio(audio),a=v.register('first',1),b=v.register('second',1)
  a.sample(s);b.sample({...s,generation:2})
  assert.equal(a.sample({...s,serial:2}),'stale')
  a.dispose();assert.equal(v.read(s.id).generation,2)
  b.dispose();assert.equal(v.read(s.id),null)
  v.dispose();audio.dispose()
})
test('pinned catalogue keeps controller choices and trailer roll has no engine',()=>{
  const audio=new AudioService()
  const catalogue={model(id,revision,release){
    assert.equal(revision,3);assert.equal(release,4)
    return {body:id,fuel:id==='trailer'?'passive':'diesel'}
  },binding(){return null}}
  const v=createAudio(audio,undefined,false,undefined,undefined,catalogue)
  const a=v.register('work',1),{profile,...sample}=s
  a.sample({...sample,model:{id:'truck',revision:3,release:4}})
  assert.equal(v.read(s.id).profile,'diesel')
  a.sample({...s,serial:2,model:{id:'truck',revision:3,release:4}})
  assert.equal(v.read(s.id).profile,profile)
  a.sample({...sample,serial:3,speed:7,model:{id:'trailer',revision:3,release:4}})
  assert.equal(v.trace()[0].q.engine,0)
  assert(v.trace()[0].q.motor>0)
  v.dispose();audio.dispose()
})

import {resolver} from '../src/things/localized-text-system/index.ts'
import {session} from '../src/things/subtitles-and-captions/session.ts'
test('regaining traction silences the skid caption even while the tyres are still in skid recovery',t=>{
  const param=()=>({value:1,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),frequency:param(),Q:param(),pan:param(),playbackRate:param(),
    connect:n=>n,disconnect(){},setPeriodicWave(){},start(){},stop(){}})
  const ctx={currentTime:0,sampleRate:48000,createGain:node,createStereoPanner:node,createConvolver:node,
    createWaveShaper:node,createOscillator:node,createPeriodicWave:node,createBiquadFilter:node,
    createBufferSource:node,createBuffer:(_,n)=>({duration:n/48000,getChannelData:()=>new Float32Array(n)})}
  const audio=new AudioService(()=>()=>{}),book=resolver()
  const captions=session({describe:book.describe,resolve:r=>book.resolve(r,'en-CA'),read:()=>({locale:'en-CA'})},
    undefined,()=>ctx.currentTime*1000,()=>{})
  captions.start()
  audio.attach(ctx,node());audio.gate(true)
  audio.observe(cue=>captions.receive(cue,cue.interrupted))
  const service=createAudio(audio,captions.service),port=service.register('handling',1)
  t.after(()=>{service.dispose();audio.dispose();captions.stop()})
  let serial=0
  function brake(slip){
    ctx.currentTime=++serial/120
    assert.equal(port.sample({...s,occupied:true,speed:14,serial,time:ctx.currentTime,
      wheels:wheels.map(()=>({down:true,slip,feel:null}))}),'accepted')
  }
  for(let i=0;i<6;i++)brake(3)
  assert.equal(captions.service.read().active.length,1)
  for(let i=0;i<5;i++)brake(1.1)
  const {q}=service.trace()[0]
  assert.equal(q.road.skid.gain,0)
  assert.equal(captions.service.read().active.length,0)
  audio.gate(false);audio.gate(true)
  assert(!audio.activeCues().some(c=>c.kind==='skid'))
  brake(3)
  assert.equal(audio.activeCues().filter(c=>c.kind==='skid').length,1)
  assert.equal(captions.service.read().active.length,1)
})
