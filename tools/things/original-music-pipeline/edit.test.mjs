import test from 'node:test'
import assert from 'node:assert/strict'
import {session,scenarios,control} from './controls.mjs'
import {edit,grid,quarter,level} from './edit.mjs'

for(const name of scenarios.filter(n=>n!=='loops'))test('mastering '+name,()=>control(name))

test('absolute quarters, inclusive tempo endpoints and fractional positions',()=>{
  assert.deepEqual([30000,120000,300000].map(t=>quarter(0,1,t)),[96000,24000,9600])
  assert.equal(quarter(137,32,123000),749405)
})
test('musical anchors cannot silently drift or launch at end',()=>{
  const {timeline:g}=session()
  grid(g)
  assert.throws(()=>grid({...g,entries:[g.end]}),/markers/)
  assert.throws(()=>grid({...g,bars:[0,48000,96000]}),/bar phase/)
  g.beats[5]++
  assert.throws(()=>grid(g),/constant beat/)
  g.sections[0].performed=true
  grid(g)
})
test('free-time linear edit requires a reason and no quantised entries',()=>{
  const g={end:48000,tempo:90000,downbeat:null,beats:[],bars:[],loops:[],entries:[],exits:[48000],
    sections:[{id:'free',start:0,end:48000,free:true}]}
  assert.throws(()=>grid(g),/reason/)
  g.linearReason='natural decay'
  grid(g)
  assert.throws(()=>grid({...g,entries:[1]}),/free time/)
})
test('nonfinite isolated readings are failures',()=>{
  assert.throws(()=>level('music',{dbtp:NaN,lufs:-35},true),/peak/)
})


test('backing cannot include a mock voice or silently change its print',()=>{
  const s=session()
  s.backing.parts.push('voice')
  assert.throws(()=>edit(s),/vocal-free/)
  s.backing.parts.pop()
  s.backing.digest='stale'
  assert.throws(()=>edit(s),/backing digest/)
})
test('a caption cannot follow an instrumental part',()=>{
  const s=session()
  s.captions.clean.push({stem:'keys',text:'unvoiced',start:0,end:96000})
  assert.throws(()=>edit(s),/captions/)
})
test('explicit cut cannot use a clean alias or an unsigned alternate',()=>{
  const s=session()
  s.stems[1].clean[0][96001]=0
  assert.throws(()=>edit(s),/alternate/)
  s.replacements=[]
  s.cleanAlias=true
  assert.throws(()=>edit(s),/clean policy/)
})
