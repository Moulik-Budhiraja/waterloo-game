import {test} from 'node:test'
import {field} from './field.ts'
import {trials,verify} from './recovery.mjs'
for(const {name,options,commands,ticks} of trials)test(name,async()=>{
 const f=field(options)
 try{
  commands.forEach(f.schedule)
  const states={}
  for(const tick of ticks){
   f.advance(tick)
   if(name==='flight'&&tick===120)await f.stream()
   states[tick]=f.snapshot()
  }
  verify(name,{states,events:f.trace()})
 }finally{f.dispose()}
})

import assert from 'node:assert/strict'
import {accepts,wet} from './aftermath.ts'
test('invalid stock and ambiguous identities protect the save',()=>{
 const piece={id:'["shop/pane",1,1,"rail"]',piece:'rail',material:'wood',revision:1,position:[1,1,1],
  orientation:[0,0,0,1],velocity:[0,0,0],spin:[0,0,0],level:0,sleeping:true}
 const record={parts:[{key:'shop/pane',source:'a',receipt:'hit',generation:1,revision:1,stock:[piece],patches:[]}],
  sequence:0,claims:[],receipts:[]}
 assert.ok(accepts(record))
 for(const invalid of [{revision:2},{orientation:[0,0,0,2]},{position:[0,NaN,0]},{piece:'hinge'}]){
  record.parts[0].stock=[{...piece,...invalid}]
  assert.equal(accepts(record),false)
 }
 record.parts[0].stock=[piece,piece]
 assert.equal(accepts(record),false)
})
test('pre-existing runoff and disconnected or replayed parcels never wash glass',()=>{
 const p={kind:'glass',high:[],progress:0,support:{}}
 const sample=(mm,connected=true)=>wet(p,{source:'gutter',flow:'runoff',mm,connected})
 for(const [mm,path] of [[100,true],[120,false],[120,true],[50,true],[139.999,true]])assert.equal(sample(mm,path),false)
 assert.equal(sample(140),true)
})
test('reservation survives reload and inventory retry cannot duplicate stock',()=>{
 const f=field({residue:true})
 try{
  f.schedule({tick:0,dose:100});f.advance(120)
  f.work('reserve');f.reload();f.work('transfer');f.reload();f.work('repeat')
  assert.equal(f.snapshot().pieces.length,0)
  assert.equal(f.snapshot().mass,2)
  const receipts=f.trace().filter(e=>e.kind==='inventory')
  assert.deepEqual(receipts[0],receipts[1])
 }finally{f.dispose()}
})
