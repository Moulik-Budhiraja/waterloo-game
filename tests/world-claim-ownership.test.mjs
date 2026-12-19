import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {digest} from '../tools/world/api.mjs'

// No listener or signing keys. The parent decides exactly when each reply arrives.
const intercept=`
import fs from 'node:fs'
import os from 'node:os'
import {syncBuiltinESMExports} from 'node:module'
os.hostname=()=> 'fixture.invalid'
os.homedir=()=> '/fixture'
globalThis.fetch=async(url,{body})=>{
 const answer=new Promise(resolve=>process.once('message',resolve))
 process.send({op:new URL(url).pathname.split('/').pop(),payload:JSON.parse(body)})
 const {status,data}=await answer
 if(!status)throw new DOMException('Fixture timeout','TimeoutError')
 return Response.json(data,{status})
}
// Signal actual contention without sleeping or waiting for a lock timeout.
if(process.env.PROBE){
 const {DatabaseSync}=await import('node:sqlite')
 const {exec}=DatabaseSync.prototype
 DatabaseSync.prototype.exec=function(sql){
  if(sql!=='BEGIN IMMEDIATE')return exec.call(this,sql)
  exec.call(this,'PRAGMA busy_timeout=0')
  try{return exec.call(this,sql)}
  catch(error){
   if(error.errcode!==5)throw error // SQLITE_BUSY
   fs.writeSync(1,'waiting\\n')
   exec.call(this,'PRAGMA busy_timeout=5000')
   return exec.call(this,sql)
  }
 }
}
const unlink=fs.unlinkSync
fs.unlinkSync=path=>{
 if(path===process.env.RECORD&&process.env.PAUSE){
  if(process.env.PAUSE==='after')unlink(path)
  fs.writeSync(1,'paused\\n')
  // Heartbeat has no stdin payload. Its parent releases this barrier with one byte.
  if(fs.readSync(0,Buffer.alloc(1))!==1)throw Error('Barrier closed')
  if(process.env.PAUSE==='after')return
 }
 unlink(path)
}
syncBuiltinESMExports()
`
const expired={status:409,data:{error:'Invalid or expired claim'}}
const ok={status:200,data:{ok:true,expires:123}}
async function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'claim-owner-')),url='https://fixture.invalid'
 const dir=join(root,(await digest(url)).slice(0,16)),file=join(dir,'claim.json')
 const key=join(root,'key'),calls=[],children=new Set()
 mkdirSync(dir)
 writeFileSync(key,'fixture-secret')
 const outputs=['old','new'].map(name=>join(root,name))
 for(const path of outputs){mkdirSync(path);writeFileSync(join(path,'work'),'keep')}
 // Deliberately reuse the token across different tasks to check both fields.
 const token=id=>id==='task'?'private-new':'private-old'
 const old={id:'task',token:'private-old',output:outputs[0]}
 writeFileSync(file,JSON.stringify(old))
 t.after(()=>{
  for(const child of children)child.kill('SIGKILL')
  for(const path of outputs)assert.equal(readFileSync(join(path,'work'),'utf8'),'keep')
  rmSync(root,{recursive:true,force:true})
 })
 function start(op,{id='task',reply=ok,pause='',probe=''}={}){
  const paused=Promise.withResolvers()
  const child=spawn(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(intercept),
   'tools/world/cli.mjs',op,...(op==='claim'?[id]:[])],{
   env:{WORLD_URL:url,WORLD_HOME:root,WORLD_KEY_FILE:key,RECORD:file,PAUSE:pause,PROBE:probe},
   stdio:['pipe','pipe','pipe','ipc'],timeout:15000,killSignal:'SIGKILL'
  })
  children.add(child)
  let log=''
  child.stdout.on('data',chunk=>{log+=chunk;if(/paused|waiting/.test(log))paused.resolve()})
  child.stderr.on('data',chunk=>{log+=chunk})
  if(!pause)child.stdin.end('fixture')
  child.on('message',async({op,payload})=>{
   calls.push({op,...payload})
   const result=op==='claim'?{status:200,data:[{id:payload.id,token:token(payload.id),output:outputs[1]}]}:
    typeof reply==='function'?await reply():reply
   if(child.connected)child.send(result)
  })
  const done=new Promise(resolve=>child.once('close',(code,signal)=>{
   children.delete(child)
   resolve({code,signal,log})
  })).then(result=>{
   assert.ok(!['private-','fixture-secret',...calls.flatMap(c=>[c.worker,c.machine]).filter(Boolean)]
    .some(value=>log.includes(value)),'client exposed an identity')
   return result
  })
  return {child,done,paused:Promise.race([paused.promise,done])}
 }
 const run=(...args)=>start(...args).done
 async function replace(id='task'){
  assert.equal((await run('claim',{id})).code,0)
  const bytes=readFileSync(file)
  assert.ok(JSON.parse(bytes).token===token(id))
  return bytes
 }
 async function finish(bytes,id='task'){
  assert.ok(existsSync(file),'late cleanup deleted the replacement')
  assert.ok(readFileSync(file).equals(bytes),'replacement bytes changed')
  for(const op of ['heartbeat','submit']){
   assert.equal((await run(op)).code,0)
   assert.ok(calls.at(-1).op===op&&calls.at(-1).token===token(id)&&calls.at(-1).id===id)
  }
  assert.equal(existsSync(file),false)
  assert.equal(calls.filter(c=>c.op==='claim').length,1)
 }
 return {file,start,run,replace,finish}
}

for(const [op,id] of [['heartbeat','task'],['heartbeat','another'],['release','task'],['submit','another']]){
 test('late '+op+' preserves replacement for '+id,async t=>{
  const f=await fixture(t),held=Promise.withResolvers(),resume=Promise.withResolvers()
  const first=f.start(op,{reply:()=>{held.resolve();return resume.promise}})
  try{
   assert.equal(await Promise.race([held.promise,first.done]),undefined)
   assert.equal((await f.run('heartbeat',{reply:expired})).code,1)
   assert.ok(!existsSync(f.file))
   const bytes=await f.replace(id)
   resume.resolve(op==='heartbeat'?expired:ok)
   assert.equal((await first.done).code,op==='heartbeat'?1:0)
   await f.finish(bytes,id)
  }finally{resume.resolve(expired)}
 })
}
test('only a genuine expiry clears the current record',async t=>{
 const f=await fixture(t),before=readFileSync(f.file)
 for(const reply of [{status:409,data:{error:'Revision conflict for an expired claim'}},{status:503,data:expired.data},{status:0}]){
  assert.equal((await f.run('heartbeat',{reply})).code,1)
  assert.ok(readFileSync(f.file).equals(before))
 }
 assert.match((await f.run('heartbeat',{reply:expired})).log,/expired claim/)
 assert.ok(!existsSync(f.file))
})
test('a competing cleanup and save cannot slip between ownership check and unlink',async t=>{
 const f=await fixture(t),first=f.start('heartbeat',{reply:expired,pause:'before'})
 assert.equal(await first.paused,undefined)
 const second=f.start('heartbeat',{reply:expired,probe:'yes'})
 // Without serialization, the second cleanup finishes and a fresh grant
 // can be saved while the first process is still poised to unlink it.
 const completed=await second.paused
 const saved=completed&&await f.replace()
 first.child.stdin.end('x')
 for(const client of [first,second])assert.match((await client.done).log,/expired claim/)
 await f.finish(saved??await f.replace())
})
test('a grant arriving during cleanup waits and publishes once',async t=>{
 const f=await fixture(t),first=f.start('heartbeat',{reply:expired,pause:'after'})
 assert.equal(await first.paused,undefined)
 const second=f.start('claim',{probe:'yes'})
 assert.equal(await second.paused,undefined)
 assert.ok(!existsSync(f.file))
 first.child.stdin.end('x')
 assert.match((await first.done).log,/expired claim/)
 assert.equal((await second.done).code,0)
 await f.finish(readFileSync(f.file))
})
test('killing cleanup releases ownership for retry',async t=>{
 const f=await fixture(t),first=f.start('heartbeat',{reply:expired,pause:'before'})
 assert.equal(await first.paused,undefined)
 first.child.kill('SIGKILL')
 assert.equal((await first.done).signal,'SIGKILL')
 assert.match((await f.run('heartbeat',{reply:expired})).log,/expired claim/)
 await f.finish(await f.replace())
})
