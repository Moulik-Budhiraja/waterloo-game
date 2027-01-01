import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {get} from 'node:http'
import {gzipSync,gunzipSync} from 'node:zlib'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,symlinkSync,utimesSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {withViewBuild} from '../tools/build.mjs'

const sha=value=>createHash('sha256').update(value).digest('hex')
const forever='public, max-age=31536000, immutable'
const temporary=t=>{
  const dir=mkdtempSync(join(tmpdir(),'repeat-visit-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}
const put=(root,name,value)=>{
  const path=join(root,name)
  mkdirSync(dirname(path),{recursive:true})
  writeFileSync(path,value)
}
async function serve(t,root,preload){
  const server=spawn(process.execPath,[...preload?['--import','data:text/javascript,'+encodeURIComponent(preload)]:[],join(import.meta.dirname,'../tools/server.mjs'),'--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit',...preload?['ipc']:[]]})
  const exit=once(server,'exit')
  t.after(async()=>{server.kill();await exit})
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  const ask=(path,{encoding='identity',tag,method='GET'}={})=>new Promise((resolve,reject)=>{
    get(base+path,{method,headers:{'Accept-Encoding':encoding,...tag&&{'If-None-Match':tag}}},async res=>{
      const chunks=[]
      for await(const chunk of res)chunks.push(chunk)
      const body=Buffer.concat(chunks)
      resolve({status:res.statusCode,cache:res.headers['cache-control'],tag:res.headers.etag,
        text:(res.headers['content-encoding']==='gzip'&&body.length?gunzipSync(body):body).toString()})
    }).on('error',reject)
  })
  return Object.assign(ask,{base,server})
}

test('only a URL that names the bytes being sent is kept for good',async t=>{
  const root=temporary(t),hash=sha('{"a":1}')
  for(const name of [hash+'.json','0_0_'+hash+'.json','plain.json',sha('other')+'.json','index.html'])put(root,name,'{"a":1}')
  const ask=await serve(t,root)
  for(const url of [hash+'.json','0_0_'+hash+'.json','plain.json?v='+hash,'plain.json?v='+hash.slice(0,12)]){
    // The first reply measures the file and the next ones remember it.
    for(let i=0;i<2;i++)assert.equal((await ask(url)).cache,forever,url)
    const {tag}=await ask(url),again=await ask(url,{tag})
    assert.deepEqual([again.status,again.cache],[304,forever])
  }
  for(const url of ['plain.json','plain.json?v=','plain.json?v='+hash.slice(0,8),'plain.json?v='+sha('next').slice(0,12),
    sha('other')+'.json','','index.html?v='+hash]){
    const reply=await ask(url)
    assert.deepEqual([reply.status,reply.cache,reply.text],[200,'no-cache','{"a":1}'],url)
  }
  assert.equal((await ask('missing.json?v='+hash)).status,404)
  assert.deepEqual(await ask('plain.json',{method:'HEAD'}),{status:200,cache:'no-cache',tag:'"'+hash+'"',text:''})
})

test('an old compressed copy beside a new original is never kept for good',async t=>{
  const root=temporary(t),name=sha('new')+'.json'
  put(root,name,'new')
  put(root,name+'.gz',gzipSync('old'))
  const ask=await serve(t,root)
  assert.equal((await ask(name)).cache,forever)
  const reply=await ask(name,{encoding:'gzip'})
  assert.deepEqual([reply.text,reply.cache],['old','no-cache'])
  put(root,name+'.gz',gzipSync('new'))
  const fixed=await ask(name,{encoding:'gzip',tag:reply.tag})
  assert.deepEqual([fixed.status,fixed.text,fixed.cache],[200,'new',forever])
  put(root,name+'.br','damaged')
  const damaged=await ask(name,{encoding:'br'})
  assert.deepEqual([damaged.status,damaged.text,damaged.cache],[200,'damaged','no-cache'])
})

test('a player who leaves before the reply starts does not leave the file open',async t=>{
  // Makes looking a file up take long enough to leave in, and counts the files still open.
  const ask=await serve(t,join(import.meta.dirname,'..'),`import fs from 'node:fs'
    import {syncBuiltinESMExports} from 'node:module'
    const {open}=fs.promises
    let held=0
    fs.promises.open=async(...args)=>{
      const handle=await open(...args),stat=handle.stat.bind(handle)
      held++;handle.on('close',()=>held--)
      handle.stat=async options=>{const s=await stat(options);await new Promise(r=>setTimeout(r,60));return s}
      return handle
    }
    syncBuiltinESMExports()
    process.on('message',()=>process.send(held));process.channel.unref()`)
  const held=async()=>{ask.server.send('');return (await once(ask.server,'message'))[0]}
  // From the second request on the server knows this file and streams it.
  const whole=await ask('package.json')
  await Promise.all(Array.from({length:8},()=>new Promise(resolve=>{
    const req=get(ask.base+'package.json').on('error',()=>{}).on('close',resolve)
    setTimeout(()=>req.destroy(),20)
  })))
  assert(await held()>0,'they left while the server was still looking')
  await new Promise(r=>setTimeout(r,300))
  assert.equal(await held(),0)
  assert.deepEqual(await ask('package.json'),whole)
})

test('a deploy under the running server resends only what changed, and a rollback is exact',async t=>{
  const dir=temporary(t),live=join(dir,'dist')
  const release=(name,value,time)=>{
    for(const [file,text] of [['same.json','same'],['tile.json',value]])for(const [end,bytes] of [['',text],['.gz',gzipSync(text)]]){
      put(dir,join(name,file+end),bytes)
      utimesSync(join(dir,name,file+end),time,time)
    }
  }
  const point=name=>{symlinkSync(name,join(dir,'next'),'dir');renameSync(join(dir,'next'),live)}
  // The changed file keeps its size and modification time.
  release('build-a','tile 1',1)
  release('build-b','tile 2',1)
  utimesSync(join(dir,'build-b/same.json.gz'),9,9)
  // Let the files settle so that the server remembers them.
  await new Promise(r=>setTimeout(r,2100))
  point('build-a')
  const ask=await serve(t,live),gzip={encoding:'gzip'},v=text=>'tile.json?v='+sha(text).slice(0,12)
  const same=await ask('same.json',gzip),tile=await ask('tile.json',gzip)
  assert.equal((await ask(v('tile 1'),gzip)).cache,forever)
  // A page from the new build can arrive just before its files do.
  const early=await ask(v('tile 2'),gzip)
  assert.deepEqual([early.text,early.cache],['tile 1','no-cache'])
  point('build-b')
  assert.equal((await ask('same.json',{...gzip,tag:same.tag})).status,304)
  const next=await ask('tile.json',{...gzip,tag:tile.tag})
  assert.deepEqual([next.status,next.text],[200,'tile 2'])
  const settled=await ask(v('tile 2'),{...gzip,tag:early.tag})
  assert.deepEqual([settled.status,settled.text,settled.cache],[200,'tile 2',forever])
  // A page still open from the old build gets what there is, for this once.
  const late=await ask(v('tile 1'),gzip)
  assert.deepEqual([late.text,late.cache],['tile 2','no-cache'])
  point('build-a')
  const back=await ask(v('tile 1'),gzip)
  assert.deepEqual([back.text,back.cache],['tile 1',forever])
})

test('the build lists one version per file and the server agrees with each of them',async t=>{
  const cwd=process.cwd(),dir=temporary(t)
  symlinkSync(join(cwd,'node_modules'),join(dir,'node_modules'),'junction')
  for(const name of ['build','server','conditions'])put(dir,'tools/'+name+'.mjs',readFileSync('tools/'+name+'.mjs'))
  const named='assets/'+sha('named')+'.json',revision='assets/'+sha('not this')+'.json'
  for(const [name,text] of [['assets/one.json','1'],['assets/deep/two.glb','2'],['root.glb','3'],['assets/hum.mp3','4'],
    [named,'named'],[revision,'5']])put(dir,'public/'+name,text)
  put(dir,'src/main.ts','import "./main.css";console.log(42)')
  put(dir,'src/main.css','body{color:red}')
  put(dir,'REFERENCES.md','')
  copyFileSync('index.html',join(dir,'index.html'))
  process.chdir(dir)
  const view=()=>withViewBuild(dir,async root=>{
    const context={}
    runInNewContext(readFileSync(join(root,'assets/versions.js'),'utf8'),context)
    const list=Object.entries(context.assetVersions).flatMap(([folder,files])=>Object.entries(files).map(([name,v])=>[folder+name,v]))
    const html=readFileSync(join(root,'index.html'),'utf8')
    const stamps=[...html.matchAll(/"([^"?]+\?v=[^"]+)"/g)].map(m=>m[1])
    assert.deepEqual(stamps.map(s=>s.split('?')[0]),['main.css','assets/versions.js','main.js'])
    const ask=await serve(t,root)
    for(const url of [...list.map(([name,v])=>name.slice(1)+'?v='+v),...stamps])
      for(const encoding of ['identity','gzip'])assert.equal((await ask(url,{encoding})).cache,forever,url)
    return {list:Object.fromEntries(list),stamps}
  })
  try{
    const first=await view()
    for(const name of ['assets/one.json','assets/deep/two.glb','root.glb',revision])assert.ok(first.list['/'+name],name)
    for(const name of [named,'assets/hum.mp3','main.js','index.html'])assert.equal(first.list['/'+name],undefined,name)
    assert.deepEqual(await view(),first)
    put(dir,'public/assets/one.json','9')
    const next=await view()
    assert.notEqual(next.list['/assets/one.json'],first.list['/assets/one.json'])
    assert.deepEqual({...next.list,'/assets/one.json':0},{...first.list,'/assets/one.json':0})
    assert.deepEqual([next.stamps[0],next.stamps[2]],[first.stamps[0],first.stamps[2]])
  }finally{process.chdir(cwd)}
})

test('every loader in the game bundle asks for the version the build listed',async()=>{
  const {outputFiles}=await build({
    stdin:{resolveDir:process.cwd(),loader:'ts',contents:`
      import {FileLoader,DefaultLoadingManager} from 'three'
      import {versioned} from './src/asset-versions.ts'
      DefaultLoadingManager.setURLModifier(versioned)
      globalThis.run=async()=>{await fetch('/assets/a.json');await fetch('/assets/new.json');await fetch('/conditions')
        await fetch('/assets/a.json?v=1');await new FileLoader().loadAsync('/assets/a.json')}`},
    bundle:true,write:false,inject:['./tools/browser-assets.mjs']
  })
  const run=async(hostname,assetVersions)=>{
    const urls=[]
    const context={console,Headers,Response,AbortController,AbortSignal,assetVersions,location:{hostname},Request:class{constructor(url){this.url=url}},
      fetch:async input=>{urls.push(input.url??input);return new Response('{}')}}
    runInNewContext(outputFiles[0].text,context)
    await context.run()
    return urls
  }
  const plain=['/assets/a.json','/assets/new.json','/conditions','/assets/a.json?v=1','/assets/a.json']
  const list={'/assets/':{'a.json':'0123456789ab'}}
  assert.deepEqual(await run('walk.test',list),['/assets/a.json?v=0123456789ab',...plain.slice(1,4),'/assets/a.json?v=0123456789ab'])
  // Without the list, and for checks on this machine, the game asks as it always did.
  assert.deepEqual(await run('walk.test'),plain)
  assert.deepEqual(await run('127.0.0.1',list),plain)
})

test('no asset request overrules the cache policy of the server',()=>{
  // Live weather is never kept. World streaming asks past the cache only when a file fails its digest.
  const forced=readdirSync('src',{recursive:true}).filter(f=>f.endsWith('.ts')&&/cache:\s*['"]/.test(readFileSync(join('src',f),'utf8'))).sort()
  assert.deepEqual(forced,['things/world-streaming/index.ts','weather.ts'])
})
