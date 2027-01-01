import assert from 'node:assert/strict'
import test from 'node:test'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {request} from 'node:http'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('the game server honours refused encodings and revalidates weak or listed tags',async t=>{
  const root=mkdtempSync(join(tmpdir(),'game-server-'))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  for(const [name,text] of [['main.js','plain'],['main.js.br','brotli'],['main.js.gz','gzip']])writeFileSync(join(root,name),text)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const ended=once(server,'exit')
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),ended.then(()=>{throw Error('Server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'main.js'
    // fetch would decode the body and choose its own encodings.
    const get=headers=>new Promise((resolve,reject)=>{
      request(url,{headers},async res=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(await Array.fromAsync(res)).toString()})).on('error',reject).end()
    })
    for(const [accept,encoding,body] of [['gzip, br','br','brotli'],['gzip','gzip','gzip'],['br;q=0.5','br','brotli'],
      ['br;q=0, gzip','gzip','gzip'],['gzip; q=0.000, br;q=0',undefined,'plain'],['identity',undefined,'plain']]){
      const res=await get({'accept-encoding':accept})
      assert.equal(res.headers['content-encoding'],encoding,accept)
      assert.equal(res.body,body)
      assert.equal(res.headers['content-length'],String(body.length))
    }
    const {etag}=(await get({})).headers
    for(const tag of [etag,'W/'+etag,'"old", '+etag])assert.equal((await get({'if-none-match':tag})).status,304,tag)
    assert.equal((await get({'if-none-match':'"old"'})).body,'plain')
  }finally{server.kill();await ended}
})
