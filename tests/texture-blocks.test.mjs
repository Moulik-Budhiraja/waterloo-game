import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {LinearMipmapLinearFilter,SRGBColorSpace} from 'three'
import {inventory,reduce} from '../tools/texture-blocks.mjs'
import {blockTexture,loadSheet} from '../src/texture-blocks.ts'

const root='public/assets',sheets=inventory(root)
const enabled={extensions:{has:name=>name==='WEBGL_compressed_texture_astc'},capabilities:{maxTextureSize:4096}}

test('device sheets retain every source level down to the single block tail',()=>{
 assert.deepEqual(Object.keys(sheets),['signs','posters','sky'])
 for(const [name,sheet] of Object.entries(sheets)){
  const bytes=readFileSync(join(root,'astc',name+'.bin'))
  const t=blockTexture(bytes,sheet)
  assert.equal(t.colorSpace,SRGBColorSpace)
  assert.equal(t.minFilter,LinearMipmapLinearFilter)
  assert.equal(t.generateMipmaps,false)
  assert.equal(t.flipY,false)
  let w=4096,h=name==='sky'?2048:4096,offset=0
  assert.equal(t.mipmaps.length,13)
  for(const m of t.mipmaps){
   assert.equal(m.width,w);assert.equal(m.height,h)
   assert.equal(m.data.buffer,bytes.buffer)
   assert.equal(m.data.byteOffset,bytes.byteOffset+offset)
   assert.equal(m.data.length,16*Math.ceil(w/sheet.block)*Math.ceil(h/sheet.block))
   offset+=m.data.length
   w=Math.max(1,w/2);h=Math.max(1,h/2)
  }
  assert.equal(offset,bytes.length)
  assert.throws(()=>blockTexture(bytes.subarray(16),sheet),/Incomplete/)
  t.dispose()
 }
})

test('a stale or missing device sheet falls back before the first request',t=>{
 const dir=mkdtempSync(join(tmpdir(),'waterloo-sheets-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 assert.deepEqual(inventory(dir),{})
 mkdirSync(join(dir,'astc'))
 writeFileSync(join(dir,'astc/manifest.json'),readFileSync(join(root,'astc/manifest.json')))
 writeFileSync(join(dir,'signs.webp'),'new signs')
 writeFileSync(join(dir,'astc/signs.bin'),'old blocks')
 assert.deepEqual(inventory(dir),{})
 writeFileSync(join(dir,'signs.webp'),readFileSync(join(root,'signs.webp')))
 assert.throws(()=>inventory(dir),/Damaged texture/)
})

test('both dimensions must fit before requesting compressed data',async t=>{
 const reply=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}))
 const phone={...enabled,capabilities:{maxTextureSize:2048}}
 for(const name in sheets)assert.equal(await loadSheet(name,'/',phone,sheets),undefined)
 const tall={...sheets.sky,width:2048,height:4096}
 assert.equal(await loadSheet('sky','/',phone,{sky:tall}),undefined)
 assert.equal(reply.mock.callCount(),0)
 await loadSheet('sky','/',enabled,{sky:tall})
 assert.equal(reply.mock.callCount(),1)
})

test('other GPUs, missing assets and incomplete downloads use the regular image loader',async t=>{
 const reply=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}))
 assert.equal(await loadSheet('signs','/',undefined,sheets),undefined)
 assert.equal(await loadSheet('signs','/',{extensions:{has:()=>false}},sheets),undefined)
 assert.equal(await loadSheet('lawn','/',enabled,sheets),undefined)
 assert.equal(reply.mock.callCount(),0)
 const read=()=>loadSheet('signs','/',enabled,sheets)
 assert.equal(await read(),undefined)
 reply.mock.mockImplementation(async()=>new Response(new Uint8Array(128)))
 assert.equal(await read(),undefined)
 reply.mock.mockImplementation(async()=>{throw Error('offline')})
 assert.equal(await read(),undefined)
 reply.mock.mockImplementation(async()=>new Response(readFileSync(join(root,'astc/signs.bin'))))
 const result=await read()
 assert.equal(result.isCompressedTexture,true)
 assert.equal(reply.mock.calls.at(-1).arguments[0],'/astc/signs.bin?v='+sheets.signs.version)
 result.dispose()
})

test('mip reduction filters linear light and alpha independently, including narrow levels',()=>{
 const bytes=Uint8Array.of(0,255,0,0,255,0,0,255)
 for(const [w,h] of [[1,2],[2,1]]){
  const [level,x,y]=reduce(bytes,w,h)
  assert.deepEqual([x,y],[1,1])
  assert.deepEqual([...level],[188,188,0,128])
 }
})
