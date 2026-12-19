import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {placement,resolveBungalow} from '../../../src/things/house-postwar-bungalow/placement.ts'
import {Ground} from '../../../src/height.ts'

const bytes=name=>new Uint8Array(readFileSync('public/assets/'+name+'.bin')).buffer
const ground=new Ground(bytes('ground'),bytes('cover'))
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const resolve=(b,record=placement)=>resolveBungalow(record,b,(x,z)=>ground.at(x,z))
const lot=blocks.find(b=>b.id===placement.key)

test('only 272 claims this export and keeps the measured plate and ridge',()=>{
  assert.deepEqual(blocks.filter(b=>resolve(b)).map(b=>b.id),[219962485])
  const fit=resolve(lot)
  assert.ok(Math.abs(fit.grade-16.923)<.002)
  assert.equal(fit.floor.toFixed(2),'17.41')
  assert.equal(fit.basement.toFixed(2),'14.91')
  assert.equal(fit.roof.height.toFixed(2),'21.53')
  assert.equal(fit.brick,0xaa7354)
  assert.equal(Math.hypot(...fit.roof.ridge[0]).toFixed(3),'1.815')
})

test('changed footprints, demolition, a new wing and missing grades keep stock ownership',()=>{
  assert.equal(resolve({...lot,p:lot.p.slice(1)}),undefined)
  assert.equal(resolve(lot,{...placement,status:'demolished'}),undefined)
  assert.equal(resolve({...lot,city:{...lot.city,wing:{}}}),undefined)
  assert.equal(resolveBungalow(placement,lot,()=>NaN),undefined)
})
