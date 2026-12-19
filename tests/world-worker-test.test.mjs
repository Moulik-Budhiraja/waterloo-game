import {test as nodeTest} from 'node:test'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'

const test=process.platform==='win32'?nodeTest.skip:nodeTest
const native=resolve('tools/world/native.mjs')
const fixture=`
import {spawn} from 'node:child_process'
import {once} from 'node:events'
console.error('fixture stderr')
const leaf=spawn(process.execPath,['-e',\`
 if(process.env.RESIST)process.on('SIGTERM',()=>{})
 console.log('leaf',process.pid)
 const timer=setInterval(()=>{
  console.log('progress')
  if(process.env.GATED&&require('node:fs').existsSync('finish'))clearInterval(timer)
 },50)
 setTimeout(()=>clearInterval(timer),Number(process.env.DURATION)).unref()
\`],{stdio:'inherit'})
console.log('parent',process.pid)
const [code]=await once(leaf,'exit')
if(process.env.LEAVE_CHILD){
 const extra=spawn(process.execPath,['-e','setTimeout(()=>{},5000)'],{stdio:'ignore'})
 console.log('extra',extra.pid)
 extra.unref()
}
process.exitCode=Number(process.env.FAIL)||(code??1)
`
async function until(predicate){
 for(let i=0;i<250;i++){
  if(predicate())return
  await delay(20)
 }
 assert.fail('Timed out waiting for fixture')
}
function setup(t,mode='host'){
 const HOME=mkdtempSync(join(tmpdir(),'worker-test-'))
 const home=mode==='host'?'Library/Application Support/Waterloo Walk/world':'.waterloo-walk'
 const output=join(HOME,home,'work/runs/fixture/t3')
 const cwd=join(output,'source-local')
 mkdirSync(join(cwd,'tests'),{recursive:true})
 const file='tests/tiny.test.mjs'
 writeFileSync(join(cwd,file),fixture)
 const args=[native,mode,'fixture']
 const env={...process.env,HOME}
 delete env.NODE_TEST_CONTEXT
 const children=[]
 t.after(async()=>{
  writeFileSync(join(cwd,'finish'),'')
  for(const {child,done} of children){
   if(child.exitCode===null&&child.signalCode===null)child.kill('SIGINT')
   await done
  }
  rmSync(HOME,{recursive:true,force:true})
 })
 function start(extra={},release=false){
  const child=spawn(process.execPath,release?['--test',file]:[...args,'test',file],{
   cwd,env:{...env,DURATION:'15000',...extra},argv0:release?'npm run deploy':process.execPath
  })
  const run={child,done:once(child,'close'),out:'',err:'',
   get progress(){return this.out.match(/progress/g)?.length??0},
   get handle(){return this.err.match(/stop-test ([\da-f-]+) ([\da-f-]+)/)?.slice(1)},
   get pids(){return [...this.out.matchAll(/(?:leaf|parent) (\d+)/g)].map(m=>Number(m[1]))}
  }
  child.stdout.on('data',data=>run.out+=data)
  child.stderr.on('data',data=>run.err+=data)
  children.push(run)
  return run
 }
 function stop(...handle){
  return spawnSync(process.execPath,[...args,'stop-test',...handle],{cwd,env,encoding:'utf8',timeout:4000})
 }
 return {start,stop,output,cwd,args,env}
}
async function gone(run){
 assert.equal(run.pids.length,2)
 // Probe only the fixture identities. Allow the OS to reap the last grandchild.
 await until(()=>run.pids.every(pid=>{
  try{process.kill(pid,0);return false}
  catch(error){if(error.code!=='ESRCH')throw error;return true}
 }))
}

test('only the selected tree stops while identical tests and a deploy control pass',async t=>{
 const {start,stop,output,cwd,args,env}=setup(t)
 const gate={GATED:'1',DURATION:'15000'}
 const a=start({...gate,RESIST:'1'}),b=start(gate),release=start(gate,true)
 await until(()=>[a,b,release].every(r=>r.progress>=2))
 assert.deepEqual(a.child.spawnargs,b.child.spawnargs)
 assert.equal(stop(a.handle[0],b.handle[1]).status,1)
 assert.equal(stop(b.handle[0],a.handle[1]).status,1)
 const other=join(output,'source-other')
 mkdirSync(other)
 const mismatch=spawnSync(process.execPath,[...args,'stop-test',...a.handle],{cwd:other,env,encoding:'utf8'})
 assert.equal(mismatch.status,1)
 assert.match(mismatch.stderr,/mismatched/)
 rmSync(other,{recursive:true})
 const result=stop(...a.handle)
 assert.equal(result.status,0,result.stderr)
 assert.deepEqual(await a.done,[130,null])
 assert.match(a.err,/cancelled/)
 await gone(a)
 assert.equal(stop(...a.handle).status,1)
 const before=[b.progress,release.progress]
 await until(()=>b.progress>before[0]&&release.progress>before[1])
 assert.equal(b.child.exitCode,null)
 assert.equal(release.child.exitCode,null)
 writeFileSync(join(cwd,'finish'),'')
 for(const run of [b,release]){
  assert.deepEqual(await run.done,[0,null])
  await gone(run)
 }
 assert.deepEqual(readdirSync(output),['source-local'])
})
test('test failure retains output and status',async t=>{
 const {start}=setup(t)
 const options={FAIL:'1',DURATION:'150'}
 const baseline=start(options,true)
 const run=start(options)
 assert.deepEqual(await baseline.done,[1,null])
 assert.deepEqual(await run.done,[1,null])
 assert.match(run.out,/progress/)
 for(const stream of ['out','err']){
  assert.equal(run[stream].includes('fixture stderr'),baseline[stream].includes('fixture stderr'))
 }
 assert.match(run.out+run.err,/fixture stderr/)
 await gone(baseline)
 await gone(run)
})
test('interrupting the launcher cleans up the tree',async t=>{
 const {start,stop}=setup(t)
 const run=start()
 await until(()=>run.progress>0)
 run.child.kill('SIGINT')
 assert.deepEqual(await run.done,[130,null])
 await gone(run)
 assert.equal(stop(...run.handle).status,1)
})

test('abrupt launcher loss closes the private socket and stops descendants',async t=>{
 const {start,output,stop}=setup(t)
 const run=start({RESIST:'1',DURATION:'15000'})
 await until(()=>run.progress>0)
 run.child.kill('SIGKILL')
 assert.deepEqual(await run.done,[null,'SIGKILL'])
 await gone(run)
 assert.deepEqual(readdirSync(output),['source-local'])
 assert.equal(stop(...run.handle).status,1)
})

test('successful exit also removes a leftover child',async t=>{
 const {start}=setup(t)
 const run=start({LEAVE_CHILD:'1',DURATION:'100'})
 assert.deepEqual(await run.done,[0,null])
 await gone(run)
 const pid=Number(run.out.match(/extra (\d+)/)[1])
 assert.throws(()=>process.kill(pid,0),{code:'ESRCH'})
})

test('community tests reject malformed arguments and duplicate stops locally',async t=>{
 const {start,stop,args,cwd,env}=setup(t,'community')
 const invalid=spawnSync(process.execPath,[...args,'test','--watch'],{cwd,env,encoding:'utf8'})
 assert.equal(invalid.status,1)
 assert.match(invalid.stderr,/focused tests/)
 const run=start()
 await until(()=>run.progress>0)
 assert.equal(stop('123').status,1)
 assert.equal(stop(...run.handle).status,0)
 assert.equal(stop(...run.handle).status,1)
 assert.deepEqual(await run.done,[130,null])
 await gone(run)
})
