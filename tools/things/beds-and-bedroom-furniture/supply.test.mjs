import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audit} from './audit.mjs'
import {choose,supply,describe} from '../../../src/things/beds-and-bedroom-furniture/supply.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {room} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
test('both cities, residence stores, registration order, move and restore',()=>{
 const r=audit()
 assert.equal(r.choices,256)
 assert.equal(r.manifest.length,34)
 assert.equal(r.move.place.city,'Kitchener')
})
test('unissued, duplicate, stale and malformed requests stay unavailable',()=>{
 const b=JSON.parse(readFileSync('public/assets/things/beds-and-bedroom-furniture/double/bed.json'))
 const service=supply({}),i=createInventory()
 const a={placement:{provider:'site',key:'a',owner:'test',place:{city:'Waterloo',room:'test',level:1}},unit:'a',source:'test',roomType:'guest',beneficiaries:['A',null]}
 assert.throws(()=>service.attach(b,a,i,room(b),{}),/stale/)
 assert.throws(()=>describe(b,{...a,beneficiaries:['A']}),/Missing/)
 assert.equal(service.snapshot().length,0)
 const off=service.register('alarm-clocks',()=>{})
 assert.throws(()=>service.register('alarm-clocks',()=>{}),/duplicate/)
 off();off()
 assert.equal(service.audit().missing.length,4)
 assert.throws(()=>choose([1,0,0,0]),RangeError)
 assert.deepEqual(choose([.999],[['only']]),['only'])
})
test('a reflected range outside the opening submits no mesh',async()=>{
 const {batch}=await import('../../../src/things/beds-and-bedroom-furniture/batch.ts')
 const T=await import('three')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const bytes=readFileSync('public/assets/things/beds-and-bedroom-furniture/bunk/standard-l0.glb')
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
 const eye=new T.Vector3(3,2.4,4)
 const visible=batch([scene],eye)
 assert.equal(visible.children.length,2)
 for(const mesh of visible.children){
   const {position,bedRest}=mesh.geometry.attributes
   assert(position.count>0&&position.count===bedRest.count)
   assert(bedRest.array.every(Number.isFinite))
 }
 assert.equal(batch([scene],eye,[new T.Plane(new T.Vector3(1,0,0),-2)]).children.length,0)
})
