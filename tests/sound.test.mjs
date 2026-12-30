import test from 'node:test'
import assert from 'node:assert/strict'
import {Camera} from 'three'
import {AudioService} from '../src/things/audio-system/index.ts'
import {Acoustics,floorType,Sound} from '../src/sound.ts'

test('the closest stretch of road or creek determines level and stereo position',()=>{
  const s=new Acoustics({
    streets:[{type:'road',w:10,p:[[0,-90],[0,100]]},{type:'stream',w:4,p:[[-80,40],[51,40]]}],
    areas:[]})
  const near=s.sample(-9,2,0)
  assert.ok(near.road>.14&&near.roadPan>0)
  assert.equal(near.creek,0)
  assert.ok(s.sample(-9,2,Math.PI).roadPan<0)
  assert.equal(s.sample(-80,0,1).road,0)
  assert.ok(s.sample(-80,40,0).creek>.16)
  const shop={ground:true,l:{b:{shop:'Sweet Dreams Teashop'}},patrons:[1,2,3],at(){}}
  const inside=s.sample(-9,2,0,shop)
  const library=s.sample(-9,2,0,{...shop,ground:false,l:{b:{ref:'LIB'}}})
  assert.ok(inside.hall>library.hall*4)
  assert.ok(near.road>inside.road*8)
  assert.ok(inside.road>library.road)
  assert.equal(floorType({surface(){return 1}},0,0),'grass')
  assert.equal(floorType({surface(){return 5}},0,0),'asphalt')
  assert.equal(floorType({},0,0,shop),'tile')
})

test('map travel resumes the destination creek without restarting the café crowd',async t=>{
  const param=()=>({value:1,cancelScheduledValues(){},setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),frequency:param(),Q:param(),pan:param(),connect:n=>n,disconnect(){},start(){},stop(){}})
  const device={currentTime:0,sampleRate:48000,state:'running',async close(){},async resume(){},
    createGain:node,createStereoPanner:node,createConvolver:node,createWaveShaper:node,createBiquadFilter:node,
    createBufferSource:node,createBuffer:(_,n)=>({duration:n/48000,getChannelData:()=>new Float32Array(n)})}
  globalThis.AudioContext=function(){return device}
  globalThis.window={setTimeout,addEventListener(){}}
  globalThis.document={body:{classList:{toggle(){}}},addEventListener(){}}
  t.after(()=>{delete globalThis.AudioContext;delete globalThis.window;delete globalThis.document})
  const sound=new Sound({setAttribute(){}},{streets:[{type:'stream',w:4,p:[[-80,40],[51,40]]}],areas:[]})
  const audio=new AudioService(()=>()=>{})
  t.after(sound.bind(audio))
  sound.assets={core:()=>async()=>device.createBuffer(1,48000),update(){},travel(){}}
  sound.enable(true)
  await sound.engine.ready
  const p={x:0,y:0,z:0,grounded:true,phase:0,elapsed:10},camera=new Camera()
  const cafe={ground:true,l:{b:{shop:'Sweet Dreams Teashop'}},patrons:[1,2,3],at(){}}
  const audible=()=>audio.activeCues().map(q=>q.key).sort()
  sound.tick(p,{},cafe,0,true)
  sound.pose(p,camera)
  assert.deepEqual(audible(),['hall','park'])
  sound.pause(true)
  sound.travel(true,{x:0,z:43})
  device.currentTime+=.2
  p.z=43
  sound.tick(p,{},undefined,0,true)
  sound.pose(p,camera,true)
  sound.pause(false)
  assert.deepEqual(audible(),[])
  sound.travel(false)
  assert.deepEqual(audible(),['creek','park'])
})
