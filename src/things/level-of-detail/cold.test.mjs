import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {loadImage} from '@napi-rs/canvas'
import {files} from './cold-files.ts'
import {decodeCold} from './decode-cold.ts'
import {loadCold} from './cold.ts'

const packed=url=>readFileSync('public/assets/things/level-of-detail/'+url.split('/').pop().replace('.glb','.bin'))
test('automatic cold models reproduce the complete installed GLBs with one transfer each',async t=>{
  const requested=[],originalFetch=globalThis.fetch
  globalThis.self=globalThis
  globalThis.createImageBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()))
  t.after(()=>{delete globalThis.self;delete globalThis.createImageBitmap})
  t.mock.method(globalThis,'fetch',async path=>{
    if(path.startsWith('blob:'))return originalFetch(path)
    requested.push(path)
    return new Response(readFileSync('public'+path.split('?')[0]))
  })
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>assert.fail('unexpected source fallback'))
  const catalogue=JSON.parse(readFileSync('public/assets/things/asset-pipeline/compatibility.json')).files
  for(const [url,file] of Object.entries(files)){
    const row=catalogue.find(f=>'/'+f.path===url)
    assert.equal(row.status,'reproduced')
    assert.equal(row.sha256,file.sha256)
    assert(file.packed<file.bytes)
    assert(readFileSync('public'+url).equals(Buffer.from(await decodeCold(packed(url),file))))
    assert((await loadCold(url)).scene.children.length>0)
    assert(requested.at(-1).endsWith('?v='+file.digest))
  }
  assert.equal(requested.length,Object.keys(files).length)
})
test('corrupt transfers fall back once; custom URLs and local source comparisons bypass packing',async t=>{
  const url='/assets/campus-bench.glb',data=packed(url)
  data[data.length-1]^=1
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response(data))
  t.mock.method(console,'warn',()=>{})
  const source=t.mock.method(GLTFLoader.prototype,'loadAsync',async path=>path)
  assert.equal(await loadCold(url),url)
  assert.equal(await loadCold('custom.glb'),'custom.glb')
  globalThis.location=new URL('http://localhost/?detail=source')
  try{assert.equal(await loadCold(url),url)}finally{delete globalThis.location}
  assert.equal(fetch.mock.callCount(),1)
  assert.equal(source.mock.callCount(),3)
})
