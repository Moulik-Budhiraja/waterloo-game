import test from 'node:test'
import assert from 'node:assert/strict'
import {random} from '../src/geo.ts'
import {skies,Waterloo} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {install as weather} from '../src/things/weather-system/world.ts'
import {install as comfort} from '../src/things/temperature-and-comfort/index.ts'
import {envelope,schedule} from '../src/things/wind-field/field.ts'
import {install} from '../src/things/wind-field/index.ts'
import {sandbox} from '../src/things/wind-field/sandbox.ts'
import {tangent} from '../src/things/wind-field/cloth.ts'
import wind,{absent,pending} from '../src/things/wind-field/thing.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {graphics} from '../src/things/material-library/bridge.ts'
import {bindLawn} from '../src/things/wind-field/lawn.ts'
import {advanceWind} from '../src/things/wind-field/motion.ts'
import * as T from 'three'

const july=1784197800000,january=1768582800000
const p={x:-705,y:17.385,z:-694,enclosure:{exposure:'open'}}
const pulse={origin:[p.x,p.z],startMs:july,amplitude:1}
const steady={...pulse,amplitude:0}
const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<=e,a+' vs '+b)
function detached(t,instant=july){
  const b=sandbox(instant)
  t.after(b.dispose)
  return b
}

test('A 5 m/s wind crosses ten metres in one second, with a fixed rise, long release and exact pin precedence',t=>{
  const b=detached(t),field=b.start({base:[5,0],source:'report',pulse})
  for(const dx of [0,10])for(const [ms,g] of [[0,0],[250,.5],[500,1],[1350,.5],[2200,0]]){
    near(envelope(ms/1000),g)
    b.stepTo(july+ms+100*dx)
    const at={...p,x:p.x+dx},s=field.sample(at)
    near(s.speed,5+g*85/18);near(s.excess,g*85/18);near(s.gust,g)
    assert.deepEqual(s.mean,[5,0]);assert.deepEqual(s.wind,b.environment.at(at).wind)
    assert(Object.isFrozen(s)&&Object.isFrozen(s.wind)&&Object.isFrozen(s.mean))
  }
  b.stepTo(july+500)
  const room={...p,surface:'room/1'}
  b.environment.supply(room.surface,{exposure:'inside'})
  assert.deepEqual(b.sample(room).wind,[5+85/18,0]) // explicit outdoor contact
  delete room.enclosure
  assert.deepEqual(b.sample(room).wind,[0,0])
  b.pins({global:{wind:[3,4]},local:[{surface:'room/1',values:{wind:[0,5]}}]})
  assert.deepEqual(b.sample(p).mean,[3,4]);assert.deepEqual(b.sample(room).wind,[0,5])
  assert.equal(b.sample(room).gust,0);assert.equal(b.sample(p).excess,0)
  b.clearPins()
  assert.deepEqual(b.sample(room).wind,[0,0])
  b.environment.supply(room.surface,{exposure:'covered'})
  assert.deepEqual(b.sample(room).wind,b.sample(p).wind)
  const far=b.sample({x:4207.84,y:100,z:2222.2})
  assert.equal(far.exposure,'unknown');assert(far.inferred)
})

test('Offline dawn and provider ramps in Toronto do not weaken observations, manual choices or pins',t=>{
  const b=detached(t)
  b.start({pulse:steady})
  for(const [offset,w] of [[-90,2.5],[-60,1.25],[-30,0],[0,0],[30,0],[60,1.25],[90,2.5]]){
    b.stepTo(july+offset*60000)
    near(b.sample(p).speed,w)
  }
  b.stepTo(july)
  const city=b.environment.current().wind
  for(const source of ['manual','report','provider']){
    b.prepare({source,base:[3,0],pulse:steady})
    b.pins({cloud:.04})
    near(b.sample(p).speed,source==='provider'?0:3)
  }
  for(const [cloud,m,k] of [[.25,3.25,0],[.465,3.625,.75],[.68,3.25,1],[0,4,1]]){
    b.prepare({source:'provider',base:[m,0],pulse:steady})
    b.pins({cloud})
    near(b.sample(p).speed,m*k)
    assert.deepEqual(b.environment.current().wind,city)
  }
  b.prepare({pulse:steady})
  b.pins({cloud:.04})
  const off=b.environment.register('weather-system','weather-system',()=>({wind:[0,3]}))
  assert.equal(b.environment.current().source,'offline')
  assert.equal(b.environment.current().origins.wind,'provider')
  assert.deepEqual(b.sample(p).wind,[0,0])
  b.pins({wind:[0,3]})
  assert.deepEqual(b.sample(p).wind,[0,3])
  off()
})

test('Natural January event and direct seek reproduce the 70 km/h crest',t=>{
  const b=detached(t,january)
  b.start({source:'report',base:[10,0]})
  const input={x:-705,y:17.165,z:-654}
  const draw=random(147381907^17)
  near(draw(),.0477693672);near(draw(),.809735945)
  for(const dx of [0,10]){
    const at={...input,x:input.x+dx}
    b.stepTo(january+15287+dx*100)
    const crest=b.sample(at)
    near(crest.speed,70/3.6,.0001)
    b.stepTo(january+17000+dx*100)
    near(b.sample(at).speed,10)
    b.stepTo(crest.instant)
    b.restart({source:'report',base:[10,0]})
    assert.deepEqual(b.sample(at).wind,crest.wind)
  }
})

test('Negative cycles, sector blend and wrap follow geo draws independently of call order',()=>{
  const clock={instant:0,month:7}
  const gen=random((-1>>>0)^17),onset=1+gen()*6,amplitude=.5+.5*gen()
  const x=(12-onset-.5)*10
  const wind=a=>schedule(clock,Math.cos(a),Math.sin(a))
  const east=wind(0)
  near(east(x,0),amplitude)
  near(wind(-2*Math.PI)(x,0),amplitude)
  const half=wind(-Math.PI/16)
  near(half(x,1),(east(x,1)+wind(-Math.PI/8)(x,1))/2)
  near(east(x,0),amplitude)
  for(const a of [-1e-9,1e-9])near(wind(a)(x,0),amplitude)
})

test('Packed outdoor samples are atomic and finite, with exact zero and a strict diagonal cap',t=>{
  const b=detached(t),w=b.start({base:[0,0],pulse})
  b.stepTo(july+500)
  const points=[p.x,p.y,p.z,0,100,0],out=new Float32Array(4)
  assert.deepEqual([...w.batch(points,out)],[0,0,0,0])
  assert.equal(w.sample(p).gust,0)
  for(const m of [10,25*18/35,13.75,25]){
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,k=m===25?25-1e-13:m
      b.prepare({source:'report',base:[Math.cos(a)*k,Math.sin(a)*k],pulse})
      const s=w.sample(p)
      assert(s.speed<=25&&s.excess>=0)
      near(s.speed,Math.min(25,35*m/18))
      w.batch(points,out)
      assert(Math.hypot(out[0],out[1])<=25)
      near(out[0],s.wind[0],.00001);near(out[1],s.wind[1],.00001)
    }
  }
  const saved=out.slice()
  for(const bad of [[1,2],[...points.slice(0,-1),NaN],[0,1,2]]){
    assert.throws(()=>w.batch(bad,out),RangeError);assert.deepEqual(out,saved)
  }
  const overlap=new Float64Array(points)
  w.batch(overlap,overlap.subarray(2))
  for(let i=0;i<4;i++)near(overlap[i+2],saved[i],.00001)
})

test('Clock projection, manual sky, accepted and cached reports, weather plan and local comfort coexist',t=>{
  const clock=createClock(july),w=new Waterloo(true)
  let epoch=july
  w.projection=()=>epoch
  w.wall=()=>epoch
  const env=createEnvironment(clock,()=>w.value,w)
  const run=install(clock,env)
  const thermal=comfort(env)
  const clean=[()=>clock.stop(),env.stop,run.stop,thermal.stop]
  t.after(()=>{for(const off of clean.reverse())off()})
  run.prepare({pulse:steady})
  const packet={time:july,wind:18,source:'Open-Meteo',direction:270,rate:0,cloud:4,celsius:19,code:0}
  for(const stale of [false,true])for(const [direction,x,z] of [[0,0,5],[90,-5,0],[180,0,-5],[270,5,0]]){
    w.accept({report:{...packet,direction},stale})
    env.refresh()
    assert.equal(env.current().source,stale?'cached':'report')
    const s=run.service.sample(p)
    near(s.wind[0],x);near(s.wind[1],z)
  }
  for(const wind of [0,90,400]){
    w.accept({report:{...packet,wind}})
    env.refresh()
    near(run.service.sample(p).speed,wind?25:0)
  }
  for(const sky of skies){
    w.choice={sky}
    env.refresh()
    const s=run.service.sample(p)
    near(s.speed,sky==='Rain'?5:2.5)
    assert.deepEqual(s.wind,env.current().wind)
  }
  w.choice={}
  const planner=weather(clock,env,{seed:17,model:1},fn=>clean.push(fn),()=>{})
  assert.equal(env.current().origins.wind,'provider')
  assert.deepEqual(env.current().wind,planner.service.at(epoch).wind)
  const city=env.current()
  run.prepare({base:[5,0],source:'report',pulse})
  epoch+=500
  env.refresh()
  near(thermal.service.at(p).windKmh,35)
  near(thermal.service.at({...p,enclosure:{exposure:'inside'}}).windKmh,0)
  assert.deepEqual(env.current().wind,planner.service.at(epoch).wind)
  epoch-=500
  env.refresh()
  assert.deepEqual(env.current().wind,city.wind)
  near(run.service.sample(p).speed,5)
})

test('Atomic validation, abort, stale generations, duplicate owners, unchanged receipts and outline revisions',t=>{
  const b=detached(t)
  assert.throws(()=>b.start({pulse},true),/after wind/)
  assert.equal(b.trace().registrations,0)
  const late=b.late()
  b.stepTo(july+500)
  const w=b.start({pulse,base:[5,0],source:'report'})
  const before=w.sample(p)
  let events=0
  const off=w.subscribe('test',()=>events++)
  for(const value of [{base:[26,0]},{pulse:{...pulse,amplitude:1.01}},{points:[{...p,id:'p',x:Infinity}]},
    {points:[{id:'p',...p},{id:'p',...p}]},{pulse:{...pulse,startMs:1.25}},{source:'other'},null]){
    assert.throws(()=>b.prepare(value),RangeError)
    assert.deepEqual(before,w.sample(p))
  }
  assert.throws(()=>b.stepTo(NaN),RangeError)
  assert.throws(()=>w.subscribe('test',()=>{}),RangeError)
  assert.equal(events,0)
  const shape={p:[[0,0],[0,1],[1,1]],h:6,base:2}
  assert(w.replaceBlock(1,2,shape))
  assert(!w.replaceBlock(1,2,null))
  assert(!w.replaceBlock(1,1,null))
  assert.throws(()=>w.replaceBlock(1,3,{...shape,h:NaN}),RangeError)
  assert(w.replaceBlock(1,3,null))
  assert.equal(events,2)
  off();off()
  assert.equal(late(()=>assert.fail('Stale delivery')),false)
  b.abort();b.abort()
  assert.throws(()=>w.sample(p),{name:'AbortError'})
  assert.equal(b.trace().registrations,0)
  assert.deepEqual(b.restart({pulse,base:[5,0],source:'report'}).sample(p).wind,before.wind)
  assert.deepEqual(b.environment.save(),{changes:[]})
})

test('Mast tangent takes the increasing-azimuth tie and keeps the whole chord clear',()=>{
  const mast={x:0,z:0,base:0,h:10,r:.06,top:.06}
  const a=tangent(mast,-.08,8,0,0,.12)
  near(a,Math.asin(.75))
  for(let i=0;i<121;i++)assert(Math.hypot(-.08+.001*i*Math.cos(a),.001*i*Math.sin(a))>=.06-1e-10)
  near(tangent(mast,-.08,8,0,-.05,.12),-a)
  near(tangent(mast,-.08,8,0,Math.PI,.12),Math.PI)
})

test('Named future subscribers receive the same crest without creating production readers',t=>{
  const b=detached(t),f=b.start({source:'report',base:[10,0],pulse})
  const samples=new Map()
  assert.equal(new Set([...pending,...absent,'flagpoles','lawn-grass-system']).size,17)
  const off=absent.map(owner=>f.subscribe(owner,()=>samples.set(owner,f.sample(p))))
  b.stepTo(july+500)
  assert.equal(samples.size,absent.length)
  for(const owner of absent)near(samples.get(owner).speed,70/3.6)
  for(const remove of off)remove()
  assert.deepEqual(b.trace().failures,[])
})

test('Host restart and context recovery rebind existing turf once, release attributes and never save wind',async t=>{
  const clock=createClock(july),weather=new Waterloo(true)
  weather.projection=()=>july
  const env=createEnvironment(clock,()=>weather.value,weather)
  const gfx={time:{value:0}},canvas=new EventTarget()
  graphics.set(gfx,{renderer:{domElement:canvas}})
  const mesh=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshLambertMaterial(),1)
  mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(p.x,p.y,p.z))
  let uniform,handle,fail=true
  const writes=[],errors=[]
  bindLawn(gfx,mesh,value=>{uniform=value})
  const host=createHost([
    {id:'feature-modules',setup:()=>({})},
    {id:'game-clock',setup:()=>({service:clock})},
    {id:'environment-state',setup:()=>({service:env})},wind,
    {id:'wind-test',requires:['wind-field'],setup(ctx){
      handle=ctx.get('wind-field')
      if(fail)throw Error('test abort after wind setup')
      return {}
    }}
  ],{gfx,city:{},player:{elapsed:0},clock:{current:()=>weather.value}},
  {read(){},write(id){writes.push(id)}},e=>{if(e.error)errors.push(e)})
  t.after(()=>{host.stop();graphics.delete(gfx);env.stop();clock.stop()})
  await assert.rejects(host.start(),/test abort/)
  assert.equal(errors.length,1)
  assert.equal(uniform,undefined)
  assert.throws(()=>handle.sample(p),{name:'AbortError'})
  fail=false
  for(let i=0;i<2;i++){
    await host.start()
    env.replacePins('test',{wind:[3,4]})
    advanceWind(gfx,1)
    const flow=mesh.geometry.attributes.lawnFlow
    assert.deepEqual([...flow.array],[3,4])
    assert.equal(uniform.value,1)
    canvas.dispatchEvent(new Event('webglcontextlost'))
    assert(!mesh.geometry.hasAttribute('lawnFlow'))
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    const fresh=mesh.geometry.attributes.lawnFlow
    assert.notEqual(fresh,flow)
    assert.deepEqual([...fresh.array],[3,4])
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    assert.equal(mesh.geometry.attributes.lawnFlow,fresh)
    host.flush();host.stop();host.stop()
    assert(!mesh.geometry.hasAttribute('lawnFlow'))
    assert.throws(()=>handle.sample(p),{name:'AbortError'})
    assert.equal(uniform,undefined)
  }
  assert.deepEqual(writes,[])
  assert.equal(errors.length,1)
})
