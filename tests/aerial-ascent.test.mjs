import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {Aerial} from '../src/aerial.ts'

async function takeoff(t,y=2){
  const body={classList:{add(){},remove(){}},style:{setProperty(){},removeProperty(){}}}
  globalThis.document={body,createElement:()=>({})}
  let now=0
  globalThis.requestAnimationFrame=draw=>queueMicrotask(()=>draw(now+=50))
  t.after(()=>{delete globalThis.requestAnimationFrame;delete globalThis.document})
  const holds=[]
  t.mock.method(globalThis,'setTimeout',(fn,ms)=>{holds.push(ms);queueMicrotask(fn)})
  const camera=new PerspectiveCamera(65,.65)
  camera.position.y=y
  const from={x:0,y,z:0,yaw:0},to={x:225,z:0,yaw:1}
  const data={areas:[],streets:[],trees:[],blocks:[]}
  const sheet=await Aerial.stream(camera,from,to,false,{},true,async()=>data,false,()=>{})
  const pixels=Promise.withResolvers(),started=Promise.withResolvers()
  const controller=new AbortController(),frames=[]
  t.after(()=>sheet.dispose())
  sheet.paint=()=>{started.resolve();return pixels.promise}
  const renderer={getDrawingBufferSize:v=>v.set(390,844),capabilities:{maxSamples:4}}
  const flight=sheet.fly(renderer,camera,from,to,0,false,()=>{},async()=>{camera.position.set(to.x,y,to.z)},
    ()=>{},undefined,undefined,controller.signal,undefined,{
      compose(mix,time){frames.push({mix,time,y:camera.position.y})}
    })
  await started.promise
  await new Promise(setImmediate)
  return {flight,frames,holds,pixels,controller}
}

test('takeoff shows the ground while loading and waits before the first overlap',async t=>{
  const {flight,frames,holds,pixels}=await takeoff(t)
  assert.equal(frames.at(-1).y,74)
  assert.ok(frames.every(f=>f.mix===0))
  assert.deepEqual(holds,[640,640])
  pixels.resolve()
  await flight
  assert.ok(frames.some(f=>f.mix>0&&f.mix<1))
  assert.ok(frames.some(f=>f.mix===1))
  assert.equal(frames.at(-1).mix,0)
  assert.equal(frames.at(-1).y,2)
  assert.deepEqual(holds,[640,640,720,820,720,640])
})

test('a high departure waits for the overview before moving and propagates paint failures',async t=>{
  const {flight,frames,pixels}=await takeoff(t,140)
  assert.equal(frames.length,0)
  pixels.reject(Error('missing sheet'))
  await assert.rejects(flight,/missing sheet/)
  assert.equal(frames.length,0)
})

test('cancelling during ground-only takeoff cannot present a late sheet',async t=>{
  const {flight,frames,pixels,controller}=await takeoff(t)
  controller.abort()
  pixels.resolve()
  await assert.rejects(flight,{name:'AbortError'})
  assert.ok(frames.every(f=>f.mix===0))
})

test('a loading error during the first hold stops before the first blended frame',async t=>{
  const {flight,frames,pixels}=await takeoff(t)
  pixels.reject(Error('late paint error'))
  await assert.rejects(flight,/late paint error/)
  assert.ok(frames.every(f=>f.mix===0))
})
