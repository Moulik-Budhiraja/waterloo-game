// Run with the staged game directory and an external report path. Use the
// real preview provider and grade meshes without resident textures or actors.
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {header,WorldStreaming} from '../../../src/things/world-streaming/index.ts'
import {Session} from '../../../src/things/world-streaming/ground.ts'
import {Surfaces} from '../../../src/things/ground-surfaces/index.ts'
import {Terrain} from '../../../src/terrain.ts'
import {scan} from '../../../src/things/weeds-and-volunteer-plants/scan.ts'

const [root,out]=process.argv.slice(2)
const original=globalThis.fetch
globalThis.fetch=async(path,options)=>{
 options?.signal?.throwIfAborted()
 assert(path.startsWith('/assets/things/'))
 return new Response(await readFile(join(root,path)))
}
try{
 const data=JSON.parse(await readFile(join(root,'assets/campus.json'),'utf8'))
 const h=await header(),bootstrap=new WorldStreaming(h.version)
 const queries=await bootstrap.payload(h.queries,new AbortController().signal)
 bootstrap.stop()
 const session=new Session(h.version,queries)
 const index=session.ground.surfaces=new Surfaces(data,session.ground)
 new Terrain(data,session.ground,{})
 await index.connect(session.world,data.date)
 try{
  let first
  for(const reverse of [false,true]){
   const report=await scan(index,data,reverse)
   await writeFile(out+(reverse?'-back':'-out')+'.json',JSON.stringify(report))
   console.log(JSON.stringify({...report,roots:report.roots.length}))
   assert.equal(report.handles,0)
   assert.equal(report.roots.length,new Set(report.roots).size)
   assert.equal(report.totals.pending??0,0)
   if(first)assert.deepEqual(report,first)
   first=report
  }
 }finally{session.world.stop()}
}finally{globalThis.fetch=original}
