import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {appendFileSync,chmodSync,copyFileSync,cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,rmSync,symlinkSync,utimesSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,relative,resolve} from 'node:path'

const limit={timeout:120000}
const sha=data=>createHash('sha256').update(data).digest('hex')
function tree(root){
  return Object.fromEntries(readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>!e.isDirectory())
    .map(e=>join(e.parentPath,e.name)).sort().map(path=>[relative(root,path).replaceAll('\\','/'),sha(readFileSync(path))]))
}
function clone(to){
  if(process.platform==='darwin')execFileSync('/bin/cp',['-cRp','public',to])
  else cpSync('public',to,{recursive:true})
}

// This runs every real stage three times, which is slow on a busy machine.
test('every input of the real stages is in its key, and reused output is identical',{timeout:600000},async t=>{
  const dir=realpathSync(mkdtempSync(join(tmpdir(),'build stages-')))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  process.env.BUILD_CACHE_DIR=join(dir,'cache')
  const {openCache,stageInputs}=await import('../tools/build-cache.mjs')
  const {stages}=await import('../tools/build-stages.mjs')
  const inputs=await stageInputs(),names=Object.keys(stages)
  assert.deepEqual(Object.keys(inputs),names)
  // esbuild reads these settings in its own process and does not list them as inputs.
  for(const name of ['streaming','navigation'])assert.ok(inputs[name].includes('tsconfig.json'),name)

  const direct=join(dir,'direct')
  clone(direct)
  const original=tree(direct),made={}
  let before=original
  for(const name of names){
    const report=join(dir,name+'.json')
    execFileSync(process.execPath,['tests/stage-recorder.mjs',name,direct,dir,report],{stdio:'pipe'})
    const {reads,hidden}=JSON.parse(readFileSync(report,'utf8')),after=tree(direct)
    assert.deepEqual(hidden,[],name+' depends on more than files')
    assert.ok(reads.length>5,name+' was not recorded')
    if(name==='navigation')assert.ok(reads.some(([file])=>file==='src/things/navigation/worker.ts'),'bundled files were not recorded')
    made[name]=Object.keys(after).filter(file=>after[file]!==before[file])
    const known=new Set([...inputs[name],'tools/build-stages.mjs'])
    const chained=new Set([...made[name],...made[stages[name].after]??[]])
    const missed=stages[name].memo?[]:reads.filter(([file])=>{
      if(known.has(file)||file==='public'||file.startsWith('public/')||/(^|\/)node_modules\//.test(file))return false
      const path=resolve(file)
      if(path.startsWith(direct)){
        // The key covers a staged file only while it still matches public, or
        // when this stage or the one it follows wrote it.
        const staged=relative(direct,path).replaceAll('\\','/')
        return (before[staged]!==original[staged]||!(staged in original))&&!chained.has(staged)
      }
      return !path.startsWith(dir)
    })
    assert.deepEqual(missed,[],name+' reads files its key does not cover')
    before=after
  }
  // The world packer also writes the walking routes, which the navigation stage repeats.
  assert.ok(made.streaming.length>1000)
  assert.ok(made.streaming.includes('assets/things/navigation/search.js'))

  for(const reused of [false,true]){
    const cache=await openCache(),out=join(dir,'cached-'+reused)
    try{
      clone(out)
      assert.ok(cache.unchanged())
      for(const name of names)assert.equal(await cache.run(name,{out,scratch:dir}),reused&&!stages[name].memo,name)
      cache.commit()
    }finally{cache.close()}
    assert.deepEqual(tree(out),before)
    rmSync(out,{recursive:true})
  }
  assert.equal(readdirSync(process.env.BUILD_CACHE_DIR).length,names.length)

  // Rows kept from an earlier audit must equal freshly found ones.
  const {audit}=await import('../tools/things/localized-text-system/inventory.mjs')
  const [file]=readdirSync(process.env.BUILD_CACHE_DIR).filter(name=>name.endsWith('.json'))
  const rows=JSON.parse(readFileSync(join(process.env.BUILD_CACHE_DIR,file),'utf8'))
  let found=0
  const kept=audit((path,source,find)=>{
    const row=rows[sha(path+'\0'+source)]
    if(!row)find(),found++
    return structuredClone(row)
  })
  assert.equal(found,0)
  assert.deepEqual(kept,JSON.parse(JSON.stringify(audit())))
})

// A small checkout with two chained stages that log each time they run.
function fixture(t){
  const dir=realpathSync(mkdtempSync(join(tmpdir(),'build cache-')))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path=(...names)=>join(dir,...names),write=(name,text)=>writeFileSync(path(name),text)
  for(const folder of ['tools','src','public','node_modules'])mkdirSync(path(folder))
  for(const name of readdirSync('node_modules'))if(name!=='.package-lock.json')symlinkSync(resolve('node_modules',name),path('node_modules',name),'junction')
  copyFileSync('node_modules/.package-lock.json',path('node_modules/.package-lock.json'))
  for(const name of ['build','build-cache','build-stage-worker','browser-slots'])copyFileSync('tools/'+name+'.mjs',path('tools',name+'.mjs'))
  write('src/main.ts','import "./main.css";console.log(42)')
  write('src/main.css','body {color:red}')
  write('index.html','test __BUILD__')
  write('REFERENCES.md','test')
  write('public/asset.txt','asset')
  write('public/page.txt','page')
  write('tools/data.txt','data')
  write('tools/shared.mjs',`export const mark='shared'`)
  write('tools/first.mjs',`import {appendFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
    import {mark} from './shared.mjs'
    export function pack(out){
      appendFileSync('ran','first\\n')
      if(process.env.FAIL)throw Error('stage failed')
      const text=[mark,readFileSync('public/asset.txt','utf8'),readFileSync('tools/data.txt','utf8')].join()
      if(process.env.MEDDLE)writeFileSync(process.env.MEDDLE,'edited during the build')
      mkdirSync(out+'/made',{recursive:true})
      writeFileSync(out+'/made/one.txt',text)
      writeFileSync(out+'/page.txt','page of '+text)
    }`)
  write('tools/second.mjs',`import {appendFileSync,readFileSync,writeFileSync} from 'node:fs'
    export function pack(out){
      appendFileSync('ran','second\\n')
      writeFileSync(out+'/page.txt',readFileSync(out+'/page.txt','utf8')+' linked')
    }`)
  write('tools/build-stages.mjs',`import {existsSync} from 'node:fs'
    const never={when:['never'],entries:[]}
    export const stages={text:never,campus:never,
      streaming:{when:['tools'],entries:['tools/first.mjs'],data:['tools/data.txt','tools/optional.txt'],
        async run({out}){(await import('./first.mjs')).pack(out)}},
      navigation:{when:['tools'],entries:['tools/second.mjs'],after:'streaming',
        async run({out}){(await import('./second.mjs')).pack(out)}}}
    export const applies=stage=>stage.when.some(path=>existsSync(path))`)
  const env={...process.env,BUILD_CACHE_DIR:path('cache'),BUILD_CACHE_MB:'100',BROWSER_SLOT_DIR:path('slots'),BROWSER_SLOTS:'9'}
  function start(extra={}){
    const child=spawn(process.execPath,['--input-type=module','-e',`
      import {withViewBuild} from './tools/build.mjs'
      import {readFileSync} from 'node:fs'
      await withViewBuild('.',root=>console.log('RESULT '+JSON.stringify([readFileSync(root+'/page.txt','utf8'),readFileSync(root+'/made/one.txt','utf8')])))`],
      {cwd:dir,env:{...env,...extra},stdio:['ignore','pipe','pipe']})
    let text='',errors=''
    child.stdout.on('data',b=>text+=b)
    child.stderr.on('data',b=>errors+=b)
    return once(child,'close').then(([code])=>({code,errors,result:text.match(/^RESULT (.*)$/m)?.[1]&&JSON.parse(text.match(/^RESULT (.*)$/m)[1])}))
  }
  async function build(expected,extra){
    rmSync(path('ran'),{force:true})
    const {code,errors,result}=await start(extra)
    assert.equal(code,0,errors)
    const ran=existsSync(path('ran'))?readFileSync(path('ran'),'utf8').trim().split('\n'):[]
    if(expected)assert.deepEqual(result,['page of '+expected+' linked',expected])
    return {ran,errors}
  }
  const entries=()=>existsSync(path('cache'))?readdirSync(path('cache')):[]
  return {dir,env,path,write,start,build,entries}
}
const both=['first','second']

test('a stage reruns when any of its inputs change and at no other time',limit,async t=>{
  const f=fixture(t)
  assert.deepEqual((await f.build('shared,asset,data')).ran,both)
  assert.deepEqual((await f.build('shared,asset,data')).ran,[])
  f.write('src/main.ts','import "./main.css";console.log(43)')
  assert.deepEqual((await f.build('shared,asset,data')).ran,[])
  f.write('tools/shared.mjs',`export const mark='transitive'`)
  assert.deepEqual((await f.build('transitive,asset,data')).ran,both)
  f.write('tools/data.txt','declared')
  assert.deepEqual((await f.build('transitive,asset,declared')).ran,both)
  f.write('public/asset.txt','bytes')
  assert.deepEqual((await f.build('transitive,bytes,declared')).ran,both)
  for(const [name,text] of [['public/new.txt','new'],['tools/optional.txt','now present']]){
    f.write(name,text)
    assert.deepEqual((await f.build('transitive,bytes,declared')).ran,both,name)
  }
  appendFileSync(f.path('node_modules/.package-lock.json'),'\n')
  assert.deepEqual((await f.build('transitive,bytes,declared')).ran,both)
  // Only the later stage's own code changed, so the earlier one is reused.
  appendFileSync(f.path('tools/second.mjs'),'\n')
  assert.deepEqual((await f.build('transitive,bytes,declared')).ran,['second'])
  // Going back finds the first result again.
  f.write('public/asset.txt','asset');rmSync(f.path('public/new.txt'));rmSync(f.path('tools/optional.txt'))
  copyFileSync('node_modules/.package-lock.json',f.path('node_modules/.package-lock.json'))
  f.write('tools/data.txt','data');f.write('tools/shared.mjs',`export const mark='shared'`)
  assert.deepEqual((await f.build('shared,asset,data')).ran,['second'])
})

test('a result is dropped when the checkout changes during its build',limit,async t=>{
  const f=fixture(t)
  for(const file of ['public/asset.txt','tools/data.txt','tools/shared.mjs','public/added.txt','node_modules/.package-lock.json']){
    const saved=existsSync(f.path(file))&&readFileSync(f.path(file))
    assert.deepEqual((await f.build('shared,asset,data',{MEDDLE:file})).ran,both,file)
    assert.deepEqual(f.entries(),[],file)
    if(saved)writeFileSync(f.path(file),saved)
    else rmSync(f.path(file))
  }
  assert.deepEqual((await f.build('shared,asset,data')).ran,both)
  assert.deepEqual((await f.build('shared,asset,data')).ran,[])
})

test('failed stages, damaged entries and an unusable folder never change a result',limit,async t=>{
  const f=fixture(t)
  const failed=await f.start({FAIL:'1'})
  assert.equal(failed.code,1)
  assert.match(failed.errors,/stage failed/)
  assert.deepEqual(f.entries(),[])
  await f.build('shared,asset,data')
  const entry=f.path('cache',f.entries().find(name=>name.startsWith('streaming-')))
  for(const [file,damage] of [['files/0',path=>writeFileSync(path,'wrong')],['files/1',path=>rmSync(path)],['manifest.json',path=>writeFileSync(path,'{"files":')]]){
    damage(join(entry,file))
    const {ran,errors}=await f.build('shared,asset,data')
    assert.deepEqual(ran,['first'],file)
    assert.match(errors,/Rebuilding a damaged cache entry/)
    assert.deepEqual((await f.build('shared,asset,data')).ran,[])
  }
  f.write('file','')
  for(let i=0;i<2;i++)assert.deepEqual((await f.build('shared,asset,data',{BUILD_CACHE_DIR:f.path('file/cache')})).ran,both)
  // A cache folder that is really a file exists but cannot hold the audit's rows.
  f.write('tools/build-stages.mjs',readFileSync(f.path('tools/build-stages.mjs'),'utf8').replace('text:never',
    `text:{when:['tools'],entries:['tools/shared.mjs'],memo:true,async run({memo=(_file,_source,find)=>find()}){memo('a.ts','source',()=>['row'])}}`))
  const unkept=await f.build('shared,asset,data',{BUILD_CACHE_DIR:f.path('file')})
  assert.deepEqual(unkept.ran,both)
  assert.match(unkept.errors,/could not keep the text rows/)
  // Windows and root ignore these permissions.
  if(process.platform!=='win32'&&process.getuid()!==0){
    mkdirSync(f.path('locked'));chmodSync(f.path('locked'),0o600)
    const locked=await f.build('shared,asset,data',{BUILD_CACHE_DIR:f.path('locked')})
    chmodSync(f.path('locked'),0o700)
    assert.deepEqual(locked.ran,both)
  }
  assert.deepEqual((await f.build('shared,asset,data',{BUILD_CACHE_MB:'0'})).ran,both)
  const bad=await f.start({BUILD_CACHE_MB:'lots'})
  assert.equal(bad.code,1)
  assert.match(bad.errors,/BUILD_CACHE_MB must be a number/)
})

test('builds can share one cache, which stays within its limit',limit,async t=>{
  const f=fixture(t)
  for(const run of await Promise.all(Array.from({length:5},()=>f.start()))){
    assert.equal(run.code,0,run.errors)
    assert.deepEqual(run.result,['page of shared,asset,data linked','shared,asset,data'])
  }
  assert.deepEqual(f.entries().map(name=>name.split('-')[0]).sort(),['navigation','streaming'])
  assert.deepEqual((await f.build('shared,asset,data')).ran,[])
  const old=new Date(Date.now()-7200000),[first]=f.entries()
  utimesSync(f.path('cache',first),old,old)
  // An interrupted build leaves its unfinished entry. Another may still be at work.
  for(const [name,time] of [['.tmp-old',old],['.tmp-new',new Date()]]){
    mkdirSync(f.path('cache',name))
    utimesSync(f.path('cache',name),time,time)
  }
  const kept=new Set(f.entries())
  f.write('tools/data.txt','other')
  await f.build('shared,asset,other')
  assert.ok(!f.entries().includes('.tmp-old')&&f.entries().includes('.tmp-new'))
  assert.equal(f.entries().length,5)
  // Four entries of about 40 bytes do not fit in 100. The least recently used go.
  f.write('tools/data.txt','third')
  await f.build('shared,asset,third',{BUILD_CACHE_MB:'0.0001'})
  const left=f.entries().filter(name=>!name.startsWith('.tmp-'))
  assert.ok(left.length>=1&&left.length<=2)
  assert.ok(left.every(name=>!kept.has(name)))
})

test('a release always runs every stage and never opens the cache',limit,async t=>{
  const f=fixture(t)
  await f.build('shared,asset,data')
  const before=tree(f.path('cache'))
  for(let i=0;i<2;i++){
    rmSync(f.path('ran'),{force:true})
    execFileSync(process.execPath,['tools/build.mjs'],{cwd:f.dir,env:{...f.env,BUILD_CACHE_MB:'unreadable if opened'},stdio:'pipe'})
    assert.deepEqual(readFileSync(f.path('ran'),'utf8').trim().split('\n'),both)
    assert.equal(readFileSync(f.path('dist/page.txt'),'utf8'),'page of shared,asset,data linked')
  }
  assert.deepEqual(tree(f.path('cache')),before)
})
