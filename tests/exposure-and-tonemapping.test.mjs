import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Lens} from '../src/lens.ts'
import {bind} from '../src/things/exposure-and-tonemapping/binding.ts'
import {publisher,illumination,validate} from '../src/things/exposure-and-tonemapping/index.ts'
import {expected,adapt} from '../tools/things/exposure-and-tonemapping/reference.mjs'

const near=(v,n)=>assert(Math.abs(v-n)<1e-10,`${v} vs ${n}`)
test('weighted reference ignores invalid pixels and limits one peripheral change',()=>{
  const field=new Array(576*3).fill(NaN)
  assert.equal(expected(field),null)
  field.fill(.18,408,411)
  near(expected(field)[0],0)
  field.fill(.01125).fill(.72,0,3)
  near(expected(field)[0],-4+6/736)
  field.fill(.72,408,411)
  near(expected(field)[0],-4+18/736)
  near(expected(field)[1],1.5)
  assert.deepEqual(expected(field.fill(16)),[2,-1])
  assert.deepEqual(expected(field.fill(-1)),[-4,1.5])
})
test('measured time constants compose and reverse without overshoot',()=>{
  for(const n of [1,14,28,1000]){
    let E=-1
    for(let i=0;i<n;i++)E=adapt(E,1,14/30/n)
    near(E,.8)
    for(let i=0;i<n;i++)E=adapt(E,-1,7/30/n)
    near(E,-.82)
  }
  near(adapt(undefined,1.25,0),1.25)
  near(adapt(1,-1,0),1)
  near(adapt(1,-1,1e6),-1)
})
test('isolated observers, ordered delivery, scoped handles and idempotent disposal',()=>{
  const p=publisher(),s=p.service,calls=[],data={id:'chase',serial:1}
  assert.equal(s.current('chase'),null)
  const off=s.subscribe('first',()=>{calls.push(1);throw Error('listener fixture')})
  assert.throws(()=>s.subscribe('first',()=>{}))
  s.subscribe('second',()=>calls.push(2))
  const glare=s.bindGlare('sun',()=>{})
  assert.throws(()=>s.bindGlare('more',()=>{}))
  assert.throws(()=>s.subscribe('sun',()=>{}))
  p.publish(data,{},true)
  const old=s.current('chase')
  assert(Object.isFrozen(old)&&Object.isFrozen(old.gpu))
  off();off()
  glare();glare()
  p.publish({...data,id:'other'},{},false)
  assert(old.gpu.texture)
  p.publish({...data,serial:2},{},true)
  assert.throws(()=>old.gpu.texture,{name:'AbortError'})
  assert.deepEqual(calls,[1,2,2])
  p.stop();p.stop()
  assert.throws(()=>s.current('chase'),{name:'AbortError'})
  assert.throws(()=>s.bindGlare('new',()=>{}),{name:'AbortError'})
})
test('stale observer-light samples use actual flash without multiplying the light again',()=>{
  const rgb=[.1,.2,.3],main={instant:23,revision:2,environmentRevision:7,sunRGB:rgb,groundRGB:rgb,skyRGB:rgb,moonRGB:rgb,sun:rgb,flash:.12}
  const eye={x:4,y:2,z:6}
  const clock={current:()=>main,at:p=>({...main,point:p})}
  assert.equal(illumination(clock,true,eye,23,0),main)
  assert.equal(illumination(clock,false,eye,23,0).point,eye)
  clock.at=()=>({...main,revision:1})
  assert.equal(illumination(clock,false,eye,23,.05).flash,.05)
  assert.equal(illumination(clock,true,eye,24,.05).skyRGB,null)
  assert.equal(illumination(undefined,false,eye,23,0).revision,null)
})
test('invalid samples and public inputs fail before mutation',()=>{
  validate({id:'wide',seconds:0,primary:false})
  for(const seconds of [-1,NaN,Infinity])assert.throws(()=>validate({id:'wide',primary:false,seconds}))
  const s=publisher().service
  assert.throws(()=>s.current(NaN))
  assert.throws(()=>s.subscribe('',()=>{}))
})
test('unsupported float targets retain legacy depth, suspend at zero size and release ownership',t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  const passes=[],size=new T.Vector2(960,540)
  const renderer={
    capabilities:{maxSamples:4},getDrawingBufferSize:v=>v.copy(size),
    getContext:()=>({getExtension:()=>null}),info:{reset(){passes.length=0}},
    setRenderTarget(target){passes.push(target)},render(){}
  }
  const lens=new Lens(renderer,false,{value:0}),screen=lens.screen
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const host={lens,renderer,scene},run=bind(host)
  run.resume()
  const other=bind(host)
  assert.throws(()=>other.resume(),/Duplicate/)
  other.stop()
  assert.equal(lens.screen,screen)
  assert.equal(lens.grade.uniforms.zBuffer.value,screen.depthTexture)
  assert.match(run.qa.warning,/EXT_color_buffer_float/)
  lens.draw(renderer,scene,camera)
  assert.deepEqual(passes,[screen,lens.occlusion,null])
  passes.length=0
  size.set(0,0);lens.resize(renderer);lens.draw(renderer,scene,camera)
  assert.equal(passes.length,0)
  size.set(320,240);lens.resize(renderer);lens.draw(renderer,scene,camera)
  assert.equal(warn.mock.callCount(),1)
  assert.equal(screen.width,320)
  assert.deepEqual(passes,[screen,lens.occlusion,null])
  assert.equal(run.service.current('player'),null)
  run.stop();run.stop()
  assert.equal(lens.exposure,undefined)
  assert.throws(()=>run.service.current('player'),{name:'AbortError'})
})
