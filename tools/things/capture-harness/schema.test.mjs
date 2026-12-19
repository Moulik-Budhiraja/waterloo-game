import {test} from 'node:test'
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
 assert.throws(()=>window.capture.observe(0),/Invalid/)
 stop()
 assert.deepEqual(calls,[17,'stop a','stop z'])
 assert.equal(window.capture,undefined)
})
