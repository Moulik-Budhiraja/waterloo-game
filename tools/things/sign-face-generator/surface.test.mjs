import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4} from 'three'
import {hash,bucket} from '../../../src/things/material-library/catalog.ts'
import {condition,positions} from '../../../src/things/sign-face-generator/condition.ts'
import {receiver,snapshots} from '../../../src/things/sign-face-generator/beams.ts'

const {faces}=JSON.parse(readFileSync('public/assets/things/sign-face-generator/catalogue.json'))
const king=faces.find(f=>f.entry.id==='king')
test('independent default draws, observed overrides and saved repair',()=>{
  for(let i=0;i<500;i++){
    const id='corner-'+i,seed=hash(id,'panel','sign-sheet'),wear=bucket(seed%100)
    const a=condition(king,id,{})
    assert.equal(a.seed,seed);assert.equal(a.wear,wear)
    assert.equal(a.stickers.length,Number(hash(id,'panel','sticker')%100<{clean:0,used:8,worn:20}[wear]))
    assert.deepEqual(a,condition(king,id,{}))
  }
  const saved={revision:1,wear:'clean',fade:0,stickers:[]}
  const a=condition(king,'a',{seed:0,observed:{wear:'worn',fade:1},saved})
  assert.equal(a.seed,0);assert.equal(a.wear,'clean');assert.equal(a.fade,0)
  assert.equal(condition(king,'a',{fade:2}).fade,1)
  assert.throws(()=>condition(king,'a',{wearBucket:100}))
  assert.throws(()=>condition(king,'a',{stickers:[{side:'reverse'}]}))
})
test('four unobstructed King corners, fixing exclusions and full omission',()=>{
  const fixings=[]
  for(const [i,corner] of ['lower-right','lower-left','upper-right','upper-left',null].entries()){
    const r=condition(king,'a',{wear:'worn',stickerBucket:0,fixings})
    assert.equal(r.corner,corner);assert.equal(r.omissions,Number(i===4))
    if(corner)fixings.push([...positions(king)[i],1])
  }
})
const lamp={key:'car/left',world:'outdoor',enabled:true,position:[0,0,5],axis:[0,0,-1],
  tint:[1,1,1],range:50,halfAngle:30,revision:1,incidentLux:5}
test('accepted snapshot is independent of source arrays, duplicates and failed refreshes',()=>{
  const beams=snapshots(),copy=structuredClone(lamp)
  beams.setBeams({revision:0,spots:[copy,copy,{...copy,revision:0,incidentLux:0}]})
  copy.tint[1]=0
  assert.deepEqual(beams.current().spots,[lamp])
  assert.throws(()=>beams.setBeams({revision:0,spots:[]}),/Stale/)
  assert.throws(()=>beams.setBeams({revision:1,spots:[lamp,copy]}),/Conflicting/)
  for(const patch of [{axis:[0,0,0]},{range:0},{position:[0,NaN,5]},{tint:[-1,0,0]},{incidentLux:-1}]){
    assert.throws(()=>beams.setBeams({revision:1,spots:[{...lamp,...patch}]}))
  }
  const nine=Array.from({length:9},(_,i)=>({...lamp,key:String(i)}))
  assert.throws(()=>beams.setBeams({revision:1,spots:nine}),/Too many/)
  assert.equal(beams.current().revision,0)
})
test('sample incident lux once per cell, revision and move, independently of eye',()=>{
  const r=receiver(king,'outdoor'),pose=new Matrix4()
  let calls=0
  const incidentLux=([x],normal)=>{
    calls++
    assert.deepEqual(normal,[0,0,1])
    return x<0?0:5
  }
  const snap={revision:1,spots:[{...lamp,incidentLux}]}
  r.update(snap,pose);r.update(snap,pose)
  assert.equal(calls,64)
  assert.deepEqual([...r.uniforms.sfGain.value.slice(0,8)],[0,0,0,0,.5,.5,.5,.5])
  r.update(snap,pose.makeTranslation(1,0,0))
  assert.equal(calls,128);assert.equal(r.uniforms.sfGain.value[0],.5)
  r.update({revision:2,spots:[]},pose)
  assert.equal(r.uniforms.sfCount.value,0)
})
