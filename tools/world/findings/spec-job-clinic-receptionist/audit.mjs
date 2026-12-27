// Run from the source root using Node 24. No live world or personal data.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {DamageModel} from '../../../../src/things/damage-model/model.ts'
import places from '../spec-clinic-and-dental-office-interiors/places.json' with {type:'json'}

const id='job-clinic-receptionist'
console.log('Consumers',load().filter(q=>q.deps.includes(id)).map(q=>q.id))
console.log('Catalogue',readFileSync('tools/world/findings/spec-job-catalogue/regional.csv','utf8')
  .split(/\r?\n/).find(row=>row.startsWith('14101,')))
console.log('Observations',places.timestamp_osm_base)
const all=new Set()
for(const [city,rows] of Object.entries(places.rows)){
  for(const [key] of rows){
    assert(!all.has(key))
    all.add(key)
  }
  const pool=rows.filter(r=>['doctors','clinic'].includes(r[3])||(!r[3]&&r[4]==='clinic'))
  const hits=pool.filter(r=>/walk[ -]?in/i.test(r[5]??''))
  console.log(city,rows.length,pool.length,hits.length,hits.map(r=>[r[0],r[5]]))
}
console.log('Distinct observations',all.size)
for(const cause of ['fist','kick']){
  const model=new DamageModel(),events=[]
  model.registerBody({key:'visitor',kind:'resident',maximum:80,owner:'example'})
  model.bindOwner('example')
  model.subscribe(batch=>events.push(...batch.map(e=>e.kind)))
  const hit={producer:'example',serial:1,incident:'example/1',event:'example/1/1',target:'visitor',
    actor:'player',revision:0,cause,point:[0,1,0],normal:[1,0,0],zone:'leftArm',time:0}
  const receipt=model.applyBatch([hit])
  assert.equal(receipt.status,'accepted')
  assert.deepEqual(events,cause==='fist'?['healthChanged','injuryChanged','resolved']:['healthChanged','injuryChanged','bodyStateChanged','resolved'])
  const count=events.length
  assert.deepEqual(model.applyBatch([hit]),receipt)
  assert.equal(events.length,count)
  const body=model.readBody('visitor')
  console.log(cause,body.hp,body.state,body.wounds[0],events)
  const restored=new DamageModel(model.save())
  assert.deepEqual(restored.readBody('visitor'),body)
  restored.advance(2.4)
  assert.equal(restored.readBody('visitor').state,'standing')
  restored.calendar(60000)
  console.log('After reload, 2.4 simulation seconds and one calendar minute',restored.readBody('visitor').wounds[0].work)
}
