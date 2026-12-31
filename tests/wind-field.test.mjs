import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../tools/world/wishlist.mjs'
import {walls} from '../src/things/wind-field/walls.ts'
import {falling,vapour,lag,rainSinks,transport} from '../src/things/wind-field/transport.ts'
import {batch as rainBatch} from '../src/things/rain-rendering/shader.ts'
import {random,winding} from '../src/geo.ts'
import {lake,spray} from '../src/things/wind-field/water.ts'
import {Woods} from '../src/trees.ts'
import {coat,effects} from '../src/things/fog-and-mist/effects.ts'
import {skies,Waterloo} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {ground} from '../src/things/environment-state/local.ts'
import {install as weather} from '../src/things/weather-system/world.ts'
import {install as comfort} from '../src/things/temperature-and-comfort/index.ts'
import {envelope,schedule} from '../src/things/wind-field/field.ts'
import {install} from '../src/things/wind-field/index.ts'
import {sandbox} from '../src/things/wind-field/sandbox.ts'
import {tangent} from '../src/things/wind-field/cloth.ts'
import wind,{absent,installed} from '../src/things/wind-field/thing.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {graphics} from '../src/things/material-library/bridge.ts'
import {bindLawn} from '../src/things/wind-field/lawn.ts'
import {plants} from '../src/things/wind-field/foliage.ts'
import {advanceWind,bind,viewWind} from '../src/things/wind-field/motion.ts'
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
  assert.equal(new Set([...installed,...absent]).size,18)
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

const plan=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
const gap={x:379.68,z:-977.52,y:40,enclosure:{exposure:'open'}}
const channel={source:'report',base:[4.4,8.98],pulse:{...steady,startMs:january}}
const crosswind={...channel,base:[5,0]}
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]

test('Rooted grass and crown buffers match fresh batches after gusts, moves, pins, and wall edits',t=>{
  const block={id:1,p:rect(-20,-12,0,12),base:0,h:8}
  const clock=createClock(january),weather=new Waterloo(true),gfx={time:{value:0}}
  let now=january
  weather.projection=()=>now
  const env=createEnvironment(clock,()=>weather.value,weather,{site:p=>({surface:ground(p.x,p.z),exposure:'open'})})
  const config={source:'report',base:[5,0],pulse:{origin:[0,0],startMs:january,amplitude:1}}
  const run=install(clock,env,[block]),field=run.service
  run.prepare(config)
  const meshes=[false,true].map(tree=>{
    const m=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshLambertMaterial(),3)
    m.geometry.setAttribute('position',new T.Float32BufferAttribute([0,1,0],3))
    for(const [i,x] of [2,9,24].entries())m.setMatrixAt(i,new T.Matrix4().makeTranslation(x,1,0))
    m.count=2
    if(tree)plants(gfx,m.material,'tree-framework',[[{crown:m,radius:2}]])
    else bindLawn(gfx,m,()=>{})
    return m
  })
  const motion=bind(gfx,field,()=>field.current().revision)
  t.after(()=>{motion.release();run.stop();env.stop();clock.stop()})
  function check(ms){
    now=january+ms
    env.refresh()
    motion.update(ms/1000)
    for(const [tree,m] of meshes.entries()){
      const attr=m.geometry.attributes[tree?'plantWind':'lawnFlow'],a=m.instanceMatrix.array
      const points=[],actual=[]
      for(let i=0;i<m.count;i++){
        points.push(a[16*i+12],Math.fround(a[16*i+13]+tree*5*a[16*i+5]),a[16*i+14])
        actual.push(attr.getX(i),attr.getY(i))
      }
      assert.deepEqual(actual,[...field.batch(points,new Float32Array(actual.length))])
    }
  }
  for(const ms of [0,100,700])check(ms)
  const version=meshes[0].geometry.attributes.lawnFlow.version,revision=field.current().revision
  env.invalidate('wind-field')
  check(700)
  assert(field.current().revision>revision)
  assert.equal(meshes[0].geometry.attributes.lawnFlow.version,version)
  assert(motion.receipts().every(r=>r.revision===field.current().revision))
  run.prepare({...config,pulse:{...config.pulse,amplitude:0}});check(700)
  run.prepare(config);check(700)
  for(const ms of [1500,3600,3700])check(ms)
  const grass=meshes[0].geometry.attributes.lawnFlow,last=grass.version
  meshes[0].count=0
  check(3700)
  assert.equal(grass.version,last)
  meshes[0].count=2
  check(3700)
  assert.equal(grass.version,last+1)
  assert.deepEqual(grass.updateRanges,[{start:0,count:4}])
  for(const m of meshes)m.count=3 // Existing buffer, newly active root
  check(3700)
  for(const m of meshes){
    m.setMatrixAt(1,new T.Matrix4().makeScale(1,1.37,1).setPosition(5,1,0))
    m.instanceMatrix.needsUpdate=true
  }
  check(3700)
  env.replacePins('test',{local:[{surface:ground(2,0),values:{wind:[0,7]}}]})
  check(3700)
  assert.equal(meshes[0].geometry.attributes.lawnFlow.getY(0),7)
  env.clearPins('test')
  check(3700)
  field.replaceBlock(1,1,null);check(3700)
  field.replaceBlock(1,2,block);check(3700)
  for(const base of [[8,0],[0,-8],[0,0],[15,20]]){
    run.prepare({...config,base})
    check(3700)
  }
  env.replacePins('test',{wind:[3,4]});check(3700)
  env.clearPins('test')
  run.prepare({...config,base:[15,20]})
  check(250)
  const receipts=motion.receipts()
  const lawn=meshes[0],flow=lawn.geometry.attributes.lawnFlow,saved=flow.array.slice()
  lawn.instanceMatrix.array[12]=4
  lawn.instanceMatrix.array[28]=NaN
  lawn.instanceMatrix.needsUpdate=true
  assert.throws(()=>motion.update(.25),RangeError)
  assert.deepEqual(flow.array,saved)
  assert.deepEqual(motion.receipts(),receipts)
  lawn.instanceMatrix.array[28]=5
  lawn.instanceMatrix.needsUpdate=true
  check(250)
})

test('Tower passage, glass deck, exposed roof, crosswind, destruction and revision-ordered repair',t=>{
  const b=sandbox(january,plan.blocks)
  t.after(b.dispose)
  const field=b.start(channel)
  assert.equal(b.trace().blocks,plan.blocks.length)
  const deck={...gap,y:14.1136,enclosure:{exposure:'covered',clearSky:true}}
  for(const p of [deck,gap,{...gap,y:70}]){
    const s=b.sample(p),gain=p.y>64.42?1:1.25
    assert.equal(s.channel,Number(gain>1))
    assert.equal(s.shelter,0)
    near(s.wind[0],4.4*gain);near(s.wind[1],8.98*gain)
    assert.deepEqual(s.mean,s.wind)
    assert.deepEqual(field.batch([p.x,p.y,p.z],[0,0]),s.wind)
    assert.equal(s.exposure,p.enclosure.exposure)
  }
  b.prepare(crosswind)
  const lee=b.sample(gap)
  near(lee.shelter,.999864537087666,1e-10)
  near(lee.speed,1.50047412);assert.equal(lee.channel,0)
  const tower=plan.blocks.find(b=>b.id===693974817)
  b.stepTo(january+500)
  assert(field.replaceBlock(tower.id,2,null))
  near(b.sample(gap).speed,5)
  b.stepTo(january+1350)
  assert(!field.replaceBlock(tower.id,1,tower))
  assert.throws(()=>field.replaceBlock(tower.id,3,{...tower,holes:[[[1,1]]]}),RangeError)
  assert.match(b.trace().failure,/RangeError/)
  near(b.sample(gap).speed,5)
  b.stepTo(january+2200)
  assert(field.replaceBlock(tower.id,3,tower))
  near(b.sample(gap).speed,lee.speed)
  assert.equal(b.sample({...gap,enclosure:{exposure:'inside'}}).speed,0)
  b.pins({wind:[3,4]})
  for(const p of [gap,deck])assert.deepEqual(b.sample(p).wind,[3,4])
})

test('Nearest wall ties, zero-length edges, omitted glazing, enclosure, both sides and capped excess',t=>{
  const b=detached(t,january),w=b.start(crosswind)
  const block={base:0,h:50,p:rect(-5,-30,0,30)}
  const pos={x:0,y:20,z:0}
  w.replaceBlock(1,0,block)
  for(const [x,speed] of [[-2,5],[0,1.5],[8,1.5],[16,3.25],[24,5]]){
    for(const exposure of ['open','covered','inside']){
      near(w.sample({...pos,x,enclosure:{exposure,clearSky:true}}).speed,exposure==='inside'?0:speed)
    }
  }
  w.replaceBlock(1,1,{...block,p:[[...block.p[0]],...block.p],removed:[[0,2]]})
  near(w.sample({...pos,x:5}).speed,5*(1-.7*(1-.125**2*2.75))) // opposite face at 10 m is partly effective
  w.replaceBlock(1,2,{...block,p:rect(-50,-30,0,30),removed:[[0,1]]})
  near(w.sample({...pos,x:5}).speed,5)
  w.replaceBlock(1,3,{...block,p:rect(-30,-30,30,30),holes:[rect(-6,-6,6,6)]})
  near(w.sample(pos).speed,5) // first equally close edge is north
  near(w.sample({...pos,x:-5}).speed,1.5)
  near(w.sample({...pos,x:-6}).speed,1.5)
  w.replaceBlock(1,4,{...block,p:rect(-30,-12,30,-6)})
  near(w.sample(pos).channel,0)
  w.replaceBlock(2,1,{...block,p:rect(-30,6,30,12)})
  near(w.sample(pos).speed,6.25)
  w.replaceBlock(3,1,{...block,p:rect(-12,-5,-6,5)})
  near(w.sample(pos).speed,1.875)
  w.replaceBlock(3,2,null)
  b.prepare({...channel,base:[20,0],pulse:{origin:[0,0],startMs:january,amplitude:1}})
  b.stepTo(january+500)
  const s=w.sample(pos)
  near(s.speed,25);near(s.excess,0);near(s.mean[0],25)
})

test('Every lifted edge and courtyard is indexed independent of scene pages, including reversed rings',()=>{
  for(const row of plan.blocks.filter(b=>b.lifted||b.holes?.length)){
    for(const ring of row.holes??[row.p]){
      const [[x,z],[u,v]]=ring,length=Math.hypot(u-x,v-z),sign=Math.sign(winding(ring))*(row.holes?-1:1)
      const nx=-(v-z)*sign/length,nz=(u-x)*sign/length
      const X=(x+u)/2,Z=(z+v)/2
      for(const flip of [true,false]){
        const oriented=r=>flip?[...r].reverse():r
        const grid=walls([{...row,p:oriented(row.p),holes:row.holes?.map(oriented)}])
        const base=row.base+(row.lifted??0),roof=row.base+row.h
        const S=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
        for(const y of [base-1,base,base+1,base+2,roof-2,roof]){
          near(grid.gain(X,y,Z,-nx,-nz),1-.7*S((roof-y)/4)*(row.lifted?S((y-base)/2):1))
        }
      }
    }
  }
})

test('Frozen and moving streaming observers see the same immutable field across the manifest and off-map',t=>{
  for(const p of [gap,{x:-705,z:-654,y:17.165}]){
    const b=sandbox(january,plan.blocks)
    t.after(b.dispose)
    const config={...channel,pulse:{origin:[p.x,p.z],startMs:january,amplitude:1}}
    b.start(config)
    const coords=[...new Set(plan.tiles)].map(k=>k.split('_').map(n=>256*Number(n)+128))
    coords.push([4207.84,2222.2])
    const read=([x,z])=>b.sample({x,z,y:100,enclosure:{exposure:'open'}})
    for(const ms of [0,500,2200]){
      b.stepTo(january+ms)
      const rows=coords.map(read),original=b.sample(p)
      assert(rows.every(s=>s.wind.every(Number.isFinite)&&s.speed<=25&&s.revision===original.revision))
      const late=b.late()
      b.abort()
      b.restart(config)
      assert.equal(late(()=>assert.fail('cancelled destination')),false)
      assert.deepEqual(coords.slice().reverse().map(read).reverse().map(s=>s.wind),rows.map(s=>s.wind))
      assert.equal(b.trace().registrations,1)
      assert.deepEqual(b.sample(p).wind,original.wind)
      const outside=b.sample({x:4207.84,y:100,z:2222.2})
      assert(outside.inferred&&outside.unknown)
    }
  }
})

test('Falling drift follows each centre, reverse and zero pins change velocity without position jumps',t=>{
  for(const snow of [false,true]){
    const b=detached(t,january),w=b.start({...channel,base:[10,0]})
    const seeds=new Float32Array([.1,.2,.3,.7,.52,.58,.49,0])
    const rain=falling(seeds),rate=snow?.415:.234
    const go=time=>rain.advance({x:-705,y:17,z:-654,time,snow,frame:w.current()})
    go(0)
    for(let i=1;i<=30;i++){
      b.stepTo(january+Math.round(i*1000/60));go(i/60)
      for(const j of [0,1]){
        const r=rain.receipt(j)
        near(r.offset[0],i*10*rate/60)
        near(r.wind[0],w.sample(r.point).wind[0])
        assert(r.maxStep<=rate*25/60+1e-7)
      }
    }
    for(const v of [-5,0,25]){
      const prior=rain.receipt(1)
      b.pins({wind:[v,0]});go(.5)
      assert.deepEqual(rain.receipt(1).offset,prior.offset)
      near(rain.receipt(1).velocity[0],v*rate)
    }
  }
})
test('Steam integrates lag increments, resets on birth and follows changing wind at its actual centre',t=>{
  const b=detached(t,january),w=b.start({...channel,base:[10,0]})
  const steam=vapour([0,.4,.8,.9],new T.Vector3(0,15,0))
  near(lag(0),0);near(lag(.00001),0);near(lag(9.9),8.452,.001)
  const go=time=>steam.advance({frame:w.current(),time,strength:1})
  go(0);go(1)
  near(steam.offsets[0],10*lag(1))
  b.pins({wind:[0,5]});go(1);go(2)
  near(steam.offsets[0],10*lag(1))
  near(steam.offsets[1],5*(lag(2)-lag(1)))
  go(9.89);go(9.9)
  assert.deepEqual([...steam.offsets],[0,0])
  go(10)
  near(steam.receipt(0).offset[1],5*lag(.1))
})

test('Particle acceleration resolves the exact nearest feature, including ambiguous and non-convex cells',()=>{
  const index=walls(plan.blocks),rnd=random(17)
  for(const [x,z] of [[381,-975],[-705,-654],[-296,-16],[88,542],[1121,286],[835,494],[245,-242],[46,44]]){
    for(const angle of [0,Math.atan2(8.98,4.4),-1.322,Math.PI/2,Math.PI]){
      const u=Math.cos(angle),v=Math.sin(angle),region=index.volume(x,z,u,v)
      for(let i=0;i<10000;i++){
        const a=x+43*(rnd()-.5),b=z+43*(rnd()-.5),y=-3+36*rnd()
        near(region.gain(a,y,b),index.gain(a,y,b,u,v),1e-8)
      }
    }
  }
})

test('a stronger wind break must cover the weaker wall through both height fades and around corners',()=>{
  const wall=(id,x,z,h,lifted=0)=>({id,base:0,h,lifted,p:[[x-2,z-10],[x,z-10],[x,z],[x-2,z]]})
  const far=wall(1,-16,5,18),close=wall(2,-6,5,18)
  const raised=wall(3,-3,5,13,4),corner=wall(4,-9,-1,21)
  const sides=[wall(5,-1,7,30),wall(6,4,7,30)]
  for(const group of [[far,close],[close,far],[far,raised],[raised,corner,far],sides]){
    const index=walls(group)
    for(const [east,south] of [[1,0],[.8,.6],[0,1]]){
      const grid=index.volume(0,0,east,south)
      for(const x of [-.5,-1e-12,0,.125,.5,1.99])for(const z of [-2,-1,-.501,0,4.99,5,5.25]){
        for(const y of [0,4,4.01,5,6,9,10,12.99,13,14,15,18,20])
          near(grid.gain(x,y,z),index.gain(x,y,z,east,south),1e-12)
      }
    }
  }
})

test('wind at concave corners, courtyards and bin boundaries keeps the first edge even after an edit',()=>{
  const row={id:1,base:-1,h:21,p:[[-16,-16],[2,-16],[2,-8],[10,-8],[10,0],[2,0],[2,0],[-16,0]],
    holes:[[[-12,-14],[-4,-14],[-4,-4],[-12,-4]]]}
  const map=walls([row,{id:2,base:0,h:30,lifted:3,p:[[-16,1],[-4,1],[-4,8],[-9,8],[-9,16],[-16,16]]}])
  const changed=map.replace(1,{...row,removed:[[0,2],[1,1]]})
  for(const [u,v] of [[1,0],[0,-1],[-.5,Math.sqrt(.75)],[-1,0]]){
    const first=map.volume(0,0,u,v),next=changed.volume(0,0,u,v)
    for(const a of [-16,-12,-9,-8,-4,0,2,10,16])for(const b of [-16,-14,-8,-4,0,1,8,16]){
      for(const offset of [0,1e-11,-1e-11,1e-7,-1e-7,.875])for(const y of [0,3.1,12,19.875,24]){
        const x=a+offset,z=b-offset
        assert.equal(first.gain(x,y,z),map.gain(x,y,z,u,v))
        assert.equal(next.gain(x,y,z),changed.gain(x,y,z,u,v))
      }
    }
  }
})

test('Mixed wind squares keep the right roof at a sloping courtyard, a recess and a half-open boundary',()=>{
  for(const origin of [-125,-72,-1,0,24,171]){
    const p=(a,b)=>[origin+a,origin+b]
    const row={id:1,base:-1,h:19,p:[p(-15,-16),p(16,-16),p(16,16),p(4,16),p(4,0),p(-15,0)],
      holes:[[p(-12,-14),p(-2,-12),p(-2,-4),p(-12,-4)]]}
    const index=walls([row,{id:2,base:0,h:5,lifted:2,p:[p(-10,2),p(-4,2),p(-4,8),p(-10,8)]}])
    for(const [u,v] of [[1,0],[0,-1],[-.6,.8]]){
      const field=index.volume(origin,origin,u,v)
      for(const [i,j] of [[-8,-14],[-12,-8],[-4,-4],[2,0],[4,0],[-8,2],[6,8],[16,14]]){
        for(const a of [-1e-14,0,1e-11,.5,1.99999999999999])for(const b of [-1e-14,0,1,1.75,2]){
          const [x,z]=p(i+a,j+b)
          for(const y of [1,3,6,17.5])
            assert.equal(field.gain(x,y,z),index.gain(x,y,z,u,v))
        }
      }
    }
  }
})

test('Quiet gust bounds never drop a front crossing the box, including negative cycles and forced pulses',t=>{
  const b=detached(t,january),field=b.start(crosswind),rnd=random(227)
  let quiet=0,active=0
  for(const base of [[10,0],[-3,4],[.5,-9],[-2,-7]])for(const forced of [false,true]){
    const pulse={origin:[0,0],startMs:january,amplitude:1}
    b.prepare({source:'report',base,...forced?{pulse}:{}})
    const f=field.current()
    for(let i=0;i<128;i++){
      const frame=f.at((forced?january:0)+Math.round((rnd()-.5)*30000))
      const x=rnd()*200-100,z=rnd()*200-100,size=44*rnd()
      const clear=frame.quiet(x,z,x+size,z+size)
      if(clear)quiet++
      for(const dx of [0,.25,.5,.75,1])for(const dz of [0,.25,.5,.75,1]){
        const sample=frame.gust(x+size*dx,z+size*dz)
        if(clear)assert.equal(sample,0)
        if(sample)active++
      }
    }
  }
  assert(quiet>0&&active>0)
  b.prepare({...crosswind,pulse:{origin:[0,0],startMs:january,amplitude:1}})
  const f=field.current()
  assert(f.quiet(0,0,4,4))
  assert(!f.at(january+1).quiet(0,0,4,4))
  assert(!f.at(january+2599).quiet(0,0,4,4))
  assert(f.at(january+2601).quiet(0,0,4,4))
})

test('A gust box can prime one cycle while the two wind sectors sample different cycles',t=>{
  const c=Math.cos(Math.PI/8),s=Math.sin(Math.PI/8)
  const position=(u,v)=>[-10*u,10*(u*c-v)/s]
  const crest=n=>12*n+1.5+6*random((n>>>0)^17)()
  for(const [date,month] of [[january,1],[july,7]]){
    const frame=detached(t,date).start({base:[5,1],source:'report'}).current().at(0)
    const direct=schedule({instant:0,month},frame.east,frame.south)
    for(const n of [-1,16,0,-17]){
      const [x,z]=position(crest(n),crest(n))
      assert.equal(frame.quiet(x-1,z-1,x+1,z+1),false)
      const samples=[crest(n),12*n-2,12*n+13,crest(n-1),crest(n+1),crest(n+16)]
      for(const u of samples)for(const v of samples){
        const point=position(u,v)
        assert.equal(frame.gust(...point),direct(...point))
      }
    }
  }
})

test('Wind sectors keep separate gusts when neighbouring tiles cross different cycles',t=>{
  const frame=detached(t,january).start({base:[5,1],source:'report'}).current().at(0)
  const direct=schedule({instant:0,month:1},frame.east,frame.south)
  const c=Math.cos(Math.PI/8),s=Math.sin(Math.PI/8)
  const point=(u,v)=>[-10*u,10*(u*c-v)/s]
  const peak=n=>12*n+1.5+6*random((n>>>0)^17)()
  for(const [a,b] of [[0,1],[-17,15],[18,-14],[16,0],[-1,-17]]){
    const left=peak(a),right=peak(b)
    // Prime both sectors together, then only one and then neither.
    for(const [u,v] of [[left,right],[left,12*b],[12*a,right],[12*a,12*b]]){
      const [x,z]=point(u,v)
      assert.equal(frame.quiet(x-.1,z-.1,x+.1,z+.1),u===12*a&&v===12*b)
      for(const m of [left,12*a-2,12*a+13,peak(a+16)])
        for(const n of [right,12*b-2,12*b+13,peak(b-16)]){
          const p=point(m,n)
          assert.equal(frame.gust(...p),direct(...p))
        }
    }
  }
})

test('A fixed corner keeps its first normal at zero distance and its roof and underpass fades',()=>{
  for(const gap of [0,5e-11,1.1e-10]){
    const x=2+gap,z=4+gap
    const index=walls([{id:1,base:0,h:14,lifted:2,p:[[x,z],[12,z],[12,11],[8,11],[8,8],[x,8]]}])
    for(const [u,v] of [[-1,0],[0,-1],[-.8,-.6]]){
      const region=index.volume(x,z,u,v)
      for(const a of [x,2,2-1e-11,-.5,-8])for(const b of [z,4,4-1e-11,1,-12]){
        for(const y of [2,3,4,10,13,14])assert.equal(region.gain(a,y,b),index.gain(a,y,b,u,v))
      }
    }
  }
})

test('A drop wrapping onto the far gust tile keeps the wind at its own position',t=>{
  const b=sandbox(january,[{id:1,p:rect(40,-4,42,4),h:14,base:0}])
  t.after(b.dispose)
  const wind=b.start({base:[5,0],source:'report',pulse:{origin:[44,0],startMs:january,amplitude:1}})
  const frame=wind.current().at(january+500)
  // The point is just west of x=1. Adding 43 metres rounds it to 44,
  // exactly on the east edge of the retained volume at x=20.
  const rain=falling([(1-Number.EPSILON)/43,.25,0,.5])
  for(const x of [20,22.5])rain.advance({frame,x,y:3,z:0,snow:false,time:0})
  const {point,velocity}=rain.receipt(0)
  assert.equal(point.x,44)
  assert.equal(frame.gust(point.x,point.z),1)
  assert.equal(velocity[0],Math.fround(.234*frame.speed(point.x,point.y,point.z)))
})

test('Falling rain and snow match per-centre resolution through camera moves, roof edits and wind shifts',t=>{
  const b=sandbox(january,plan.blocks)
  t.after(b.dispose)
  const field=b.start({base:[4.8,-1.1],source:'manual'}),rnd=random(41210071)
  const seeds=Float32Array.from({length:1024*4},()=>rnd())
  for(const snow of [false,true]){
    const rain=falling(seeds),direct=falling(seeds)
    for(let i=0;i<=36;i++){
      if(i===8)b.replaceBlock(-10,snow?3:1,{base:0,h:20,p:rect(239,-252,242,-231)})
      if(i===16)b.replaceBlock(-10,snow?4:2,null)
      if(i===24)b.prepare({...crosswind,pulse:{origin:[246,-242],startMs:january+400,amplitude:1}})
      if(i===32)b.prepare(crosswind)
      const frame=field.current().at(january+Math.round(i*1000/60))
      const step={frame,snow,time:i/60,x:i>=32?-705:245+.19*i,y:10,z:i>=32?-654:-242}
      rain.advance(step)
      // No regional index or quiet shortcut. Resolve the full campus
      // geometry and each gust at the predictor and corrected positions.
      direct.advance({...step,frame:{...field.current().at(frame.instant),walls:undefined,quiet:()=>false}})
      assert.deepEqual(rain.data,direct.data)
    }
    b.prepare({base:[4.8,-1.1],source:'manual'})
  }
})

test('Invalid initial geometry is inferred free air, failed replacements keep the active field',t=>{
  const b=sandbox(january,[{id:4,h:5,base:2,p:[]}])
  t.after(b.dispose)
  b.start(crosswind)
  assert.equal(b.trace().ready,false)
  assert(b.sample(gap).inferred)
  near(b.sample(gap).speed,5)
  assert.throws(()=>b.replaceBlock(4,1,{p:rect(-1,-1,1,1),h:2,base:0,removed:[[4,1]]}),RangeError)
  assert.equal(b.trace().edits,0)
})

test('The eighteen owner contracts match the current wishlist exactly, including moving points at the winter crest',t=>{
  const b=detached(t,january)
  const rows=new Map(),origin={x:-705,z:-654,y:17.165,enclosure:{exposure:'open'}}
  const w=b.start({source:'report',base:[10,0],pulse:{origin:[origin.x,origin.z],startMs:january,amplitude:1}})
  for(const owner of absent)w.subscribe(owner,()=>rows.set(owner,w.sample(origin)))
  b.stepTo(january+500)
  assert.equal(rows.size,8)
  assert(rows.has('trick-throws'))
  for(const [id,s] of rows){
    near(s.wind[0],70/3.6);near(s.wind[1],0)
    if(id==='windstorm-damage')near(s.excess,70/3.6-10)
  }
  assert.deepEqual(w.current().sky,[10,0])
  const owners=load().filter(o=>o.deps.includes('wind-field')).map(o=>o.id)
  assert.equal(installed.length+absent.length,18)
  assert.deepEqual([...installed,...absent].sort(),owners.sort())
})

test('A single tree crossing 32 and 86 metres keeps its matrix, wind and matching shadow displacement',t=>{
  const b=detached(t,january),field=b.start(crosswind)
  const gfx={time:{value:0},air:{},textures:{canopy:null},material:()=>new T.MeshLambertMaterial()}
  const woods=new Woods({data:{trees:[[-705,-654,10,0]]},nearEntrance:()=>false,terrain:{at:()=>16}},gfx)
  const camera=new T.PerspectiveCamera(56,16/9)
  const motion=bind(gfx,field,()=>field.current().revision,camera)
  const seen=[],renderer={}
  const shaderInput=()=>({uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:''})
  try{
    for(const [d,level] of [[31.99,0],[32.01,1],[85.99,1],[86.01,2],[31.99,0]]){
      camera.position.set(-705,20,-654+d)
      woods.update(-705,-654+d,camera)
      viewWind(gfx,camera)
      const {crown}=woods.layers[level].find(s=>s.crown.count)
      const a=crown.geometry.attributes.plantWind
      const vector=[a.getX(0),a.getY(0)]
      assert.deepEqual(vector,[5,0])
      seen.push([...crown.instanceMatrix.array.slice(0,16),...vector,a.getZ(0)])
      const shader=material=>{
        const s=shaderInput()
        material.onBeforeCompile(s,renderer)
        assert(s.vertexShader.includes('transformed.xz+=moveLeaf'))
        return s
      }
      const colour=shader(crown.material)
      assert.equal(colour.uniforms.fogIce,effects(renderer).ice)
      if(level<2){
        const depth=shader(crown.customDepthMaterial),distance=shader(crown.customDistanceMaterial)
        assert.equal(depth.vertexShader,distance.vertexShader)
        assert.equal(depth.uniforms.plantTime,colour.uniforms.plantTime)
        assert.equal(distance.uniforms.plantTime,colour.uniforms.plantTime)
        // Ice adds a colour varying only. With that same layer applied,
        // the shadow and colour vertex shaders must still match in full.
        const ice=shaderInput()
        coat(ice,renderer)
        assert.doesNotMatch(ice.vertexShader,/\btransformed\b|\bgl_Position\b/)
        coat(depth,renderer)
        assert.equal(depth.vertexShader,colour.vertexShader)
      }
    }
    for(const pose of seen)assert.deepEqual(pose,seen[0])
  }finally{motion.release()}
  for(const {crown} of woods.layers.flat()){
    assert(!crown.geometry.hasAttribute('plantWind'))
    assert.equal(crown.customDepthMaterial,undefined)
    assert.equal(crown.customDistanceMaterial,undefined)
  }
})

test('Lake drift integrates changes and mist nozzles transform the world flow back through their yaw',t=>{
  const b=detached(t,january),field=b.start(crosswind),gfx={}
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,0,1],3))
  const clock={value:20}
  const surface=new T.Mesh(geometry,new T.ShaderMaterial({uniforms:{clock}}))
  const points=geometry.clone()
  points.setAttribute('nozzle',new T.Float32BufferAttribute([1,1,2],1))
  points.setAttribute('effect',new T.Float32BufferAttribute([0,1,0,0,0,1,0,0,0,0,0,0],4))
  const nozzle=new T.Points(points,new T.ShaderMaterial())
  nozzle.rotation.y=Math.PI/2
  lake(gfx,surface);spray(gfx,nozzle)
  const motion=bind(gfx,field,()=>field.current().revision)
  try{
    motion.update(0)
    b.stepTo(january+500)
    motion.update(.5)
    const jet=points.attributes.localJet,wave=geometry.attributes.waterFlow
    for(const i of [0,1]){near(jet.getX(i),0);near(jet.getY(i),5)}
    near(jet.getY(2),0)
    near(wave.getZ(0),-.0019*2.5)
    near(motion.receipts()[0].dry,.063)
    b.prepare({...channel,base:[0,-20]})
    b.stepTo(january+1000)
    motion.update(1)
    motion.update(1)
    near(wave.getZ(0),-.0019*3.75)
    near(wave.getW(0),.0019*5)
    near(motion.receipts()[0].dry,.0742)
    near(jet.getX(0),20)
    b.stepTo(january+120000)
    motion.update(1)
    near(wave.getZ(0),0);near(wave.getW(0),0)
  }finally{motion.release()}
  assert.equal(surface.material.uniforms.clock,clock)
  assert(!geometry.hasAttribute('waterFlow')&&!points.hasAttribute('localJet'))
})

test('a rain camera skips snow phases and changing weather starts the full snow trajectory',t=>{
  const seeds=Float32Array.from({length:160},(_,i)=>((i*631)%997)/997)
  const emitter=()=>{
    const g=new T.InstancedBufferGeometry()
    g.setAttribute('seeds',new T.InstancedBufferAttribute(seeds,4))
    return new T.Mesh(g,new T.ShaderMaterial({uniforms:{time:{value:0},strength:{value:0},snowpack:{value:0}}}))
  }
  const gfx={time:{value:0}},drops=emitter(),plume=emitter(),cam=new T.PerspectiveCamera()
  plume.visible=false
  const frame={instant:0,revision:1,steady:true,m:6,headroom:0,east:.6,south:.8,
    gain:(x,y,z)=>1+.01*(x+y+z),at(){return this}}
  const samples=[]
  rainSinks.set(gfx,{seeds,restore(){},create(other){return {
    step(next,offset,data){samples.push({other,next,data:data.slice()})},view(){}
  }}})
  transport(gfx,drops,plume)
  const field=bind(gfx,{current:()=>frame},()=>1,cam)
  t.after(()=>{field.release();rainSinks.delete(gfx)})
  const sin=t.mock.method(Math,'sin'),cos=t.mock.method(Math,'cos')
  field.update(0)
  for(const x of [25,50,75]){
    cam.position.x=x
    field.view(cam)
  }
  assert.equal(sin.mock.callCount()+cos.mock.callCount(),0)
  sin.mock.restore();cos.mock.restore()
  assert.deepEqual(samples.map(s=>s.other),[false,true,true,true])
  for(const {next,data} of samples){
    const reference=falling(seeds)
    reference.advance(next)
    assert.deepEqual(data,reference.data)
  }
  drops.material.uniforms.snowpack.value=1
  cam.position.x=0
  const snow=falling(seeds)
  for(const time of [1/60,2/60,3/60]){
    field.update(time)
    snow.advance({x:0,y:0,z:0,time,snow:true,frame})
    assert.deepEqual(drops.geometry.attributes.fallingWind.array,snow.data)
  }
  assert.equal(samples.length,4)
  drops.material.uniforms.snowpack.value=0
  field.update(4/60)
  assert.equal(samples.length,5)
  const rain=falling(seeds)
  rain.advance(samples.at(-1).next)
  assert.deepEqual(samples.at(-1).data,rain.data)
})

test('rain leaves wind on the CPU until the original emitter needs it again',t=>{
  const geometry=new T.InstancedBufferGeometry(),seeds=new Float32Array(160)
  geometry.setAttribute('seeds',new T.InstancedBufferAttribute(seeds,4))
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0],3))
  geometry.setIndex([0,1,2])
  const material=new T.ShaderMaterial({uniforms:{time:{value:0},strength:{value:0},snowpack:{value:0}}})
  const drops=new T.Mesh(geometry,material),plume=new T.Mesh(geometry.clone(),material.clone())
  plume.visible=false
  const gfx={time:{value:0}},cam=new T.PerspectiveCamera()
  const frame={instant:0,revision:1,still:true,steady:true,m:6,east:.6,south:.8,at(){return this}}
  transport(gfx,drops,plume)
  const field=bind(gfx,{current:()=>frame},()=>1,cam),rain=rainBatch(drops)
  rainSinks.set(gfx,{seeds,packed:rain.geometry,restore:rain.restore,create:()=>({step(){},view(c){rain.display(1,.5,c)}})})
  t.after(()=>{rain.dispose();field.release();rainSinks.delete(gfx)})
  field.update(0);field.view(cam)
  const flow=geometry.attributes.fallingWind,version=flow.version,prior=flow.array.slice()
  field.update(1/60);field.view(cam)
  assert.equal(drops.geometry.attributes.fallingWind,flow)
  assert.notDeepEqual(flow.array,prior)
  assert.equal(flow.version,version)
  const {tip,motion}=rain,stamp=tip.version
  rain.display(0,.5,cam)
  assert.equal(rain.geometry.instanceCount,0)
  assert.equal(tip.version,stamp)
  assert.equal(motion.version,stamp)
  rain.display(2,.5,cam)
  for(const attr of [tip,motion]){
    assert.equal(attr.version,stamp+1)
    assert.deepEqual(attr.updateRanges,[{start:0,count:8}])
  }
  rain.restore()
  assert.equal(drops.geometry,geometry)
  assert.equal(flow.version,version+1)
  rain.restore()
  assert.equal(flow.version,version+1)
  field.update(2/60);field.view(cam)
  assert.equal(drops.geometry,rain.geometry)
  assert.equal(flow.version,version+2)
  material.uniforms.snowpack.value=1
  field.update(3/60);field.view(cam)
  assert.equal(drops.geometry,geometry)
  const snow=falling(seeds)
  snow.advance({x:0,y:0,z:0,time:3/60,snow:true,frame})
  assert.deepEqual(flow.array,snow.data)
  assert.equal(flow.version,version+4)
  // A different rain sink can still read the full wind attribute.
  material.uniforms.snowpack.value=0
  const {packed,...regular}=rainSinks.get(gfx)
  rainSinks.set(gfx,regular)
  field.update(4/60);field.view(cam)
  const before=flow.version
  field.update(5/60);field.view(cam)
  assert.equal(flow.version,before+1)
})
