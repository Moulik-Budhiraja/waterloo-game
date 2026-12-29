import assert from 'node:assert/strict'
import test from 'node:test'
import {catalogSource} from '../tools/things/feature-modules/catalog.mjs'
import {demand,pad} from '../src/things/locomotion-gaits/drive.ts'

test('normal play has no stamina gate, training meter or winded voice',()=>{
 assert.doesNotMatch(catalogSource(),/sprint-and-stamina/)
})

test('holding Shift and holding the touch stick at the rim both request full sprint',()=>{
 const [right,forward]=pad(0,-1)
 for(const source of ['keyboard','touch']){
  const movement=demand({source,forward,right,run:true,explicit:source==='keyboard'})
  assert.equal(movement.speed,7)
  assert.equal(movement.sprint,true)
 }
})
