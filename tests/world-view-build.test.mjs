import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {get} from 'node:http'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,symlinkSync,utimesSync,writeFileSync} from 'node:fs'
import {brotliCompressSync,brotliDecompressSync,gunzipSync,gzipSync} from 'node:zlib'
import {copyTree,withViewBuild} from '../tools/build.mjs'

// Keep these fake captures out of the machine's shared browser slots.
process.env.BROWSER_SLOT_DIR=mkdtempSync(join(tmpdir(),'view-slots-'))
test.after(()=>rmSync(process.env.BROWSER_SLOT_DIR,{recursive:true,force:true}))

const asset='assets/nested/map.bin',removed='assets/nested/old.json'
const original=Buffer.from('first'),updated=Buffer.from('later')

function fixture(t){
  const cwd=process.cwd(),dir=mkdtempSync(join(tmpdir(),'view build-'))
  t.after(()=>{process.chdir(cwd);rmSync(dir,{recursive:true,force:true})})
  symlinkSync(join(cwd,'node_modules'),join(dir,'node_modules'),'junction')
  mkdirSync(join(dir,'tools'))
  for(const name of ['build','build-stages','server','conditions','play'])copyFileSync('tools/'+name+'.mjs',join(dir,'tools',name+'.mjs'))
  process.chdir(dir)
  mkdirSync('public/assets/nested',{recursive:true})
  writeFileSync('public/'+asset,original)
  writeFileSync('public/'+removed,'{}')
  mkdirSync('src')
  writeFileSync('src/main.ts','import "./main.css";console.log(42)')
  writeFileSync('src/main.css','body {color:red}')
  writeFileSync('index.html','test __BUILD__')
  writeFileSync('REFERENCES.md','test')
  return dir
}

for(const reject of ['performance','movement'])test('the '+reject+' checker can import the staged build helpers and reject promotion',t=>{
  const dir=fixture(t)
  writeFileSync('package.json','{}')
  mkdirSync('tools/things/localized-text-system',{recursive:true})
  writeFileSync('tools/things/localized-text-system/inventory.mjs','export function report(){}')
  for(const [name,path,check]of [['performance','performance-budget/certify','checkBuild'],['movement','movement-test-courses/check','checkCandidate']]){
    mkdirSync('tools/things/'+path.split('/')[0],{recursive:true})
    writeFileSync('tools/things/'+path+'.mjs',`
      import {withStagedViews,withViewBuild} from '../../build.mjs'
      import {writeFileSync,realpathSync} from 'node:fs'
      export const ${check}=root=>withStagedViews(root,()=>withViewBuild('.',view=>{
        if(view!==realpathSync(root))throw Error('Expected the staged game')
        writeFileSync('${name}.checked',view)
        return ${reject===name?1:0}
      }))
    `)
  }
  assert.throws(()=>execFileSync(process.execPath,['tools/build.mjs'],{stdio:'pipe'}),{status:1})
  const staged=readFileSync('performance.checked','utf8')
  assert.match(staged,/dist[.]stage-/)
  assert.equal(readFileSync('movement.checked','utf8'),staged)
  assert.equal(existsSync('dist'),false)
  assert.deepEqual(readdirSync(dir).filter(f=>f.startsWith('dist.stage-')),[])
})

test('local play serves the current sources on loopback and cleans up without touching dist',async t=>{
  const dir=fixture(t)
  mkdirSync('dist')
  writeFileSync('dist/index.html','previous release')
  const game=spawn(process.execPath,['tools/play.mjs'],{
    env:{...process.env,TMPDIR:dir,TEMP:dir,TMP:dir,HOST:'192.0.2.1',PORT:'0'},stdio:['ignore','pipe','pipe']
  })
  const exit=once(game,'exit')
  try{
    const [line]=await Promise.race([once(game.stdout,'data',{signal:AbortSignal.timeout(15000)}),
      exit.then(()=>{throw Error('Local game exited before serving')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    const response=await fetch(url)
    assert.match(await response.text(),/^test [a-f0-9]{12}$/)
    assert.equal(readdirSync(dir).filter(f=>f.startsWith('.view-')).length,1)
  }finally{
    game.kill()
    await exit
  }
  assert.equal(readFileSync('dist/index.html','utf8'),'previous release')
  assert.deepEqual(readdirSync(dir).filter(f=>f.startsWith('.view-')),[])
})

async function checkServer(root,expected,{deleted=false,plain=false}={}){
  const args=root?['--view-root',root]:[]
  const server=spawn(process.execPath,['tools/server.mjs',...args],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
  })
  const exit=once(server,'exit')
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),exit.then(()=>{throw Error('Server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    for(const [encoding,decode] of [['identity',x=>x],['gzip',gunzipSync],['br',brotliDecompressSync]]){
      for(const file of deleted?[asset,removed]:[asset]){
        const response=await new Promise((resolve,reject)=>{
          get(url+file,{headers:{'Accept-Encoding':encoding}},resolve).on('error',reject)
        })
        const chunks=[]
        for await(const chunk of response)chunks.push(chunk)
        assert.equal(response.statusCode,file===removed?404:200)
        if(file===asset){
          assert.equal(response.headers['content-encoding']??'identity',plain?'identity':encoding)
          assert.deepEqual(plain?Buffer.concat(chunks):decode(Buffer.concat(chunks)),expected)
        }
      }
    }
  }finally{server.kill();await exit}
}

test('view rebuilds isolate old compressed files, concurrent captures and release output',async t=>{
  const dir=fixture(t)
  execFileSync(process.execPath,['tools/build.mjs'])
  await checkServer(null,original)
  await withViewBuild(dir,async first=>{
    await checkServer(first,original)
    writeFileSync('public/'+asset,updated)
    utimesSync('public/'+asset,1,1)
    rmSync('public/'+removed)
    // Force stale, newer sidecars into even a freshly copied tree.
    for(const suffix of ['.gz','.br'])copyFileSync(join(first,asset+suffix),'public/'+asset+suffix)
    for(let i=0;i<2;i++)await withViewBuild(dir,async next=>{
      assert.notEqual(first,next)
      await checkServer(next,updated,{deleted:true})
      writeFileSync(join(next,asset),'other')
      assert.deepEqual(readFileSync('public/'+asset),updated)
    },{compressed:true})
    await checkServer(first,original)
    await checkServer(null,original)
  },{compressed:true})
  assert.deepEqual(readdirSync(dir).filter(f=>f.startsWith('.view-')),[])
})

test('ordinary captures skip compression and never serve a planted sidecar',async t=>{
  const dir=fixture(t),lone='assets/nested/archive.json.gz'
  for(const [suffix,encode] of [['.gz',gzipSync],['.br',brotliCompressSync]]){
    writeFileSync('public/'+asset+suffix,encode(updated))
    writeFileSync('public/index.html'+suffix,encode('old page'))
  }
  // A compressed file with no original beside it is an asset in its own right.
  writeFileSync('public/'+lone,gzipSync('{}'))
  await withViewBuild(dir,async root=>{
    await checkServer(root,original,{plain:true})
    assert.deepEqual(readdirSync(root,{recursive:true}).filter(f=>/\.(gz|br)$/.test(f)),[join(lone)])
    assert.deepEqual(readFileSync(join(root,lone)),readFileSync('public/'+lone))
  })
  assert.ok(existsSync('public/'+asset+'.br'),'Only the staged copy may be cleaned')
})

test('partial clones are discarded and failed builds and captures clean up',async t=>{
  const dir=fixture(t)
  function interrupted(out){
    mkdirSync(out)
    writeFileSync(join(out,'stale.bin.gz'),'partial')
    throw Error('clone unavailable')
  }
  await withViewBuild(dir,root=>checkServer(root,original,{plain:true}),{clone:null})
  await withViewBuild(dir,async root=>{
    assert.ok(!existsSync(join(root,'stale.bin.gz')))
    await checkServer(root,original,{plain:true})
  },{clone:interrupted})
  await assert.rejects(withViewBuild(dir,()=>{throw Error('capture failed')}),/capture failed/)
  await assert.rejects(withViewBuild('public/assets',()=>assert.fail('recursive copy')),/outside public/)
  await assert.rejects(withViewBuild(dir,()=>assert.fail('served incomplete output'),{clone(out){
    rmSync('public',{recursive:true})
    interrupted(out)
  }}),{code:'ENOENT'})
  assert.deepEqual(readdirSync(dir).filter(f=>f.startsWith('.view-')),[])
})

test('one failed copy rejects after the other copies settle',async t=>{
  const dir=fixture(t),out=join(dir,'copy')
  for(let i=0;i<40;i++)writeFileSync('public/assets/'+i+'.bin',Buffer.alloc(200000,i))
  await copyTree('public',out)
  assert.deepEqual(readdirSync(out,{recursive:true}).sort(),readdirSync('public',{recursive:true}).sort())
  assert.deepEqual(readFileSync(join(out,'assets/39.bin')),readFileSync('public/assets/39.bin'))
  rmSync(out,{recursive:true})
  mkdirSync(join(out,'assets/0.bin'),{recursive:true})
  await assert.rejects(copyTree('public',out))
  rmSync(out,{recursive:true})
  await new Promise(done=>setTimeout(done,50))
  assert.equal(existsSync(out),false)
})
