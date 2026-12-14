import test from 'node:test'
import assert from 'node:assert/strict'
import {sectorDoors} from '../tools/survey/eng-doors.mjs'
import {arrowBands} from '../tools/survey/annotations.mjs'

const axis=[1,0,0]
test('A V on a stair is an arrow only with both filled wings and its own aligned shaft',()=>{
  const head=[0,-.19,-.143,0,0,-.19,.143]
  const wings=[[0,0,-.19,-.143,.057],[0,0,-.19,.143,.057]]
  const shaft=[0,-2.99,0,0,0]
  const bands=(lines,slants=wings)=>arrowBands({vectors:lines},axis,slants).size
  assert.equal(bands([head,shaft]),2)
  assert.equal(bands([head]),0)
  assert.equal(bands([head,shaft],[wings[0]]),0)
  assert.equal(bands([head,[0,-.1,1.2,0,0]]),0)
})
test('A short sector still requires a diagonal leaf, consistent hinge and a circular swing',()=>{
  const sweep=[0,...Array.from({length:9},(_,k)=>Math.PI*k/36.927).flatMap(a=>[.924*Math.cos(a),.924*Math.sin(a)])]
  const leaf=[0,0,0,.664,.664]
  const predict=(a,l,allow=true)=>sectorDoors({vectors:[a,l]},axis,[],allow)
  assert.deepEqual(predict(sweep,leaf),[[.46,0,0,.94,1,-1]])
  assert.deepEqual(predict(sweep,leaf,false),[])
  assert.deepEqual(predict(sweep,[0,0,0,.772,.506]),[])
  assert.deepEqual(predict(sweep.map((x,i)=>i===6?x+.22:x),leaf),[])
})
