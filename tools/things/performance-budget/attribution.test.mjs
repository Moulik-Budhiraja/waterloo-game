import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ambient,night,replayLighting,trackLighting} from './lighting.mjs'
import {Storage} from './account.mjs'
import {install} from './meter.mjs'
import {inspectMemory,inspectPair,inspectLightingPairs} from './owner-evidence.mjs'

test('instrumentation links the first typed uploads and deduplicates repeated shared glow and substrate bindings',async()=>{
 class GL{TEXTURE0=0x84c0;TEXTURE_2D=0xde1;TEXTURE_2D_ARRAY=0x8c1a;ELEMENT_ARRAY_BUFFER=0x8893;ARRAY_BUFFER=0x8892}
 for(const key of 'bindVertexArray deleteVertexArray bindBuffer bufferData bufferSubData deleteBuffer bindRenderbuffer renderbufferStorage renderbufferStorageMultisample deleteRenderbuffer activeTexture bindTexture deleteTexture texStorage2D texStorage3D generateMipmap texImage2D texImage3D texSubImage2D texSubImage3D compressedTexImage2D compressedTexImage3D copyTexImage2D'.split(' '))GL.prototype[key]=()=>{}
 const gl=new GL()
 globalThis.WebGL2RenderingContext=GL
 globalThis.HTMLCanvasElement=class{getContext(){return gl}}
 globalThis.window={__take:{}}
 try{
   install('memory-1',true)
   new HTMLCanvasElement().getContext('webgl2')
   const {bind}=await import('../../../src/things/performance-budget/index.ts')
   const {storage,lighting}=window.budgetMeter
   const capture=()=>replayLighting({...storage,claims:lighting.claims})
   const unrelated={},before=2000
   gl.bindBuffer(gl.ARRAY_BUFFER,unrelated);gl.bufferData(gl.ARRAY_BUFFER,before)
   gl.deleteBuffer(unrelated)
   const soil=new Uint8Array(4*4*3*4),map=new Uint16Array(4*4*4)
   bind(ambient,{image:{data:soil}},'substrates')
   bind(ambient,{image:{data:map}},'field')
   const soilHandle={},mapHandle={}
   gl.bindTexture(gl.TEXTURE_2D_ARRAY,soilHandle)
   gl.texStorage3D(gl.TEXTURE_2D_ARRAY,3,0x8058,4,4,3)
   gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,4,4,3,0x1908,0x1401,soil)
   gl.bindTexture(gl.TEXTURE_2D,mapHandle)
   gl.texStorage2D(gl.TEXTURE_2D,1,0x881a,4,4)
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,4,0x1908,0x140b,map)
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,4,0x1908,0x140b,map)
   assert.equal(storage.peak,before)
   assert.equal(capture().get(ambient).peak,252+128)
   const day=new Float32Array(8),glow=new Float32Array(12)
   const pos={isInterleavedBufferAttribute:true,data:{array:glow}}
   const geometry={isBufferGeometry:true,attributes:{position:pos,color:pos}}
   bind(night,{image:{data:day}},'pools')
   bind(night,{geometry},'glows')
   bind(night,geometry,'glows')
   gl.bindTexture(gl.TEXTURE_2D,{})
   gl.texImage2D(gl.TEXTURE_2D,0,0x8814,1,2,0,0x1908,0x1406,day)
   gl.bindBuffer(gl.ARRAY_BUFFER,{})
   gl.bufferData(gl.ARRAY_BUFFER,glow)
   assert.equal(capture().get(night).peak,32+48)
   assert.equal(lighting.claims.length,4)
   gl.deleteTexture(mapHandle)
   gl.deleteTexture(soilHandle)
   assert.equal(capture().get(ambient).live,0)
   assert.equal(capture().get(ambient).peak,380)
   assert.throws(()=>bind(night,{image:{data:soil}},'pools'),/ambiguous data source/)
   assert.throws(()=>lighting.upload({},map),/without a GL allocation/)
   assert.throws(()=>lighting.upload(storage.slots.keys().next().value,soil),/conflicting GL owner/)
 }finally{
   window.budgetMeter.close()
   delete globalThis.window;delete globalThis.HTMLCanvasElement;delete globalThis.WebGL2RenderingContext
 }
})

test('one producer is charged for simultaneous storage, reallocation and release at exact event boundaries',()=>{
 const storage=new Storage('g'),tracker=trackLighting(storage)
 const handle={},swap={},data=new Uint16Array(1)
 tracker.bind(ambient,{image:{data}},'field')
 storage.put('g',handle,'2d:0',16);tracker.upload(handle,data)
 storage.put('g',handle,'2d:0',12)
 storage.put('g',swap,'2d:0',16);tracker.upload(swap,data)
 storage.remove(handle);storage.remove(swap)
 storage.put('other-generation',{},'late',65536)
 const input={...storage,claims:tracker.claims}
 const owner=replayLighting(input).get(ambient)
 assert.deepEqual([owner.peak,owner.live,owner.event],[28,0,2])
 assert.throws(()=>replayLighting({...input,claims:[...tracker.claims,tracker.claims[0]]}),/duplicate/)
 const bad=structuredClone(input.events)
 bad[1][2]++
 assert.throws(()=>replayLighting({...input,events:bad}),/old byte count/)
})

function arm(control){
 const data=n=>({usedSize:n,embedderHeapUsedSize:0,backingStorageSize:0})
 const sample=tick=>({tick,id:'page',data:data(110),workers:[],started:control?0:1,bytes:110})
 const disposals=control?[]:[{...sample('load'),retiring:1,before:0,workers:[{key:1,id:'worker',data:data(75)}],bytes:185}]
 const samples=['ready',0,1,'drain'].map(sample)
 const events=[[-1,'other',0,500,500,1],[-1,'other',500,0,0,1]]
 const graphics={events,peak:500,live:0,claims:[]}
 if(!control){
   events.push([-1,'2d:0',0,16,16,2],[-1,'array:0',0,12,28,3])
   graphics.live=28
   graphics.claims.push([2,ambient,'field',2],[3,ambient,'substrates',3])
 }
 const heap=control?110:185
 return {heap,graphics:control?0:28,storage:500,memory:{generation:control?'b':'a',heap,bytes:heap+graphics.peak,samples,disposals,graphics}}
}

test('duplicate startup cost fails the control even when the aggregate peaks match',()=>{
 const full=arm(false),control=arm(true)
 assert.equal(inspectPair(ambient,{full,control},1).peak,28)
 assert.equal(full.storage-control.storage,0)
 assert.equal(full.heap-control.heap+full.graphics,103)
 assert.throws(()=>inspectMemory(ambient,full,1,true),/Suppressed owner allocated/)
 const fake=structuredClone(full)
 fake.memory.graphics.claims=[]
 assert.throws(()=>inspectMemory(ambient,fake,1,true),/started a worker/)
 assert.throws(()=>inspectMemory(ambient,fake,1,false),/No full-run upload/)
 assert.throws(()=>inspectPair(ambient,{full:{...full,graphics:0},control},1),/Incorrect owner/)
 assert.throws(()=>inspectMemory(ambient,full,2,false))
})

test('every paired heap and graphics measurement must have raw evidence from a unique take',()=>{
 const pairs=[0,1,2].map(i=>{
   const full=arm(false),control=arm(true)
   full.memory.generation+=i
   control.memory.generation+=i
   return {full,control}
 })
 const rows=[[0,'setup',JSON.stringify(ambient)],[0,'applied'],[0,'settled'],[0,'before'],[0,'after'],[1,'before'],[1,'after']]
 pairs[0].recordings={draw:rows,memory:rows}
 for(const pair of pairs)for(const control of [false,true]){
   const arm=control?pair.control:pair.full
   arm.memory.parity=[[0],[1]]
   arm.startup=arm.memory.startup={owner:ambient,control,count:rows.length}
 }
 const generations=new Set()
 inspectLightingPairs(ambient,pairs,1,generations)
 assert.equal(generations.size,6)
 assert.throws(()=>inspectLightingPairs(ambient,pairs,1,generations),/Reused memory/)
 const {full}=pairs[0]
 full.memory.graphics.claims[0][3]=1
 assert.throws(()=>inspectLightingPairs(ambient,pairs,1),/live allocation/)
 full.memory.graphics.claims[0][3]=2
 full.memory.bytes++
 assert.throws(()=>inspectLightingPairs(ambient,pairs,1),/Incorrect total/)
 delete full.memory
 assert.throws(()=>inspectLightingPairs(ambient,pairs,1),/Missing raw/)
})
