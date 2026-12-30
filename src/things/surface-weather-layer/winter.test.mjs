import test from 'node:test'
import assert from 'node:assert/strict'
import {slope,winter,Winter,dawn,settle,equilibrium} from './winter.ts'
import {install} from './service.ts'
import {sandbox} from '../environment-state/sandbox.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {createClock} from '../game-clock/index.ts'
import {outlook,waterlooSun} from '../../weather.ts'

const epoch=1791306000000
const bare={depth:0,measured:false,freeze:false,thaw:false}
const snow={...bare,depth:.05},glaze={...bare,freeze:true},warm={...bare,thaw:true}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b)
const ground={groundAt(x,y,level){if(level==='ground')return {normal:[0,1,0],code:4,part:'plaza'}},
  groundChanged(){return ()=>{}},groundReady:async()=>{}}
const plaza={x:165.0124,y:6.371245,z:-371.311,surface:'ground/330/-743'}
const open={exposure:'open'},cover={exposure:'covered'}

test('slope, depth, cold hold, resumed snow, measured zero and long thaw',()=>{
  for(const [i,u] of [-1,0,.2,.5,.8,1].entries())close(slope(u),[0,0,0,.5,1,1][i])
  const h=new Winter(0,bare)
  h.set(0,snow);h.set(300000,bare)
  close(h.sample(1,1).snowDepthM,.025)
  h.set(360000,warm)
  close(h.sample(1,1).snowDepthM,.025)
  close(h.sample(.25,0).snowDepthM,0)
  h.set(1260000,snow);close(h.sample(1,1).snowDepthM,0)
  h.set(1860000,bare);close(h.sample(1,1).snowDepthM,.05)
  h.set(1860000,{...bare,measured:true,depth:20})
  close(h.sample(.5,.25).snowDepthM,5)
  h.set(1861000,warm);h.set(1861000+720000000,bare)
  close(h.sample(1,1).snowDepthM,0)
  h.set(1861000,{...bare,measured:true});close(h.sample(1,1).snowDepthM,0)
  h.set(300000,bare);close(h.sample(1,1).snowDepthM,.025)
})

test('winter checkpoints equal direct integration across repeated fronts and backwards preview',()=>{
  const h=new Winter(0,snow)
  const result=equilibrium(snow,.63,.47)
  let ms=0,prior=snow
  for(let i=1;i<280;i++){
    const dt=i%11===0?720000:i%4===0?0:39.125
    ms+=dt*1000
    settle(result,prior,.63,.47,dt)
    prior=[glaze,snow,bare,warm,{...bare,measured:true,depth:.023}][i%5]
    h.set(ms,prior)
    settle(result,prior,.63,.47,0)
    const sample=h.sample(.63,.47)
    close(sample.ice,result.ice);close(sample.snowDepthM,result.snowDepthM)
    const preview=h.copy()
    preview.set(-1,bare)
    assert.deepEqual(preview.sample(1,1),{ice:0,snowDepthM:0})
    assert.deepEqual(h.sample(.63,.47),sample)
  }
})

test('open winter faces read one interval after an hour of changing fronts and backward seeks',t=>{
  const h=new Winter(0,bare)
  let seed=17
  for(let i=0;i<3600;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const front={...snow,depth:.02+.15*seed/4294967296,freeze:i%600<40,thaw:i%600>=500}
    if(i%900===25)h.set(i*1000,{...front,measured:true})
    h.set(i*1000,front)
  }
  const direct=(w,A,B)=>{
    const state=equilibrium(w.initial,A,B)
    for(let i=0;i<w.rows.length;i++)settle(state,w.rows[i],A,B,w.duration(i))
    return state
  }
  const expected=direct(h,1,1),read=t.mock.method(h,'duration')
  const open=h.sample(1,1)
  assert.deepEqual(open,expected)
  assert.equal(read.mock.callCount(),1)
  open.ice=7
  assert.deepEqual(h.sample(1,1),expected)
  for(const time of [3600000,3054321,905000,25000,125,-1]){
    const copy=h.copy()
    copy.set(time,warm)
    for(const [a,b] of [[1,1],[.32,.57],[0,0]])assert.deepEqual(copy.sample(a,b),direct(copy,a,b))
  }
  assert.deepEqual(h.sample(1,1),expected)
})

test('freeze, ice pellets, hail, observation and dawn limits',()=>{
  const s={altitude:0,sun:[1,0,0],humidityPct:100,cloud:0,wind:[0,0],celsius:-4,precipitation:'none'}
  for(const [i,altitude] of [-90,-12,-9,-6,0,4,8,90].entries())
    close(dawn({...s,altitude}),[0,0,.5,1,1,.5,0,0][i])
  for(const [key,value,expected] of [['sun',[-1,0,0],0],['celsius',1,0],['celsius',-70,1],
    ['wind',[1.5,2],.5],['wind',[0,25],0],['humidityPct',90,.5],['cloud',.5,.5],['precipitation','hail',0]])
    close(dawn({...s,[key]:value}),expected)
  const row={...s,origins:{snowDepthM:'preset'},estimates:['snowDepthM'],snowDepthM:.05}
  assert.deepEqual(winter({...row,precipitation:'icePellets'}),snow)
  assert.deepEqual(winter({...row,precipitation:'hail'}),bare)
  assert.deepEqual(winter({...row,precipitation:'freezingRain'}),glaze)
  assert.deepEqual(winter({...row,origins:{snowDepthM:'cached'},estimates:[]}),{...snow,measured:true})
})

test('saved changes, pin priority, eviction, restart, protected bytes, and single notification',async()=>{
  let env=sandbox(epoch,{sky:'Clear'})
  function start(){
    const ctrl=new AbortController()
    const layer=install(env,ground,()=>[],ctrl.signal,()=>epoch,async()=>{})
    env.supply(plaza.surface,open)
    return {service:layer.service,stop:()=>{ctrl.abort();layer.stop()}}
  }
  const values={wetness:.6,ice:.5,snowDepthM:.025}
  const edits=[{surface:plaza.surface,values}]
  const first=start()
  const read=s=>{
    const {wetness,snowDepthM,ice}=s.sample(plaza)
    return {wetness,snowDepthM,ice}
  }
  const zero={wetness:0,ice:0,snowDepthM:0}
  assert.deepEqual(read(first.service),zero)
  let calls=0
  first.service.subscribe('observer',()=>calls++)
  first.service.correct(edits)
  assert.equal(calls,1)
  assert.deepEqual(read(first.service),values)
  const bytes=env.bytes()
  env.replacePins('test',{local:[{surface:plaza.surface,values:{ice:0}}]})
  assert.deepEqual(read(first.service),{...values,ice:0})
  env.clearPins('test');env.supply(plaza.surface)
  assert.deepEqual(read(first.service),values)
  first.stop();first.stop()
  const final=calls
  env=env.restart()
  const second=start()
  assert.deepEqual(read(second.service),values)
  assert.throws(()=>second.service.correct([{surface:plaza.surface,values:{snowDepthM:21}}]))
  assert.deepEqual(env.bytes(),bytes)
  second.service.correct([{surface:plaza.surface,values:null}])
  assert.deepEqual(read(second.service),zero)
  assert.equal(final,calls)
  assert.throws(()=>first.service.sample(plaza),{name:'AbortError'})
  second.stop();env.stop()
})

test('a moving roof keeps its own film and ice under cover without changing the floor',t=>{
  const clock=createClock(epoch)
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Clear'))
  const ctrl=new AbortController()
  const installed=install(env,ground,()=>[],ctrl.signal,()=>clock.now().instant,async()=>{})
  t.after(()=>{ctrl.abort();installed.stop();env.stop();clock.stop()})
  const {sample,move}=installed.service
  const p={...plaza,surface:'car/117/roof',level:'roof',part:'car-117',rest:[.1,1.4,.2],normal:[0,1,0],enclosure:open}
  const q={...p,x:p.x+12,enclosure:cover}
  const next=dt=>{clock.step(dt);env.refresh()}
  move(p)
  env.replacePins('storm',{precipitation:'freezingRain',celsius:-2,rateMmH:4})
  next(60)
  close(sample(p).ice,.5);close(sample(p).wetness,1)
  next(60)
  close(move(q).ice,1)
  env.replacePins('storm',{precipitation:'none',celsius:10})
  next(300)
  close(sample(q).ice,.5)
  close(sample({...q,level:'floor',surface:'room/1/1/330/-743',enclosure:{exposure:'inside'}}).ice,0)
  close(move({...q,surface:'car/117/shard'},{parent:p.surface}).ice,.5)
  close(move({...q,surface:'car/117/fracture'},{fracture:true}).ice,0)
  close(sample(q).ice,.5)
  next(300);close(sample(q).ice,0)
  env.replacePins('storm',{precipitation:'snow',celsius:-4,rateMmH:4})
  move(p);next(600)
  close(sample(p).snowDepthM,.05)
  close(move({...p,normal:[1,0,0]}).snowDepthM,0)
  close(move(p).snowDepthM,0)
  close(sample({...p,surface:'replacement',enclosure:cover}).snowDepthM,0)
})

test('paint and glazing follow a parked car through a slot and distance-tier change',async()=>{
  const {Matrix4,BoxGeometry}=await import('three')
  const {fleet}=await import('./vehicles.ts')
  const {Film}=await import('./film.ts')
  const id=new Matrix4().makeTranslation(0,0,0),other=new Matrix4().makeTranslation(30,0,0)
  const bins=Array.from({length:5},()=>({geometry:new BoxGeometry(),instanceMatrix:{count:2},count:0}))
  const panes=[{geometry:new BoxGeometry()}]
  const owner={bins,panes,parked:[0,0,0,0,0],receivers:bins.map(()=>[])}
  const display=fleet(owner,{at:({x})=>x>=10?cover:open})
  const f=new Film(0,1),s=new Winter(0,glaze)
  bins[0].count=1;owner.receivers[0][0]=id
  display.update(f,s)
  assert.equal(panes[0].geometry.attributes.swRide,bins[0].geometry.attributes.swRide)
  id.makeTranslation(12,0,0)
  f.set(1000,0);s.set(1000,warm);display.update(f,s)
  close(bins[0].geometry.attributes.swRide.getY(0),1)
  bins[0].count=0;bins[4].count=2;owner.receivers[4]=[other,id];owner.parked[4]=2
  f.set(301000,0);s.set(301000,warm);display.update(f,s)
  close(bins[4].geometry.attributes.swRide.getY(0),-1)
  close(bins[4].geometry.attributes.swRide.getY(1),.5)
  f.set(601000,0);s.set(601000,warm);display.update(f,s)
  close(bins[4].geometry.attributes.swRide.getY(1),-1)
  for(const mesh of [...bins,...panes])mesh.geometry.dispose()
})


test('field pins hide supply without painting a new weather history',t=>{
  const clock=createClock(epoch)
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Clear'))
  const ctrl=new AbortController()
  const layer=install(env,ground,()=>[],ctrl.signal,()=>clock.now().instant,async()=>{})
  t.after(()=>{ctrl.abort();layer.stop();env.stop();clock.stop()})
  const p={...plaza,enclosure:open}
  env.replacePins('storm',{precipitation:'snow',rateMmH:4,celsius:-3})
  env.replacePins('hidden',{snowDepthM:0})
  clock.step(300);env.refresh()
  close(layer.service.sample(p).snowDepthM,0)
  env.clearPins('hidden')
  close(layer.service.sample(p).snowDepthM,.025)
  env.replacePins('storm',{precipitation:'rain',rateMmH:4,celsius:7})
  env.replacePins('hidden',{wetness:0})
  clock.step(60);env.refresh()
  close(layer.service.sample(p).wetness,0)
  env.clearPins('hidden')
  close(layer.service.sample(p).wetness,1)
})

test('specialist channels compose with corrections and recover from a malformed depth',t=>{
  const env=sandbox(epoch,{sky:'Clear'}),ctrl=new AbortController()
  env.supply(plaza.surface,open)
  const layer=install(env,ground,()=>[],ctrl.signal,()=>epoch,async()=>{})
  t.after(()=>{ctrl.abort();layer.stop();env.stop()})
  const s=layer.service,events=[]
  const frost=s.contribute('rime','frost',hit=>hit.frost+.7)
  const glaze=s.contribute('glaze','ice',()=>.8)
  const bad=s.contribute('bad-depth','snowDepthM',()=>NaN)
  const sample=s.sample(plaza)
  close(sample.ice,.8);close(sample.frost,.7);close(sample.snowDepthM,0)
  assert.equal(sample.provenance.ice,'glaze')
  assert.equal(layer.failures.size,1)
  assert.deepEqual(layer.contacts.get(plaza.surface),{frost:.7,ice:.8})
  bad();bad()
  const good=s.contribute('drift','snowDepthM',()=>.04)
  s.subscribe('test',e=>events.push(e))
  s.correct([{surface:plaza.surface,values:{ice:0}}])
  assert.equal(events.length,1)
  assert.deepEqual(events[0].bounds,[165,-371.5,165.5,-371])
  assert.deepEqual(events[0].changed,['ice'])
  close(s.sample(plaza).ice,0)
  close(s.sample(plaza).snowDepthM,.04)
  s.correct([{surface:plaza.surface,values:null}])
  close(s.sample(plaza).ice,.8)
  for(const stop of [glaze,good,frost])stop()
  assert.equal(layer.contacts.size,0)
  close(s.sample(plaza).frost,0)
  assert.equal(s.sample({...plaza,surface:'car/92'}),null)
})


test('travelling body keeps the same local film when its shared material enters cover',async()=>{
  const {Mesh,Group,Scene,BoxGeometry,MeshStandardMaterial}=await import('three')
  const {travel,movingParts}=await import('./vehicles.ts')
  const {SurfaceStage}=await import('./shader.ts')
  const {Film}=await import('./film.ts')
  const stage=new SurfaceStage(),body=new Group(),scene=new Scene()
  const mesh=new Mesh(new BoxGeometry(),new MeshStandardMaterial())
  body.add(mesh);scene.add(body);travel(body,0,3.3,0)
  const path=movingParts(stage,{at:p=>p.x>10?cover:open})
  const film=new Film(0,1),ice=new Winter(0,glaze),u=stage.uniforms
  try{
    body.position.x=4
    stage.discover(scene);path.update(film,ice)
    assert.equal(u.swMoving.value,0)
    body.position.x=12;film.set(1000,0);ice.set(1000,warm)
    path.update(film,ice)
    assert.equal(u.swMoving.value,1)
    assert.deepEqual([...u.swMotion.value.slice(0,7)],[12,0,0,0,1,1,0])
    film.set(301000,0);ice.set(301000,warm)
    path.update(film,ice)
    close(u.swMotion.value[5],.5)
    path.clear()
    assert.equal(u.swMoving.value,0)
  }finally{stage.release();mesh.material.dispose();mesh.geometry.dispose()}
})

