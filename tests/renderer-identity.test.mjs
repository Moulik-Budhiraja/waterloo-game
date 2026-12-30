import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {build} from 'esbuild'
import {resourceIds} from '../tools/build.mjs'
import {contextDisposals} from '../tools/three-disposals.mjs'

test('Three adapters match both native esbuild path conventions',()=>{
 for(const [plugin,file] of [[resourceIds(),'three.core.js'],[contextDisposals(),'three.module.js']]){
  let filter
  plugin.setup({onLoad:options=>{filter=options.filter}})
  for(const path of ['/game/node_modules/three/build/','C:\\game\\node_modules\\three\\build\\']){
   assert.match(path+file,filter)
   assert.doesNotMatch(path+file+'.map',filter)
  }
 }
})

test('allocating Three resources keeps the simulation seed and supports browsers without native UUIDs',async()=>{
 const result=await build({plugins:[resourceIds()],stdin:{contents:`
 import {BufferGeometry,Texture} from 'three'
 export const make=()=>[new BufferGeometry().uuid,new Texture().uuid]
 `,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'resources'})
 let count=0
 const math=Object.create(Math,{random:{value:()=>++count/1000}})
 const context={Math:math,crypto,AbortController,console}
 runInNewContext(result.outputFiles[0].text,context)
 const initial=count
 const [a,b]=context.resources.make()
 const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
 assert.match(a,uuid)
 assert.match(b,uuid)
 assert.notEqual(a,b)
 assert.equal(count,initial)
 context.crypto={}
 const [c,d]=context.resources.make()
 assert.match(c,uuid)
 assert.match(d,uuid)
 assert.notEqual(c,d)
})
