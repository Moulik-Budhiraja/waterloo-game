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
  return {lens,renderer,overhead,events,land:(fn=draw)=>lens.warmLanding(renderer,scene,camera,fn)}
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
