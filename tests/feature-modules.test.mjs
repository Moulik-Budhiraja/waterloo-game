import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,symlinkSync,utimesSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {featureCatalogue,withViewBuild} from '../tools/build.mjs'
import {release} from '../tools/world/mirror.mjs'
import {discover} from '../tools/things/feature-modules/discover.mjs'

const host='src/things/feature-modules',placeholder=host+'/catalogue.ts'
function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'feature discovery-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  function add(id,name='feature.ts',source='export default '+JSON.stringify(id)){
    const path=join(root,'src/things',id,name)
    mkdirSync(dirname(path),{recursive:true})
    writeFileSync(path,source)
    return path
  }
  return {root,add}
}

test('empty, direct and legacy entries use exact ASCII keys and literal relative imports',t=>{
  const {root,add}=fixture(t)
  const empty=discover(root)
  add('helper','nested/feature.ts')
  add('no-entry','feature.test.ts')
  assert.equal(discover(root),empty)
  const ids=['0','a','a-2','a1','constructor','z'.repeat(60)]
  for(const id of ids.toReversed())add(id)
  add('feature-modules/legacy/b')
  add('feature-modules/elsewhere/c')
  const source=discover(root)
  assert.deepEqual([...source.matchAll(/\["([^"]+)"/g)].map(m=>m[1]),ids.toSpliced(4,0,'b'))
  assert.ok(source.includes('import("./legacy/b/feature.ts")'))
  assert.ok(source.includes('import("../constructor/feature.ts")'))
})

test('invalid entries identify the offending paths',t=>{
  for(const id of ['a'.repeat(61),'Upper','two--parts','-bad','bad-','bad_name','é','feature-modules']){
    const {root,add}=fixture(t)
    add(id)
    assert.throws(()=>discover(root),e=>e.message.includes('src/things/'+id+'/feature.ts'))
  }
  const {root,add}=fixture(t)
  const wrong=add('a','Feature.ts')
  assert.throws(()=>discover(root),/a\/Feature.ts/)
  rmSync(wrong)
  const target=add('z')
  symlinkSync(target,wrong.replace('Feature.ts','feature.ts'))
  assert.throws(()=>discover(root),/a\/feature.ts/)
  rmSync(dirname(wrong),{recursive:true})
  symlinkSync(dirname(target),dirname(wrong),'junction')
  assert.throws(()=>discover(root),/src\/things\/a/)
  rmSync(dirname(wrong))
  add('feature-modules/legacy/z')
  assert.throws(()=>discover(root),e=>['src/things/z/feature.ts','legacy/z/feature.ts'].every(p=>e.message.includes(p)))
})

async function inspect(out,ids){
  assert.deepEqual(readdirSync(out).filter(f=>f.endsWith('.js')),['main.js'])
  const js=readFileSync(join(out,'main.js'))
  assert.deepEqual(gunzipSync(readFileSync(join(out,'main.js.gz'))),js)
  assert.deepEqual(brotliDecompressSync(readFileSync(join(out,'main.js.br'))),js)
  const {catalogue}=await import('data:text/javascript;base64,'+js.toString('base64'))
  assert.deepEqual(catalogue.map(([id])=>id),ids)
  for(const [id,load] of catalogue)assert.equal((await load()).default,id)
}

test('release and simultaneous views rebuild independent catalogues without touching source',async t=>{
  const {root,add}=fixture(t)
  const cwd=process.cwd()
  symlinkSync(join(cwd,'node_modules'),join(root,'node_modules'),'junction')
  for(const path of ['tools/build.mjs','tools/things/feature-modules/discover.mjs',placeholder]){
    mkdirSync(join(root,dirname(path)),{recursive:true})
    copyFileSync(path,join(root,path))
  }
  mkdirSync(join(root,'public'))
  const original=readFileSync(placeholder,'utf8')
  process.chdir(root)
  try{
    writeFileSync('index.html','__BUILD__')
    writeFileSync('REFERENCES.md','')
    writeFileSync('src/main.css','body{color:red}')
    writeFileSync('src/main.ts','import "./main.css"; export {catalogue} from "./things/feature-modules/catalogue.ts"')
    const buildRelease=()=>execFileSync(process.execPath,['tools/build.mjs'],{stdio:'pipe'})
    buildRelease()
    await inspect('dist',[])
    await withViewBuild(root,out=>inspect(out,[]))
    add('zeta')
    const alpha=add('alpha')
    add('skip','nested/feature.ts')
    add('empty','index.ts')
    buildRelease()
    const stamp=readFileSync('dist/index.html','utf8')
    await inspect('dist',['alpha','zeta'])
    await withViewBuild(root,async first=>{
      await inspect(first,['alpha','zeta'])
      rmSync(alpha)
      for(const ext of ['gz','br'])utimesSync('dist/main.js.'+ext,2e9,2e9)
      buildRelease()
      assert.notEqual(readFileSync('dist/index.html','utf8'),stamp)
      await inspect('dist',['zeta'])
      await withViewBuild(root,second=>inspect(second,['zeta']))
      await inspect(first,['alpha','zeta'])
    })
    assert.equal(readFileSync(placeholder,'utf8'),original)
    assert.deepEqual(readdirSync(host),['catalogue.ts'])
  }finally{process.chdir(cwd)}
})

test('the supplied root controls discovery and resolution even from slash',async t=>{
  const {root,add}=fixture(t)
  const path=add('feature-modules','catalogue.ts','throw Error("unprocessed")')
  add('broken','feature.ts','import "./absent.ts"')
  const options={absWorkingDir:'/',entryPoints:[path],bundle:true,write:false,format:'esm',logLevel:'silent',plugins:[featureCatalogue(root)]}
  await assert.rejects(build(options),/broken\/feature.ts/)
  add('broken','feature.ts','throw Error("deferred")')
  add('ok')
  const result=await build(options)
  const {catalogue}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
  await assert.rejects(catalogue[0][1](),/deferred/)
  assert.equal((await catalogue[1][1]()).default,'ok')
})

test('a generator-only correction triggers a release build',async t=>{
  const {root}=fixture(t)
  writeFileSync(join(root,'served-revision'),'before')
  const path='tools/things/feature-modules/discover.mjs'
  const repo={
    text:(...args)=>args.includes(path)?path:'',
    materialize(){throw Error('reached build')}
  }
  await assert.rejects(release(async()=>({mirror:'after'}),repo,root),/reached build/)
  assert.equal(readFileSync(join(root,'served-revision'),'utf8'),'before')
})
