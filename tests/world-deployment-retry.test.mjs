import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'

const child=fileURLToPath(new URL('../tools/world/findings/deployment-retry-window/poll.mjs',import.meta.url))
const failure='release-failure.json'
function setup(t,mode='proposed',input){
 const cwd=mkdtempSync(join(tmpdir(),'release fixture '))
 t.after(()=>rmSync(cwd,{recursive:true,force:true}))
 const file=name=>join(cwd,name)
 const env={PATH:process.env.PATH,HOME:cwd,TMPDIR:cwd,GIT_CONFIG_NOSYSTEM:'1'}
 const write=(name,value)=>writeFileSync(file(name),value)
 const read=name=>readFileSync(file(name),'utf8')
 mkdirSync(file('repo/src'),{recursive:true})
 const git=(...args)=>execFileSync('git',args,{cwd:file('repo'),env,encoding:'utf8'}).trim()
 git('init','-q')
 function commit(name,value){
  write('repo/'+name,value)
  git('add',name)
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm',value)
  return git('rev-parse','HEAD')
 }
 const old=commit('src/game','old')
 const docs=commit('README.md','docs')
 // An isolated build input changes while the staged game file stays at 'old'.
 let budget
 if(input){
  mkdirSync(dirname(file('repo/'+input)),{recursive:true})
  budget=commit(input,'budget')
 }
 const a=commit('src/game','a')
 const b=commit('src/game','b')
 write('served-revision',old+'\n')
 mkdirSync(file('served'))
 write('served/index.html','old game\n')
 write('attempts','')
 write('deploys','')
 writeFileSync(file('npm'),`#!/bin/sh
[ "$*" = "run deploy" ] || exit 90
read -r game < ../served/index.html && [ "$game" = "old game" ] || exit 91
read -r version < src/game || :
echo "$version" >> ../deploys
[ -f ../pass ] || exit 42
`,{mode:0o755})
 function poll(seconds,head=a,outcome='fail',duration=0,fault=''){
  const before=read('served-revision')
  const version=head===a?'a':head===b?'b':'old'
  write('candidate',version)
  const attempts=read('attempts'),deploys=read('deploys')
  const result=spawnSync(process.execPath,[child,mode,head,String(seconds),String(duration),fault],
   {cwd,env,encoding:'utf8',timeout:10000})
  const success=['pass','skip'].includes(outcome)
  assert.equal(result.status,success?0:outcome==='interrupt'?77:1,result.stderr||String(result.error))
  if(outcome==='fail')assert.match(result.stderr,/Command failed: npm run deploy/)
  if(outcome==='defer'){
   assert.ok(result.stderr.includes('Deployment failed for '+head))
   assert.ok(result.stderr.includes(new Date(JSON.parse(read(failure)).failedAt+600000).toISOString()))
  }
  const tried=!['skip','defer'].includes(outcome)
  assert.equal(read('attempts'),attempts+(tried?seconds+'\n':''))
  assert.equal(read('deploys'),deploys+(tried?version+'\n':''))
  assert.equal(read('served-revision'),success?head+'\n':before)
  assert.equal(read('served/index.html'),'old game\n')
  assert.deepEqual(readdirSync(cwd).filter(f=>f.startsWith('build-')),[])
  return result.stderr
 }
 return {a,b,old,docs,budget,file,read,write,poll}
}

for(const mode of ['current','proposed'])test(mode+' release notices each certification input on its own',t=>{
 for(const input of ['tools/things/performance-budget/meter.mjs','tools/things/capture-harness/run.mjs',
   'tools/things/movement-test-courses/check.mjs','tools/things/player-controller/check.mjs','design/specs/performance-budget.md']){
  const {poll,docs,budget}=setup(t,mode,input)
  poll(0,docs,'skip')
  poll(1,budget,'fail')
 }
})

for(const mode of ['current','proposed'])test(mode+' release on identical three-minute polls across restarts',t=>{
 const {poll,read,a}=setup(t,mode)
 for(let s=0;s<=1080;s+=180)poll(s,a,mode==='current'||s%720===0?'fail':'defer')
 assert.equal(read('attempts'),mode==='current'?'0\n180\n360\n540\n720\n900\n1080\n':'0\n720\n')
})

test('retry begins at failure completion and expires exactly once due',t=>{
 const {poll,a,write,file}=setup(t)
 poll(0,a,'fail',250)
 write('pass','')
 poll(480,a,'defer')
 poll(849,a,'defer')
 poll(850,a,'pass')
 assert.ok(!existsSync(file(failure)))
 poll(851,a,'skip')
})

test('new candidate bypasses delay and served and documentation-only revisions skip',t=>{
 const {poll,a,b,old,docs,write,file}=setup(t)
 poll(0,old,'skip')
 poll(1,docs,'skip')
 poll(2,a)
 write('pass','')
 poll(3,b,'pass')
 assert.ok(!existsSync(file(failure)))
 poll(4,b,'skip')
})

test('invalid or interrupted retry records cannot strand a candidate',t=>{
 const {poll,a,write,file,read}=setup(t)
 poll(0,a,'interrupt',0,'interrupt')
 assert.equal(JSON.parse(read(failure+'.tmp')).head,a)
 poll(1,a)
 assert.ok(!existsSync(file(failure+'.tmp')))
 for(const bad of ['{','null','{}',JSON.stringify({head:a,failedAt:'0'}),JSON.stringify({head:a,failedAt:999999999})]){
  write(failure,bad)
  poll(2,a)
 }
})

test('failed retry publication preserves the deploy error and old metadata',t=>{
 const {poll,a,b,read,file}=setup(t)
 poll(0,a)
 const previous=read(failure)
 assert.match(poll(1,b,'fail',0,failure),/Could not record release failure: simulated rename failure/)
 assert.equal(read(failure),previous)
 assert.ok(!existsSync(file(failure+'.tmp')))
 poll(2,b)
 poll(3,b,'defer')
})

test('failed marker publication leaves the previous marker readable',t=>{
 const {poll,a,write,file}=setup(t)
 write('pass','')
 assert.match(poll(0,a,'marker',0,'served-revision'),/simulated rename failure/)
 assert.ok(!existsSync(file('served-revision.tmp')))
 poll(1,a,'pass')
})

for(const mode of ['current','proposed'])test(mode+' release with four-minute failures and non-overlapping polls',t=>{
 const {poll,read,a}=setup(t,mode)
 for(let s=0;s<=1440;s+=240)poll(s,a,mode==='current'||s%960===0?'fail':'defer',240)
 assert.equal(read('attempts'),mode==='current'?'0\n240\n480\n720\n960\n1200\n1440\n':'0\n960\n')
})
