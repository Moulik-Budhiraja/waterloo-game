import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {bands} from '../tools/survey/structure.mjs'

test('Repainting a triangular wall fill must preserve the wall, including on a rotated plan',()=>{
  const a=[0,0,1.29,.061,.061,.061],b=[0,0,1.371,0,1.29,.061]
  const reversed=[.061,.061,1.29,.061,0,0]
  for(const quarter of [-1,0,1]){
    const extract=walls=>bands({walls,vectors:[]},[1,0,0,quarter])
    const ref=extract([a,b])
    assert.equal(ref.rect.length+ref.slants.length,1)
    assert.deepEqual(extract([a,a,b,b]),ref)
    assert.deepEqual(extract([a,reversed,b]),ref)
  }
})

test('Compiled oblique walls do not turn narrow bands into metre-wide obstructions',()=>{
  const plans=JSON.parse(readFileSync('public/assets/assembly.json'))
  let count=0
  for(const [key,[,,runs=[]]] of Object.entries(plans)){
    for(let i=0;i<runs.length;i+=5){
      const [x,z,u,v,w]=runs.slice(i,i+5)
      assert.ok(w<=64||w<=2*Math.hypot(x-u,z-v),key+' at '+[x,z])
      count++
    }
  }
  assert.ok(count>1000)
})
