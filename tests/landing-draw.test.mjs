import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,WebGLRenderTarget} from 'three'
import {Lens} from '../src/lens.ts'

function flight(){
  const scene=new Scene(),camera=new PerspectiveCamera(),overhead=new WebGLRenderTarget()
  const events=[]
  let target=overhead
  const renderer={
    capabilities:{maxSamples:4},info:{},
    getRenderTarget:()=>target,
    setRenderTarget(next){target=next},
    compileAsync(s,c){
      assert.equal(s,scene)
      assert.equal(c,camera)
      assert.equal(target,overhead)
      events.push('compile')
      return Promise.resolve().then(()=>events.push('ready'))
    }
  }
  const lens=new Lens(renderer,true,{value:0})
  function draw(){
    assert.equal(target,lens.screen)
    events.push('draw')
  }
  return {lens,renderer,scene,camera,overhead,events,land:(fn=draw)=>lens.warmLanding(renderer,scene,camera,fn)}
}

test('the lit landing draw warms the visible scene without compiling the whole district again',async()=>{
  const {land,renderer,overhead,events}=flight()
  await land()
  assert.deepEqual(events,['draw'])
  assert.equal(renderer.getRenderTarget(),overhead)
})

test('a direct canvas view still waits for its own shader programs',async()=>{
  const {lens,land,events}=flight()
  lens.enabled=false
  await land()
  assert.deepEqual(events,['draw','compile','ready'])
})

test('a failed landing restores the overhead target and propagates the error',async()=>{
  const {lens,land,renderer,overhead,events}=flight()
  lens.enabled=false
  await assert.rejects(land(()=>{throw Error('lost terrain')}),/lost terrain/)
  assert.equal(renderer.getRenderTarget(),overhead)
  assert.deepEqual(events,[])
})

test('prepare just the nearby model using the street lights and correct render target',()=>{
  for(const enabled of [true,false]){
    const {lens,renderer,scene,camera,overhead}=flight(),model=new Scene()
    lens.enabled=enabled
    const calls=[]
    renderer.getContext=()=>({isContextLost:()=>false})
    renderer.extensions={has:name=>name==='KHR_parallel_shader_compile'}
    renderer.compile=(...args)=>calls.push([renderer.getRenderTarget(),...args])
    lens.prepareModel(renderer,scene,camera,model)
    assert.deepEqual(calls,[[enabled?lens.screen:null,model,camera,scene]])
    assert.equal(renderer.getRenderTarget(),overhead)
    renderer.compile=()=>{throw Error('bad material')}
    assert.throws(()=>lens.prepareModel(renderer,scene,camera,model),/bad material/)
    assert.equal(renderer.getRenderTarget(),overhead)
    renderer.extensions.has=()=>false
    lens.prepareModel(renderer,scene,camera,model)
    renderer.extensions.has=()=>true
    renderer.getContext=()=>({isContextLost:()=>true})
    lens.prepareModel(renderer,scene,camera,model)
    assert.equal(renderer.getRenderTarget(),overhead)
  }
})

test('the loader can finish the queued model before its first visible draw',()=>{
  const {lens,renderer,scene,camera,overhead,events}=flight()
  const model=new Scene(),active={},retired={}
  let lost=false
  renderer.getContext=()=>({isContextLost:()=>lost})
  renderer.extensions={has:name=>name==='KHR_parallel_shader_compile'}
  renderer.compile=(o,c,s)=>{
    assert.equal(o,model)
    assert.equal(c,camera)
    assert.equal(s,scene)
    assert.equal(renderer.getRenderTarget(),lens.screen)
    events.push('link')
    return new Set([active,retired])
  }
  const currentProgram={getUniforms(){events.push('inspect')}}
  renderer.properties={get:m=>m===active?{currentProgram}:{}}
  const finish=lens.prepareModel(renderer,scene,camera,model)
  assert.equal(renderer.getRenderTarget(),overhead)
  assert.deepEqual(events,['link'])
  finish()
  assert.deepEqual(events,['link','inspect'])
  const interrupted=lens.prepareModel(renderer,scene,camera,model)
  lost=true
  interrupted()
  assert.equal(renderer.getRenderTarget(),overhead)
  assert.deepEqual(events,['link','inspect','link'])
})
