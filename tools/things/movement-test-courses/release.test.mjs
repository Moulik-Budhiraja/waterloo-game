import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'

// Import the build module from the checks just as the real capture tools do.
// A top-level await cycle here exits before either report can be published.
test('the same private candidate must clear both gates before promotion',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'movement-build-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  function file(path,text){
    const target=join(cwd,path)
    mkdirSync(dirname(target),{recursive:true})
    writeFileSync(target,text)
  }
  file('package.json','{"type":"module"}')
  file('src/main.ts','import "./main.css"')
  file('src/main.css','body {color:red}')
  file('index.html','__BUILD__')
  file('REFERENCES.md','test')
  file('dist/state','previous')
  file('public/state','candidate')
  symlinkSync(resolve('node_modules'),join(cwd,'node_modules'),'junction')
  file('tools/things/localized-text-system/inventory.mjs','export function report(){}')
  for(const name of ['build','build-stages'])copyFileSync('tools/'+name+'.mjs',join(cwd,'tools',name+'.mjs'))
  for(const [path,fn] of [['performance-budget/certify','checkBuild'],['movement-test-courses/check','checkCandidate']]){
    file('tools/things/'+path+'.mjs',`
      import {appendFileSync,readFileSync} from 'node:fs'
      import {withStagedViews} from '../../build.mjs'
      export function ${fn}(root){
        return withStagedViews(root,()=>{
          if(readFileSync(root+'/state','utf8')!=='candidate')throw Error('Wrong build')
          appendFileSync('order','${fn} '+root+'\\n')
          return Number(process.env.${fn})
        })
      }`)
  }
  for(const [budget,movement,code] of [[0,2,2],[2,0,2],[2,1,1],[0,0,0]]){
    file('order','')
    const run=spawnSync(process.execPath,['tools/build.mjs'],{cwd,encoding:'utf8',timeout:30000,
      env:{...process.env,checkBuild:String(budget),checkCandidate:String(movement)}})
    assert.equal(run.status,code,run.stderr)
    const logs=readFileSync(join(cwd,'order'),'utf8').trim().split('\n').map(l=>l.split(' '))
    assert.deepEqual(logs.map(l=>l[0]),['checkBuild','checkCandidate'])
    assert.equal(logs[0][1],logs[1][1])
    assert.equal(readFileSync(join(cwd,'dist/state'),'utf8'),code?'previous':'candidate')
  }
})
