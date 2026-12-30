import test from 'node:test'
import assert from 'node:assert/strict'
import {hash} from '../material-library/catalog.ts'
import {derive} from '../temperature-and-comfort/air.ts'
import {film} from '../temperature-and-comfort/film.ts'
import {accepts,commit,evaluate,minute,season} from './history.ts'
import {fixture} from './light.ts'

const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' != '+y)
const A={x:49,y:5.57,z:40},B={x:50,y:5.58,z:40}
function run(month=10,changes={}){
  const rise=Date.parse(month===10?'2026-10-06T11:26Z':'2026-07-08T09:50Z')
  let m={rise,instant:rise-minute*60,rows:[],inferred:false,month}
  let w={celsius:month===10?-2:16,wind:[0,0],humidityPct:100,cloud:0,solid:false,
    precipitation:'none',rateMmH:0,light:'split',...changes}
  const step=(minutes,next={})=>commit(m,m.instant+minutes*minute,w={...w,...next})
  step(0)
  const read=(p=A)=>evaluate(m,1,{derive,film},(_,mode)=>fixture(p,mode))
  return {step,read,save:()=>structuredClone(m),restore:value=>{assert.ok(accepts(value));m=structuredClone(value)}}
}
test('Q paired readings use elapsed time, with no observer writes',()=>{
  for(const [month,phase,delay,H] of [[10,'frost',19,270],[7,'dew',25,180]]){
    const {read,step,save}=run(month)
    for(const p of [A,B])close(read(p)[phase],0)
    step(30);close(read()[phase],.5)
    step(30)
    assert.equal(read().contactC,month===10?-5:13)
    assert.equal(read().dewPointC,month===10?-2:16)
    close(read()[phase],1);close(read()[month===10?'dew':'frost'],0)
    step(delay)
    close(read()[phase],1-delay/H);close(read(B)[phase],1-3*delay/H)
    const paused=save();read();step(0);assert.deepEqual(save(),paused)
    step(H/3-delay);close(read()[phase],2/3);close(read(B)[phase],0)
    step(2*H/3);close(read()[phase],0);assert.deepEqual(save().rows,[])
  }
})
test('season, thermal equality, wind and water exclusions',()=>{
  for(const [month,contactC,phase,frost,dew] of [[10,-.01,'frost',1,0],[10,0,'dew',0,0],[7,0,'dew',0,1]]){
    const {step,read}=run(month,{contactC,celsius:3})
    step(60);assert.deepEqual([read().phase,read().frost,read().dew],[phase,frost,dew])
  }
  for(const w of [{humidityPct:0},{cloud:.5},{wind:[5,0]},{E:0},{solid:true},{precipitation:'hail'}]){
    const {step,read}=run(7,w);step(60);close(read().dew,0)
  }
  for(let m=1;m<=12;m++)for(const d of [1,new Date(Date.UTC(2026,m,0)).getUTCDate()]){
    const month=new Date(Date.UTC(2026,m-1,d)).getUTCMonth()+1
    assert.equal(season(month),[5,9].includes(m)?null:[6,7,8].includes(m)?'dew':'frost')
  }
  assert.equal(season(new Date('2028-02-29').getUTCMonth()+1),'frost')
})
test('opaque and glazed geometry, offscreen replay, wash, malformed input',()=>{
  const {step,read,save,restore}=run()
  step(60,{light:'wall'});close(read().L,0)
  step(10,{light:'glass'});close(read().L,.75)
  step(10,{light:1});close(read().L,1)
  const snapshot=save()
  step(10);close(read().frost,205/270)
  const replay=read()
  restore(snapshot);step(10);assert.deepEqual(read(),replay)
  step(0,{precipitation:'rain',rateMmH:4});step(5);close(read().frost,0)
  for(const bad of [null,{...snapshot,instant:NaN},{...snapshot,rows:[null]}, {...snapshot,rows:snapshot.rows.toReversed()}])
    assert.equal(accepts(bad),false)
})
test('partial-minute cover and snow hold existing deposits',()=>{
  const {step,read}=run(10,{E:.5})
  step(30.5,{precipitation:'snow'});step(29.5);close(read().frost,30.5/120)
  step(1,{light:1});close(read().frost,30.5/120-1/270)
})
test('repeatable bead sites on the measured square',()=>{
  const sites=()=>{
    const result=[]
    for(let i=1225;i<1250;i++)for(let j=1000;j<1025;j++)
      if(hash('frost-and-dew',17,0,i,j)/2**32<.2)result.push([i,j])
    return result
  }
  assert.equal(sites().length,151);assert.deepEqual(sites(),sites())
})

test('full field writer bypasses only sparse frost contacts and detaches cleanly',async t=>{
  const {createClock}=await import('../game-clock/index.ts')
  const {createEnvironment}=await import('../environment-state/service.ts')
  const {install}=await import('../surface-weather-layer/service.ts')
  const {outlook,waterlooSun}=await import('../../weather.ts')
  const clock=createClock(1791306000000)
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Clear'))
  const ground={groundAt(){return {normal:[0,1,0],code:1,part:'lawn'}},groundChanged:()=>()=>{},groundReady:async()=>{}}
  const layer=install(env,ground,()=>[],new AbortController().signal,()=>clock.now().instant,async()=>{})
  t.after(()=>{layer.stop();env.stop();clock.stop()})
  const {contribute,sample}=layer.service
  const off=contribute('frost-and-dew','frost',()=>.75,{fullField:true})
  assert.throws(()=>contribute('other','frost',()=>1))
  assert.equal(sample(A).frost,.75);assert.equal(layer.contacts.size,0)
  const unbind=contribute('water','wetness',()=>.4)
  const key=sample(A).key
  assert.deepEqual(layer.contacts.get(key),{wetness:.4})
  off();off();unbind()
  contribute('legacy','frost',()=>.25)
  sample(A);assert.deepEqual(layer.contacts.get(key),{frost:.25})
})

test('resident shelter history survives reload and fresh cover does not recharge it',()=>{
  const {save,step}=run()
  step(30,{E:0});step(30)
  const m=save()
  for(const row of m.rows){
    row.input.cover=(row.input.E===0?'00':'ff').repeat(256)
    delete row.input.E
  }
  assert.equal(accepts(m),true)
  close(evaluate(m,0,{derive,film},()=>0,1).frost,.5)
  m.rows[0].input.cover='ff'
  assert.equal(accepts(m),false)
})
test('scoped finish chains terrain compilation once and restores the original key',async()=>{
  const {Graphics}=await import('../../graphics.ts')
  const {ShaderLib}=await import('three')
  const {finish}=await import('./finish.ts')
  const gfx=new Graphics(),m=gfx.material({})
  gfx.surfaceStage.set({report:assert.fail})
  gfx.finishes.update({pack:{arrays:[null,null]}})
  const original=m.customProgramCacheKey()
  const run=()=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader)
    return shader
  }
  const binding=finish(gfx.surfaceStage)
  assert.notEqual(m.customProgramCacheKey(),original)
  const shader=run()
  assert.equal(shader.fragmentShader.split('vec2 morningField(').length,2)
  assert.ok(shader.fragmentShader.indexOf('swRaw.z=mix')<shader.fragmentShader.indexOf('vec4 swWater=swWeights'))
  assert.equal(shader.uniforms.morningPage.value.image.data.byteLength,8192)
  binding.stop();binding.stop()
  assert.equal(m.customProgramCacheKey(),original)
  assert.doesNotMatch(run().fragmentShader,/morningField/)
  m.dispose()
})
