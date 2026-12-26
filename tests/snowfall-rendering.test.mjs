import test from 'node:test'
import assert from 'node:assert/strict'
import {field,probe,publish} from '../src/things/snowfall-rendering/index.ts'
import {random} from '../src/geo.ts'
import {falling} from '../src/things/wind-field/transport.ts'
import {bind} from '../src/things/snowfall-rendering/bind.ts'
import {Mesh,ShaderMaterial,InstancedBufferGeometry} from 'three'

const near=(x,y,t=1e-6)=>assert(Math.abs(x-y)<t,x+' != '+y)
test('dry, wet, mixed, fine and trace profiles use the physical rate and gain once',()=>{
  const dry=probe(),wet=probe({temperature:-1,rate:4})
  near(dry.S,.375);near(dry.A,.515);near(dry.alpha,.32445);near(dry.radius,.0133)
  near(wet.S,.888);near(wet.A,1);near(wet.alpha,.63);near(wet.radius,.0238)
  assert.equal(probe({index:2325}).alpha,0)
  for(const gain of [0,.5,1])near(probe({gain,rate:1}).A,.686*gain)
  near(probe({gain:.01,rate:.01}).A,.0041)
  for(const [i,weight] of [1,.5,0].entries()){
    const p=probe({index:10461+i,rate:2.125,temperature:-2.5,speed:7.5})
    near(p.M,10462.5);near(p.weight,weight);near(p.radius,.014175)
    assert.deepEqual([p.dry,p.wet,p.fine],[.25,.25,.5])
  }
  for(const family of ['icePellets','mixed','freezingRain','hail','rain','drizzle'])near(probe({family,rate:1}).alpha,0)
  near(probe({rate:0,snowDepthM:.05}).alpha,0)
  near(probe({rate:1000,speed:25,temperature:70}).radius,.0098)
  assert.equal(field('snow',1,0).active,true)
  assert.equal(field('snow',1,0).M,0)
})
test('wraps, depth, glass, doorway, map loss and exact equality',()=>{
  assert.deepEqual(probe({position:[21.5,15,21.5]}).wrapped,[-21.5,-8,-21.5])
  for(const y of [-7.25,14.25])near(probe({position:[0,y,-5]}).vertical,.5)
  for(const d of [1.4,17.5])near(probe({position:[0,0,-d]}).alpha,.32445/2)
  for(const [i,y] of [112,136,160].entries())near(probe({position:[0,y,-10],eye:[0,y,0]}).alpha,.32445*(1-.5*i))
  for(const exposure of ['covered','inside'])near(probe({exposure}).alpha,0)
  near(probe({exposure:'unknown',map:false}).alpha,0)
  near(probe({roof:-.05}).alpha,.32445)
  near(probe({roof:-.049}).alpha,0)
  near(probe({exposure:'open',position:[0,3,-10],roof:2}).alpha,.32445)
  for(const input of [{rate:NaN},{seed:[0,0,0,Infinity]},{time:NaN},{gain:1.01},{speed:26},{index:18600},{eye:[]}])
    assert.throws(()=>probe(input),RangeError)
})
test('wind owner supplies hidden seed zero and repeated phase at 500 ms',()=>{
  const rng=random(41210071),seeds=Float32Array.from({length:38*4},()=>rng())
  const run=falling(seeds)
  const frame={steady:true,still:true,m:0,east:0,south:0,gain:()=>1}
  const step=time=>{run.advance({time,frame,snow:true,x:46,y:8,z:44});return run.receipt(0).point}
  const a=step(0),b=step(.5)
  assert.deepEqual(b,step(.5))
  const c=step(1)
  near(a.x,47.788510);near(a.y,2.305203);near(a.z,35.309226)
  near(c.x-a.x,-.463016);near(c.y-a.y,-.720916);near(c.z-a.z,.376366)
})
test('effective edges, owner ordering, removal, local overrides and stale handles',()=>{
  let revision=0,rateMmH=0,notify
  const env={current:()=>({revision,rateMmH,precipitation:'snow',origins:{}}),
    at:({exposure})=>({...env.current(),exposure})}
  const weather={current:()=>({natural:{}}),subscribe(_,fn){notify=fn;return ()=>{notify=null}}}
  const {service:s,stop}=publish(env,weather,{sample:()=>({wind:[1,2]})},()=>true)
  const seen=[]
  let remove
  s.subscribe('error',()=>{remove();throw Error()})
  remove=s.subscribe('removed',()=>seen.push('bad'))
  const off=['weather-transitions','snow-cover-accumulation','event-first-snow'].map(id=>
    s.subscribe(id,(old,next)=>seen.push([id,old.active,next.active])))
  assert.equal(s.current(),s.current())
  assert(Object.isFrozen(s.current()))
  rateMmH=.25;revision++;notify();notify()
  assert.equal(s.at({exposure:'inside'}).rateMmH,0)
  assert.equal(s.at({exposure:'unknown'}).reach,null)
  assert.equal(s.at({exposure:'open'}).reach,true)
  rateMmH=0;revision++;notify()
  for(const fn of off){fn();fn()}
  rateMmH=.25;revision++;notify()
  assert.equal(seen.length,6)
  assert.equal(seen.filter(x=>x[2]).length,3)
  stop();stop()
  assert.throws(s.current,{name:'AbortError'})
  assert.equal(notify,null)
})
test('one reversible variant retains mobile rain, suppresses zero and flight, restores hooks',()=>{
  const m=new ShaderMaterial({vertexShader:'// snowfall:vertex',fragmentShader:'// snowfall:fragment',
    uniforms:{snowpack:{value:1}}})
  const geometry=new InstancedBufferGeometry()
  geometry.instanceCount=8300
  geometry.attributes={seeds:{count:18600},fallingWind:{}}
  const drops=new Mesh(geometry,m),prior=[m.onBeforeCompile,m.customProgramCacheKey,drops.onBeforeRender,drops.onAfterRender]
  let precipitation='snow',M=18600
  const b=bind({drops},{live:new Map()},{current:()=>({precipitation})},{current:()=>({M})},1,assert.fail)
  function draw(y){
    drops.onBeforeRender({debug:{}},null,{position:{y}})
    const n=geometry.instanceCount
    drops.onAfterRender()
    assert.equal(geometry.instanceCount,8300)
    return n
  }
  assert.equal(draw(159),18600);assert.equal(draw(160),0)
  M=0;assert.equal(draw(2),0)
  for(precipitation of ['rain','icePellets'])assert.equal(draw(2),8300)
  b.release();b.release()
  assert.deepEqual([m.onBeforeCompile,m.customProgramCacheKey,drops.onBeforeRender,drops.onAfterRender],prior)
})
