import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomFillSync,webcrypto} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import {build} from 'esbuild'

test('HTTP and HTTPS game bundles verify assets and generate unique handles',async()=>{
 const {outputFiles}=await build({
  stdin:{contents:`globalThis.check=async bytes=>[await crypto.subtle.digest('SHA-256',bytes),crypto.randomUUID()]`},
  bundle:true,write:false,inject:['./tools/browser-assets.mjs']
 })
 for(const crypto of [webcrypto,{getRandomValues:a=>randomFillSync(a)}]){
  const ctx={crypto,Uint8Array,ArrayBuffer,DataView,Uint32Array}
  runInNewContext(outputFiles[0].text,ctx)
  const seen=new Set()
  for(const bytes of [new Uint8Array(0),new Uint8Array([1,2,3,4]).subarray(1,3),new ArrayBuffer(3893)]){
   const [digest,id]=await ctx.check(bytes)
   assert.deepEqual(Buffer.from(digest),createHash('sha256').update(Buffer.from(bytes)).digest())
   assert.match(id,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
   assert(!seen.has(id))
   seen.add(id)
  }
 }
})
