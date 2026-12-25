import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {matrix} from './matrix.mjs'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {loadLevel,costFor} from '../../../src/things/asset-pipeline/index.ts'
import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
import {family} from '../../../src/things/storage-and-shelving-home/catalogue.ts'

test('placement, rights ledger, equipment and approach matrix',()=>matrix())
test('both edge treatments load with unchanged sockets and no private maps',async t=>{
 t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
 const signal=new AbortController().signal,api=furniture(signal)
 const storage=HomeStorage(api,JSON.parse(readFileSync('public/assets/things/'+family+'/catalogue.json')))
 for(const {asset} of storage.catalogue()){
  for(const variant of asset.variants)for(const level of [0,1,2]){
   const file=await loadLevel(asset,variant.id,level,signal)
   const cost=costFor(asset,variant.id,level,{instance:asset.model},1)
   let triangles=0,calls=0
   file.scene.traverse(o=>{if(o.isMesh){triangles+=o.geometry.index.count/3;calls++}})
   assert.equal(cost.triangles,triangles)
   assert.equal(cost.colourDraws,calls)
   assert.equal(cost.textureBytes,0)
   if(level===0)assert(triangles<=4000&&calls<=3)
   assert.equal(file.parts.size,asset.parts.length)
   file.release()
  }
 }
 storage.dispose();api.clear()
})
