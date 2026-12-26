// Node 24. Use the same staged view root and an empty output directory.
// Exercise actual preview leases and triangle identity without a second
// browser scene. The separate browser checks exercise texture sampling.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {Texture} from 'three'
import {Graphics} from '../../../src/graphics.ts'
import {header,WorldStreaming} from '../../../src/things/world-streaming/index.ts'
import {Session} from '../../../src/things/world-streaming/ground.ts'
import {Surfaces} from '../../../src/things/ground-surfaces/index.ts'
import {scan} from '../../../src/things/ice-and-black-ice/scan.ts'

const root=resolve(process.argv[2]),out=resolve(process.argv[3])
assert.ok(!out.startsWith(process.cwd()+sep))
mkdirSync(out)
globalThis.fetch=async(url,options={})=>{
  assert.ok(url.startsWith('/assets/')&&!url.includes('..'))
  options.signal?.throwIfAborted()
  const bytes=readFileSync(join(root,url))
  if(options.integrity){
    const [algorithm,hash]=options.integrity.split('-')
    assert.equal(createHash(algorithm).update(bytes).digest('base64'),hash)
  }
  return new Response(bytes)
}
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const h=await header(),world=new WorldStreaming(h.version),ctrl=new AbortController()
const session=new Session(h.version,await world.payload(h.queries,ctrl.signal))
const ground=new Surfaces(data,session.ground),gfx=new Graphics()
gfx.loader.loadAsync=async()=>new Texture()
try{
  await ground.connect(session.world,data.date)
  const ctx={gfx,plan:{data},signal:ctrl.signal}
  let previous
  for(const reverse of [false,true]){
    const r=await scan(ctx,ground,reverse)
    writeFileSync(join(out,reverse?'reverse.json':'forward.json'),JSON.stringify(r,null,2)+'\n')
    const rows=[...Object.values(r.pages),...Object.values(r.levels)]
    console.log(reverse?'reverse':'forward',Object.keys(r.pages).length,Object.keys(r.levels).length,
      Object.keys(r.sources).length,r.bridges,r.additionalHandles,r.retained,
      Object.fromEntries(['faces','area','missed','duplicate','occluded','retried'].map(k=>[k,rows.reduce((s,p)=>s+p[k],0)])))
    assert.equal(r.additionalHandles,0)
    assert.equal(r.retained,0)
    assert.equal(Object.keys(r.pages).length,141)
    assert.equal(Object.keys(r.levels).length,8)
    assert.equal(Object.keys(r.sources).length,73)
    if(previous){
      // Addition order changes when one deck crosses page boundaries.
      for(const [key,row] of Object.entries(r.levels)){
        assert.ok(Math.abs(row.area-previous.levels[key].area)<1e-8)
        row.area=previous.levels[key].area
      }
      assert.deepEqual(r,previous)
    }
    previous=r
  }
}finally{session.world.stop();world.stop()}
