// Called only by the synthetic fixture, once before sharing and once after an edit.
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {get} from 'node:http'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {withViewBuild} from '../../../build.mjs'

const tool=name=>fileURLToPath(new URL('../../../'+name+'.mjs',import.meta.url))
const asset='assets/map.bin'
assert.ok(['initial','edited'].includes(process.argv[2]) && process.cwd().endsWith('/runs/copy0/source-ABC123'))
const expected=readFileSync('public/'+asset)

async function check(root){
  const server=spawn(process.execPath,[tool('server'),'--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
  })
  const exit=once(server,'exit')
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),exit.then(()=>{throw Error('Server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    for(const [encoding,decode] of [['identity',x=>x],['gzip',gunzipSync],['br',brotliDecompressSync]]){
      const response=await new Promise((ok,fail)=>{
        get(url+asset,{headers:{'Accept-Encoding':encoding}},ok).on('error',fail)
      })
      assert.equal(response.statusCode,200)
      assert.equal(response.headers['content-encoding']??'identity',encoding)
      const chunks=[]
      for await(const chunk of response)chunks.push(chunk)
      assert.ok(decode(Buffer.concat(chunks)).equals(expected),encoding+' served stale bytes')
    }
  }finally{
    server.kill()
    await exit
  }
}

if(process.argv[2]==='edited'){
  const old=readFileSync('dist/'+asset)
  assert.equal(old.length,expected.length)
  assert.ok(!old.equals(expected))
  for(const [suffix,decode] of [['.gz',gunzipSync],['.br',brotliDecompressSync]]){
    assert.ok(decode(readFileSync('dist/'+asset+suffix)).equals(old))
  }
}
execFileSync(process.execPath,[tool('build')])
await check(resolve('dist'))
if(process.argv[2]==='edited'){
  await withViewBuild(process.cwd(),check,{compressed:true})
  console.log('Rebuilt dist and fresh view served the edited identity, gzip and Brotli bytes')
}
