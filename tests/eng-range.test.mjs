import test from 'node:test'
import assert from 'node:assert/strict'
import {exteriorRange} from '../src/layout.ts'
import {plan} from './world.mjs'

test('Every building stays in full detail near its entrances, including those sharing distant coordinate origins',()=>{
  for(const l of plan.layouts){
    for(const points of [l.b.p,l.b.survey||[]]){
      for(const [x,z] of points)assert.equal(exteriorRange(l,x,z),0)
    }
    for(const {x,z} of [...l.doors,...l.outlets||[]])
      assert.ok(exteriorRange(l,x,z)<1,l.b.ref||l.b.id)
  }
  const l={b:{p:[[20,40],[20,90],[55,90],[55,40]],survey:[[20,120],[55,120]]},origin:[720,340]}
  assert.equal(exteriorRange(l,17,124),5)
  assert.equal(exteriorRange(l,56,72),1)
  assert.equal(exteriorRange(l,900,98),845)
})
