// Run from the source root with a scratch directory as the argument.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'

const script=JSON.parse(readFileSync('package.json')).scripts.test
const reporter='--test-reporter=./tools/world/test-reporter.mjs'
assert(script.replace(reporter+' ','').startsWith('node --test --test-concurrency=3 tests/*.test.mjs '))
const selection=()=>readdirSync('tests').filter(name=>name.endsWith('.test.mjs'))
const before=selection()
const scratch=mkdtempSync(join(resolve(process.argv[2]),'trace-'))
const env={...process.env}
delete env.NODE_TEST_CONTEXT
function alive(pid){
 try{process.kill(pid,0);return true}catch(e){if(e.code==='ESRCH')return false;throw e}
}

async function run(kind,signal,control=false){
 const cwd=join(scratch,(signal??kind)+(control?'-baseline':''))
 mkdirSync(join(cwd,'tests'),{recursive:true})
 // Link only the reporter, or the script would find the game's tests in tools.
 mkdirSync(join(cwd,'tools','world'),{recursive:true})
 symlinkSync(resolve('tools/world/test-reporter.mjs'),join(cwd,'tools','world','test-reporter.mjs'))
 const body={
  clean:'await new Promise(resolve=>setTimeout(resolve,400))',
  assertion:'assert.fail("fixture assertion")',
  pending:'await new Promise(()=>{})'
 }[kind]
 const count=kind==='clean'?6:1
 for(let i=0;i<count;i++)writeFileSync(join(cwd,'tests',i+'.test.mjs'),`
 import test from 'node:test'
 import assert from 'node:assert/strict'
 import {writeFileSync} from 'node:fs'
 test('fixture-${i}',${kind==='pending'?'{timeout:500},':''}async()=>{
  writeFileSync('ready-'+process.pid,'')
  ${body}
 })`)
 writeFileSync(join(cwd,'tests','excluded.mjs'),'throw Error("wrong discovery")')
 const args=script.replaceAll('"','').split(' ').slice(1).filter(arg=>!control||arg!==reporter)
 const child=spawn(process.execPath,args,{cwd,env,timeout:15000})
 const closed=once(child,'close')
 let out='',err=''
 child.stdout.on('data',data=>out+=data)
 child.stderr.on('data',data=>err+=data)
 const workers=()=>readdirSync(cwd).filter(f=>f.startsWith('ready-')).map(f=>Number(f.slice(6)))
 if(signal){
  while(workers().length<3&&child.exitCode===null&&child.signalCode===null)await delay(5)
  assert.equal(workers().length,3)
  assert(child.kill(signal))
 }
 const [code,term]=await closed
 console.log(signal??kind,control?'baseline':'traced',code,out.match(/ℹ (?:pass|fail|cancelled) \d+/g),err.trim())
 for(let i=0;i<100&&workers().some(alive);i++)await delay(10)
 assert.deepEqual(workers().filter(alive),[])
 assert.equal(term,null)
 assert.equal(code,signal||kind!=='clean'?1:0)
 assert.equal(workers().length,signal?3:count)
 if(kind==='pending')assert.match(out,/timed out|timeout/i)
 if(signal){
  assert.equal(out.match(/Promise resolution is still pending/g)?.length,6)
  assert.match(out,/cancelled 6\b/)
  const summary=out.split('ℹ tests')[0]
  assert.equal(summary.match(/^✖ .*\.test\.mjs \(.*ms\)/gm)?.length,3)
 }
 if(kind==='assertion')assert.match(out,/fixture assertion/)
 if(!signal&&kind==='clean')assert.match(out,/pass 6\b/)
 if(control)return assert.equal(err,'')
 const events=[...err.matchAll(/\[test-runner\] pid=(\d+) elapsed_ms=(\d+) event=(\w+)(?: code=(\d+))?/g)]
 assert.deepEqual(events.map(m=>m[3]),['start',signal??'beforeExit','exit'])
 assert.equal(Number(events.at(-1)[4]),code)
 events.forEach((m,i)=>{
  assert.equal(Number(m[1]),child.pid)
  if(i)assert(Number(m[2])>=Number(events[i-1][2]))
 })
}
try{
 for(const control of [true,false]){
  for(const kind of ['clean','assertion','pending'])await run(kind,null,control)
  for(const signal of ['SIGTERM','SIGINT'])await run('clean',signal,control)
 }
 assert.deepEqual(selection(),before)
 console.log(before.length,'game files unchanged, no surviving fixture workers')
}finally{rmSync(scratch,{recursive:true,force:true})}
