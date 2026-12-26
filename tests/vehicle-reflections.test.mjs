import test from 'node:test'
import assert from 'node:assert/strict'
import {Motors} from '../src/motors.ts'

function street(){
  const scene={},renderer={shadowMap:{autoUpdate:true}}
  const captures=[]
  const motors=Object.assign(Object.create(Motors.prototype),{
    group:{visible:true},moved:true,reflected:'',sky:{position:{},update(r,s){
      assert.equal(r,renderer)
      assert.equal(s,scene)
      assert.equal(motors.group.visible,false)
      assert.equal(renderer.shadowMap.autoUpdate,false)
      captures.push(air.reflectionKey)
    }}
  })
  const air={reflectionPass(origin,run){assert.equal(origin,motors.sky.position);run()}}
  function draw(instant,overrides={}){
    const a=instant*7.3e-8
    const sky=air.vehicleSky={instant,state:'clear',cloud:.4,visibility:4000,sun:[Math.sin(a),Math.cos(a),0],
      moon:[Math.cos(a),0,Math.sin(a)],phase:.5+a/100,...overrides}
    air.reflectionKey=[sky.state,sky.cloud,sky.visibility,...sky.sun,...sky.moon,sky.phase].join('/')
    motors.reflect(renderer,scene,air)
    assert.equal(motors.group.visible,true)
    assert.equal(renderer.shadowMap.autoUpdate,true)
    return captures.length
  }
  return {draw,motors,air,captures}
}

test('normal clock drift reuses all six faces against the last complete capture',()=>{
  const {draw,captures}=street()
  for(let frame=0;frame<600;frame++)draw(frame*1000/60)
  assert.equal(captures.length,10)
  assert.equal(draw(10000),11)
  assert.equal(draw(10000),11)
  assert.equal(draw(10001),11)
  assert.equal(draw(9999),12)
  assert.equal(draw(900000),13)
})

test('movement, weather, provider changes, flash and a jump in either orbit refresh immediately',()=>{
  const {draw,motors}=street()
  assert.equal(draw(0),1)
  assert.equal(draw(10),1)
  motors.moved=true
  assert.equal(draw(10),2)
  let n=2
  for(const state of ['rain','cloud','layer','flash','recovery'])assert.equal(draw(10,{state}),++n)
  for(const change of [{sun:[1,0,0]},{moon:[0,0,1]},{phase:.7}]){
    assert.equal(draw(20),++n)
    assert.equal(draw(21,change),++n)
  }
})

test('a weather front accumulates drift from the captured sky and a paused edit is immediate',()=>{
  const {draw}=street()
  assert.equal(draw(0),1)
  for(let i=1;i<20;i++)assert.equal(draw(i*30,{cloud:.4+i*.000009,visibility:4000+i*.05}),1)
  assert.equal(draw(600,{cloud:.40018,visibility:4001.1}),2)
  assert.equal(draw(610,{cloud:.40039,visibility:4001.1}),3)
  assert.equal(draw(610,{cloud:.4004,visibility:4001.1}),4)
  assert.equal(draw(620,{cloud:.4004,visibility:2000}),5)
  assert.equal(draw(630,{cloud:.4004,visibility:2000.6}),6)
  assert.equal(draw(640,{cloud:1,visibility:2000.6}),7)
})

test('a failed reflection restores the scene and retries the next draw',()=>{
  const {draw,motors}=street()
  draw(0)
  const update=motors.sky.update
  motors.sky.update=()=>{throw Error('interrupted')}
  assert.throws(()=>draw(1160),/interrupted/)
  assert.equal(motors.group.visible,true)
  motors.sky.update=update
  assert.equal(draw(1161),2)
  assert.equal(draw(1162),2)
})
