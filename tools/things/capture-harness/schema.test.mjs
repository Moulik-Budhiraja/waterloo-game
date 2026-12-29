import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {prime} from '../../../src/things/capture-harness/browser.mjs'
import assert from 'node:assert/strict'
import {validate,select,parse} from './schema.mjs'
import feature,{registerCapture} from '../../../src/things/capture-harness/thing.ts'
const quad=select('design/specs/capture-harness.md','quad')
test('strict cases, ranges, sorted boundaries and decoded keys',()=>{
 assert.deepEqual(validate(quad),quad)
 assert.throws(()=>parse('{"id":"quad","\\u0069d":"two"}'),/duplicate/)
 for(const patch of [{ticks:3},{extra:true},{seed:2**32},{viewport:[321,400]},{pose:[1e7,0,0,0]},
  {sky:'storm'},{wait:['game']},{stills:[0,0]},{stills:[61]},{fixtures:{bad:Infinity}},
  {cameras:[quad.cameras[0],quad.cameras[0]]},{cameras:[{...quad.cameras[0],at:[0,0,0]}]}]){
  assert.throws(()=>validate({...quad,...patch}),/quad invalid/)
 }
 assert.equal(validate({...quad,pose:[0,0,Math.PI,1.22]}).pose[2],-Math.PI)
})
test('Toronto gaps, offsets and repeated minutes',()=>{
 for(const when of ['2026-03-08T02:30:00-05:00','2026-10-06T13:00:00-05:00','2026-02-30T11:00:00-05:00'])
  assert.throws(()=>validate({...quad,when}),/when/)
 for(const offset of ['04','05']){
  const when='2026-11-01T01:30:00-'+offset+':00'
  assert.equal(validate({...quad,when}).when,when)
 }
})
test('transition validation includes the last input and all device contacts',()=>{
 for(const inputs of [[[60,'clear']],[[0,'up','KeyW']],[[0,'down','Space']],[[0,'touchMove',0,2,3]],[[0,'buttonDown',1,960,0]],[[0,'down','Space'],[1,'down','Space']],[[1,'clear'],[0,'clear']]])
  assert.throws(()=>validate({...quad,inputs}),/inputs/)
 validate({...quad,inputs:[[0,'touchStart',0,0,0],[1,'touchCancel',0,0,0],[2,'down','Space'],[2,'up','Space'],[3,'buttonDown',2,4,4],[4,'clear']]})
})
test('QA adapters check readback, dispose in reverse after failure and leave ordinary play alone',async()=>{
 globalThis.location={hostname:'localhost',search:'?qa'}
 globalThis.window={}
 assert.deepEqual(feature.setup({}),{})
 window.__take={}
 const calls=[]
 let stop
 feature.setup({onCleanup(fn){stop=fn}})
 registerCapture('z',{prepare(){throw Error('failed')},dispose(){calls.push('stop z')}})
 registerCapture('a',{prepare(x,seed){calls.push(seed);return x},observe(){return {x:Infinity}},dispose(){calls.push('stop a')}})
 assert.throws(()=>registerCapture('a',{}),/duplicate/)
 await assert.rejects(window.capture.prepare({z:{},a:{}},17),/failed/)
 await assert.rejects(window.capture.ready(['z/missing']),/Missing/)
 assert.throws(()=>window.capture.observe(0),/Invalid capture observation for a at x/)
 stop()
 assert.deepEqual(calls,[17,'stop a','stop z'])
 assert.equal(window.capture,undefined)
})
test('camera tracks include the final boundary and qualify moving targets',()=>{
 const court=select('design/specs/capture-harness.md','court')
 const follow=court.cameras[2]
 follow.target='people/jane'
 follow.track=[[0,Math.PI,Math.PI/2],[60,0,-Math.PI/2]]
 assert.equal(validate(court).cameras.find(v=>v.id==='rail').track[0][1],-Math.PI)
 for(const patch of [{target:'jane'},{target:'people/a/b'},{offset:[1,2]},{at:[0,0,0]},
  {track:[[60,0,0],[60,1,0]]},{track:[[61,0,0]]},{track:[[0,0,1.58]]},{track:null}]){
  assert.throws(()=>validate({...court,cameras:[{...follow,...patch}]}),/cameras/)
 }
 assert.throws(()=>validate({...court,cameras:[{...court.cameras[0],track:[]}]}),/track/)
 assert.throws(()=>validate({...court,video:1}),/video/)
})

test('compare serialized snapshots at trace precision and report the first differing sample',async()=>{
 const {difference}=await import('./compare.mjs')
 assert.equal(difference([7.579999999999991],[7.58],'initial'),undefined)
 assert.equal(difference({x:1},{x:1.000001},'start').field,'start.x')
 assert.deepEqual(difference({close:{rgba:'a'}},{close:{rgba:'b'}},'cameras'),
  {field:'cameras.close.rgba',expected:'a',actual:'b'})
})

test('the same capture starts with the same rainfall history even before fixtures are prepared',()=>{
 const key='waterloo.thing.1.weather-system'
 function weather(seed,fixture,saved){
  const values=new Map()
  if(saved)values.set(key,saved)
  const localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
  const window={fetch(){},addEventListener(){}}
  runInNewContext('('+prime+')(c)',{window,localStorage,document:{addEventListener(){}},performance:{},Event:class {},
    c:{...quad,sky:'Rain',seed,fixtures:{'weather-system':fixture}}})
  assert.equal(window.__take.seed,seed)
  assert.equal(JSON.parse(values.get('waterloo.atmosphere.v1')).sky,'Rain')
  return values.get(key)
 }
 const arts=weather(138)
 assert.deepEqual(JSON.parse(arts),{version:1,data:{model:1,seed:138}})
 assert.equal(weather(138,{}),arts)
 assert.deepEqual(JSON.parse(weather(138,{seed:0})),{version:1,data:{model:1,seed:0}})
 assert.equal(weather(0xffffffff,undefined,arts),arts)
})

test('capture waits for rooms and then the lighting worker before recording the next boundary',async()=>{
 const window={fetch(){},addEventListener(){}}
 const document={addEventListener(){},fonts:{ready:Promise.resolve()}}
 const live=new Map()
 runInNewContext('('+prime+')(quad)',{window,document,quad,performance:{},Event:class {},
   localStorage:{getItem(){return null},setItem(){}},walk:{rooms:{live},terrain:{pending:new Map()}}})
 await window.__take.drain()
 const room=Promise.withResolvers(),layer=Promise.withResolvers(),worker=Promise.withResolvers()
 live.set('shop',{ready:room.promise})
 live.set('floor',{layers:[{ready:layer.promise}]})
 let started=false,finished=false
 window.ambientQA={drain(){started=true;return worker.promise}}
 const frame=window.__take.drain().then(()=>{finished=true})
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(started,false)
 room.resolve()
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(started,false)
 layer.resolve()
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(started,true)
 assert.equal(finished,false)
 worker.resolve()
 await frame
 assert.equal(finished,true)
 window.ambientQA.drain=async()=>{throw Error('worker failed')}
 await assert.rejects(window.__take.drain(),/worker failed/)
})
