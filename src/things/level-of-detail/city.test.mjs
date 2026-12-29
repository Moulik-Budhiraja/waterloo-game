import test from 'node:test'
import assert from 'node:assert/strict'
import {totals,meter} from '../../../tools/things/level-of-detail/measure.mjs'
import {assets,reconcile} from '../../../tools/things/level-of-detail/inventory.mjs'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {gzipSync} from 'node:zlib'

test('independent file inventory validates compatibility bytes and detects lost and duplicate owners',()=>{
  const {files,verified,variants,rejected}=assets()
  const cheaper=variants.filter(v=>v.levels.slice(1).some(l=>l.triangles<v.levels[0].triangles))
  console.log({files:files.length,variants:variants.length,cheaper:cheaper.length,rejected:rejected.length})
  assert(variants.some(v=>v.path.includes('/court-bench/')&&v.levels.length===3))
  assert(!rejected.some(v=>v.path.includes('/court-bench/')))
  assert.equal(verified.length,60)
  const paths=verified.map(r=>r.path)
  assert(paths.every(p=>files.includes(p)))
  assert.deepEqual(reconcile(paths,paths.slice(1)),['missing '+paths[0]])
  assert.deepEqual(reconcile(paths,[...paths,paths[1]]),['duplicate or unknown '+paths[1]])
})

test('meter counts encoded bodies with query strings and partial responses',async t=>{
  const body='test'.repeat(1000),bytes=gzipSync(body)
  const origin=createServer((req,res)=>{
    res.writeHead(200,{'Content-Encoding':'gzip','Content-Length':bytes.length})
    res.end(bytes)
  })
  origin.listen(0,'127.0.0.1')
  await once(origin,'listening')
  t.after(()=>origin.close())
  const proxy=await meter('http://127.0.0.1:'+origin.address().port)
  t.after(()=>proxy.close())
  assert.equal(await (await fetch(proxy.url+'model.bin?v=1')).text(),body)
  assert.deepEqual(totals([...proxy.rows,{path:'/other',bytes:7,complete:false}]),{assets:bytes.length,bytes:bytes.length+7})
})

test('both paired medians must meet five percent, including the rounded byte ceiling',async()=>{
  const {summarize}=await import('../../../tools/things/level-of-detail/measure.mjs')
  const pairs=[1,0,2].map(i=>({
    full:{bytes:101,assets:80,ms:100},
    auto:{bytes:94+i,assets:70,ms:94+i}
  }))
  assert.equal(summarize(pairs).ok,true)
  pairs[0].auto.bytes++
  assert.equal(summarize(pairs).ok,false)
  pairs[0].auto.bytes--
  pairs[0].auto.ms++
  assert.equal(summarize(pairs).ok,false)
  assert.throws(()=>summarize(pairs.slice(1)))
  pairs[0].auto.ms=pairs[1].auto.ms=0
  assert.equal(summarize(pairs).ok,false)
})
