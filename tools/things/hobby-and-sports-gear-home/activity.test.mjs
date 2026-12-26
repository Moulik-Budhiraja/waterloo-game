import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {activities,approach,accepts} from '../../../src/things/hobby-and-sports-gear-home/activity.ts'
import {exercise} from '../../../src/things/hobby-and-sports-gear-home/trials.ts'
import {install} from '../../../src/things/hobby-and-sports-gear-home/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
const f=furniture(new AbortController().signal)
const defs=install(f,JSON.parse(readFileSync('public/assets/things/hobby-and-sports-gear-home/catalogue.json')))
test('approach and quarantine',()=>{
  assert.deepEqual([0,384,385,1770].map(approach),[300,300,301,1383])
  assert.equal(accepts({records:{bad:{}},receipts:{}}),false)
})
test('late provider releases exactly once',async()=>{
  const a=activities(f,createInventory())
  let disposed=0
  const pending=a.load(defs[0],{},Promise.resolve({dispose(){disposed++}}))
  a.stop()
  await assert.rejects(pending,{name:'AbortError'})
  assert.equal(disposed,1)
  assert.equal(a.stats().claims,0)
})
for(const [k,extra] of Object.entries({bag:['block','pane'],rod:['loss','handoff'],guitar:['loss','theft','handoff'],
  skates:['socket','handoff'],keyboard:[],machine:['cut','handoff'],easel:['handoff'],trainer:['break'],mat:['roll'],
  game:['cancel','handoff'],stick:[],bike:['walk']})){
  for(const trial of ['base',...extra,...(['game','keyboard','mat','trainer','easel','machine'].includes(k)?['routine']:[])])test(k+' '+trial,()=>{
    const d=defs.find(d=>d.data.family===k&&(k!=='game'||d.data.variant===(trial==='handoff'?'chess':'trading')))
    for(const [actor,mode] of [['P','E'],['R','routine'],['P','touch'],['R','touch']])
      exercise(defs,d,actor,mode,trial,()=>{})
  })
}
