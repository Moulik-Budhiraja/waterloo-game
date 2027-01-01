import assert from 'node:assert/strict'
import test from 'node:test'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {copyFileSync,mkdirSync,mkdtempSync,renameSync,rmSync,symlinkSync,utimesSync,writeFileSync} from 'node:fs'
import {get as open,request} from 'node:http'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {brotliCompressSync,gzipSync} from 'node:zlib'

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

const sha=data=>createHash('sha256').update(data).digest('hex')
const encodings=[['br','.br',brotliCompressSync],['gzip','.gz',gzipSync],['identity','',Buffer.from]]
// Run the copied server beside a linked release, as the login service does. Every
// release is new files with new times, whether or not their bytes changed.
async function service(t,files,fn){
  const app=mkdtempSync(join(tmpdir(),'game-deploy-'))
  t.after(()=>rmSync(app,{force:true,recursive:true}))
  mkdirSync(join(app,'tools'))
  for(const name of ['server','conditions'])copyFileSync('tools/'+name+'.mjs',join(app,'tools',name+'.mjs'))
  let count=0
  function deploy(files,time=++count){
    const name='release-'+count+'-'+time
    mkdirSync(join(app,name,'assets'),{recursive:true})
    for(const [file,text] of Object.entries(files))for(const [,suffix,pack] of encodings){
      const path=join(app,name,file+suffix)
      writeFileSync(path,pack(text))
      utimesSync(path,time,time)
    }
    symlinkSync(name,join(app,'next'),'dir')
    renameSync(join(app,'next'),join(app,'dist'))
    return join(app,name)
  }
  deploy(files)
  const counter=`import crypto from 'node:crypto';import {syncBuiltinESMExports} from 'node:module'
    const real=crypto.createHash;let n=0
    crypto.createHash=(...args)=>{n++;return real(...args)};syncBuiltinESMExports()
    process.on('message',()=>process.send(n));process.channel.unref()`
  const server=spawn(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(counter),join(app,'tools/server.mjs')],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit','ipc']})
  const ended=once(server,'exit')
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),ended.then(()=>{throw Error('Server exited')})])
    const base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    const get=(file,encoding='identity',tag,method='GET')=>new Promise((resolve,reject)=>{
      request(base+file,{method,headers:{'accept-encoding':encoding,...tag?{'if-none-match':tag}:{}}},async res=>
        resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(await Array.fromAsync(res))})).on('error',reject).end()
    })
    const hashes=async()=>{server.send('');return (await once(server,'message'))[0]}
    await fn({get,deploy,hashes,base})
  }finally{server.kill();await ended}
}

test('a deploy resends only the files whose bytes changed',async t=>{
  await service(t,{'main.js':'let a=1','assets/map.json':'[1]'},async({get,deploy})=>{
    const tags=new Map()
    for(const [encoding] of encodings)for(const file of ['main.js','assets/map.json'])
      tags.set(encoding+file,(await get(file,encoding)).headers.etag)
    assert.equal(new Set(tags.values()).size,6,'each encoding needs its own strong tag')
    // The same size and time as before, so that only the bytes can give it away.
    deploy({'main.js':'let a=2','assets/map.json':'[1]'},1)
    for(const [encoding,,pack] of encodings){
      const same=await get('assets/map.json',encoding,tags.get(encoding+'assets/map.json'))
      assert.equal(same.status,304,encoding)
      assert.equal(same.body.length,0)
      assert.equal(same.headers.vary,'Accept-Encoding')
      const next=await get('main.js',encoding,tags.get(encoding+'main.js'))
      assert.equal(next.status,200,encoding)
      assert.deepEqual(next.body,pack('let a=2'))
      assert.equal(next.headers.etag,'"'+sha(pack('let a=2'))+'"')
      const head=await get('main.js',encoding,undefined,'HEAD')
      assert.equal(head.body.length,0)
      for(const name of ['etag','content-length','content-type','content-encoding','cache-control','vary'])
        assert.equal(head.headers[name],next.headers[name],name)
    }
    // Nothing changed since the last release but the times.
    const {etag}=(await get('main.js','gzip')).headers
    deploy({'main.js':'let a=2'})
    assert.equal((await get('main.js','gzip',etag)).status,304)
    assert.equal((await get('assets/map.json','gzip',tags.get('gzipassets/map.json'))).status,404,'a removed file has no copy to reuse')
  })
})

test('a browser may keep a file only under a name that matches its bytes',async t=>{
  const one='one',two='two',named=text=>'assets/2_-1_'+sha(text)+'.json'
  await service(t,{'assets/sky.bin':one,[named(one)]:one,[named('other')]:one},async({get,deploy})=>{
    const keep=async(file,encoding,tag)=>{
      const {status,headers}=await get(file,encoding,tag)
      assert.equal(status,tag?304:200,file)
      assert.match(headers['cache-control'],/^(no-cache|max-age=31536000, immutable)$/)
      return headers['cache-control']!=='no-cache'
    }
    for(const [encoding] of encodings){
      const url='assets/sky.bin?v='+sha(one)
      for(const name of [url,url.slice(0,-48),named(one)]){
        assert(await keep(name,encoding),name)
        assert(await keep(name,encoding,(await get(name,encoding)).headers.etag),'a 304 must renew the same promise')
      }
      for(const name of ['assets/sky.bin','assets/sky.bin?v=','assets/sky.bin?v='+sha(one).slice(0,8),'assets/sky.bin?v='+sha(two),
        'assets/sky.bin?v='+sha(one).toUpperCase(),named('other')])assert(!await keep(name,encoding),name)
    }
    // A page opened before the deploy asks for the old version and gets the new bytes.
    const release=deploy({'assets/sky.bin':two})
    for(const [encoding] of encodings){
      assert(!await keep('assets/sky.bin?v='+sha(one),encoding))
      assert(await keep('assets/sky.bin?v='+sha(two),encoding))
    }
    // The name describes what the browser decodes, not the plain file beside it.
    writeFileSync(join(release,'assets/sky.bin.gz'),gzipSync(one))
    writeFileSync(join(release,'assets/sky.bin.br'),'damaged')
    for(const encoding of ['gzip','br'])assert(!await keep('assets/sky.bin?v='+sha(two),encoding),encoding)
  })
})

test('a file is hashed once for each release, however many players ask',async t=>{
  const text='x'.repeat(3e6),url='assets/big.bin?v='+sha(text)
  await service(t,{'assets/big.bin':text},async({get,deploy,hashes})=>{
    const visit=()=>Promise.all(Array.from({length:12},()=>get(url,'gzip')))
    for(const res of await visit())assert.deepEqual(res.body,gzipSync(text))
    await visit()
    assert.equal(await hashes(),2,'once as sent and once decoded')
    deploy({'assets/big.bin':text})
    await visit()
    assert.equal(await hashes(),4)
  })
})

test('a player who leaves during a download does not disturb the next one',async t=>{
  const text=Buffer.alloc(3e7,7)
  await service(t,{'assets/big.bin':text},async({get,base})=>{
    for(let i=0;i<4;i++)await new Promise(resolve=>{
      const req=open(base+'assets/big.bin',{headers:{'accept-encoding':'identity'}},res=>{
        res.on('error',()=>{}).once('data',()=>req.destroy())
      })
      req.on('error',()=>{}).on('close',resolve)
      // Leave while the server is still hashing, and then while it is sending.
      if(!i)setTimeout(()=>req.destroy(),5)
    })
    assert.equal(sha((await get('assets/big.bin')).body),sha(text))
  })
})
