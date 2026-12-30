import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {execFile,execFileSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,readdirSync,existsSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {basename,join} from 'node:path'
import {digest} from '../tools/world/api.mjs'

// Run the real CLI in isolation. Short writes deliberately leave bytes behind.
const inject=`
import fs from 'node:fs'
import cp from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
const {mkdirSync,writeFileSync}=fs,{execFileSync}=cp
const fail=()=>{throw Object.assign(Error('ENOSPC test'),{code:'ENOSPC'})}
const fault=process.env.FAULT
fs.mkdirSync=(...args)=>{
 if(fault==='directory'&&args[0]===process.env.CLAIM_DIR)fail()
 return mkdirSync(...args)
}
fs.writeFileSync=(path,data,opts)=>{
 if(path.startsWith(process.env.CLAIM_DIR+'/claim.json')&&
    fault===(JSON.parse(data).source?'final':'initial')){
  writeFileSync(path,data.slice(0,12),opts)
  fail()
 }
 return writeFileSync(path,data,opts)
}
cp.execFileSync=(cmd,args,opts)=>{
 // Simulate a checkout larger than maxBuffer without allocating a 512 MiB fixture.
 if(cmd==='git'&&args[0]==='archive'&&fault==='large-archive')opts={...opts,maxBuffer:1024}
 if((cmd==='tar'&&fault==='asset')||(cmd==='cp'&&fault==='clone')){
  const folder=args.at(-1)
  writeFileSync(folder+'/package.json','{}')
  writeFileSync(folder+'/asset',Buffer.alloc(128))
  fail()
 }
 return execFileSync(cmd,args,opts)
}
syncBuiltinESMExports()
`

async function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'world-recovery-'))
 const repo=join(root,'repo'),output=join(root,'out'),home=join(root,'home')
 for(const path of [repo,output,home])mkdirSync(path)
 const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim()
 git('init','-q')
 git('config','user.name','Fixture')
 git('config','user.email','fixture@example.invalid')
 git('config','commit.gpgsign','false')
 writeFileSync(join(repo,'package.json'),'{}')
 const asset=Buffer.alloc(256,42)
 writeFileSync(join(repo,'asset'),asset)
 git('add','.')
 git('commit','-qm','Fixture')
 const base=git('rev-parse','HEAD')
 const key=join(root,'fake-key')
 writeFileSync(key,'fixture')
 const prior=join(output,'source-prior'),other=join(home,'other')
 mkdirSync(prior);mkdirSync(other)
 writeFileSync(join(prior,'result'),'completed')
 writeFileSync(join(other,'claim.json'),'{"token":"other"}')
 const calls=[],leases=new Map(),waiting=[]
 const state={failures:0,race:false,head:base}
 const server=createServer(async(req,res)=>{
  let body=''
  for await(const part of req)body+=part
  const op=req.url.split('/').at(-1),p=JSON.parse(body)
  calls.push({op,...p})
  const reply=data=>res.end(JSON.stringify(data))
  if(op==='claim'){
   const token='lease-'+calls.length
   leases.set(token,p.id)
   const grant=()=>reply([{id:p.id,title:p.id,token,base}])
   if(!state.race)return grant()
   waiting.push(grant)
   if(waiting.length===2)waiting.forEach(send=>send())
   return
  }
  if(state.intercept)await state.intercept(op,p)
  if(op==='revision')return reply({head:state.head,mirror:state.head,tail:[]})
  if(!leases.has(p.token)||leases.get(p.token)!==p.id){
   res.statusCode=409
   return reply({error:'Invalid or expired claim'})
  }
  if(op==='release'&&state.failures>0){state.failures--;return req.socket.destroy()}
  if(op==='release'||op==='submit')leases.delete(p.token)
  reply({ok:true})
 })
 t.after(()=>{
  server.close()
  assert.equal(readFileSync(join(prior,'result'),'utf8'),'completed')
  assert.equal(readFileSync(join(other,'claim.json'),'utf8'),'{"token":"other"}')
  rmSync(root,{recursive:true,force:true})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port
 const dir=join(home,(await digest(url)).slice(0,16)),file=join(dir,'claim.json')
 function run(op,fault='',id='task',started){
  const env={...process.env,WORLD_HOME:home,WORLD_SOURCE:repo,WORLD_OUTPUT:output,WORLD_CACHE:state.cache||'',
   WORLD_KEY_FILE:key,WORLD_URL:url,CLAIM_DIR:dir,FAULT:fault,TMPDIR:root}
  if(op!=='claim')delete env.WORLD_OUTPUT
  const args=['--import','data:text/javascript,'+encodeURIComponent(inject),'tools/world/cli.mjs',op]
  if(op==='claim')args.push(id)
  return new Promise(resolve=>{
   const child=execFile(process.execPath,args,{env,timeout:15000},(error,out,err)=>resolve({code:error?.code??0,out,err}))
   started?.(child)
   child.stdin.on('error',()=>{})
   child.stdin.end('Focused fixture')
  })
 }
 const read=()=>JSON.parse(readFileSync(file))
 async function finish(result=undefined){
  result??=await run('claim')
  assert.equal(result.code,0,result.err)
  const {source,token}=read()
  assert.equal(read().setupPid,undefined)
  assert.deepEqual(readdirSync(source).sort(),['asset','package.json'])
  assert.deepEqual(readFileSync(join(source,'asset')),asset)
  assert.equal(readFileSync(join(source,'package.json'),'utf8'),'{}')
  assert.equal((await run('heartbeat')).code,0)
  writeFileSync(join(source,'change'),'focused')
  const submitted=await run('submit')
  assert.equal(submitted.code,0,submitted.err)
  const last=calls.at(-1)
  assert.equal(last.op,'submit')
  assert.equal(last.token,token)
  assert.ok(calls.some(c=>c.op==='upload'&&c.head===last.head))
  assert.equal(git('diff','--name-only',base,last.head),'change')
  assert.ok(!existsSync(file))
 }
 return {run,read,file,dir,output,finish,state,calls,leases,git,repo,base}
}

test('claim setup handles an archive larger than the Git output buffer',async t=>{
 const f=await fixture(t)
 await f.finish(await f.run('claim','large-archive'))
})

for(const fault of ['directory','initial','asset','final']){
 test('recover after ENOSPC at '+fault,async t=>{
  const f=await fixture(t)
  const failed=await f.run('claim',fault)
  assert.match(failed.err,/ENOSPC/)
  assert.equal(failed.out,'')
  assert.equal(f.leases.size,0)
  assert.deepEqual(readdirSync(f.output),['source-prior'])
  if(existsSync(f.dir))assert.deepEqual(readdirSync(f.dir),[])
  const beat=await f.run('heartbeat')
  assert.notEqual(beat.code,0)
  assert.doesNotMatch(beat.err,/undefined/)
  await f.finish()
 })
}
test('transient release failure retries the same lease',async t=>{
 const f=await fixture(t)
 f.state.failures=1
 assert.match((await f.run('claim','initial')).err,/ENOSPC/)
 assert.deepEqual(f.calls.filter(c=>c.op==='release').map(c=>c.token),['lease-1','lease-1'])
 assert.equal(f.leases.size,0)
 await f.finish()
})
test('failed release keeps a recoverable lease without heartbeating partial source',async t=>{
 const f=await fixture(t)
 f.state.failures=2
 assert.match((await f.run('claim','final')).err,/Release unconfirmed/)
 assert.equal(f.read().source,undefined)
 const before=f.calls.length
 for(const op of ['heartbeat','resolve','submit'])assert.match((await f.run(op)).err,/incomplete/)
 assert.equal(f.calls.length,before)
 await f.finish()
 assert.equal(f.calls.filter(c=>c.op==='claim').length,1)
})
test('two simultaneous grants release only the losing token',async t=>{
 const f=await fixture(t)
 f.state.race=true
 const pair=await Promise.all([f.run('claim','','one'),f.run('claim','','two')])
 assert.equal(pair.filter(r=>r.code===0).length,1)
 assert.match(pair.find(r=>r.code!==0).err,/EEXIST/)
 assert.deepEqual([...f.leases.keys()],[f.read().token])
 const before=readFileSync(f.file)
 assert.equal((await f.run('claim','asset',f.read().id)).code,0)
 assert.deepEqual(readFileSync(f.file),before)
 assert.equal((await f.run('release')).code,0)
 assert.equal(f.leases.size,0)
})
test('normal claim, heartbeat and focused submission',async t=>await (await fixture(t)).finish())
test('legacy lease without an output path can retry setup, never renew via heartbeat',async t=>{
 const f=await fixture(t)
 mkdirSync(f.dir)
 f.leases.set('old','task')
 writeFileSync(f.file,JSON.stringify({id:'task',token:'old',title:'legacy',base:f.base}))
 const before=readFileSync(f.file)
 assert.match((await f.run('heartbeat')).err,/incomplete/)
 assert.equal(f.calls.length,0)
 assert.match((await f.run('claim','asset')).err,/ENOSPC/)
 assert.deepEqual(readFileSync(f.file),before)
 assert.equal(f.calls.some(c=>c.op==='release'),false)
 await f.finish()
})
test('an unsaved lease with an unreachable board must expire without renewal',async t=>{
 const f=await fixture(t)
 f.state.failures=2
 const result=await f.run('claim','initial')
 assert.match(result.err,/lease expiry/)
 assert.match(result.err,/ENOSPC/)
 assert.equal(result.out,'')
 assert.ok(!existsSync(f.file))
 assert.equal(f.leases.size,1)
 assert.notEqual((await f.run('heartbeat')).code,0)
 assert.equal(f.calls.some(c=>c.op==='heartbeat'),false)
 f.leases.clear()
 await f.finish()
})
test('explicit release of incomplete setup survives a lost request',async t=>{
 const f=await fixture(t)
 f.state.failures=3
 assert.match((await f.run('claim','asset')).err,/unconfirmed/)
 const before=readFileSync(f.file)
 assert.notEqual((await f.run('release')).code,0)
 assert.deepEqual(readFileSync(f.file),before)
 assert.equal((await f.run('release')).code,0)
 assert.equal(f.leases.size,0)
 assert.ok(!existsSync(f.file))
})
test('existing claim keeps its edits and conflict until explicit resolution',async t=>{
 const f=await fixture(t)
 assert.equal((await f.run('claim')).code,0)
 const local=join(f.read().source,'package.json')
 writeFileSync(local,'{"local":1}\n')
 writeFileSync(join(f.repo,'package.json'),'{"remote":2}\n')
 f.git('commit','-qam','Incoming')
 f.state.head=f.git('rev-parse','HEAD')
 assert.match((await f.run('claim')).err,/Merge conflict/)
 const before=readFileSync(f.file),patch=readFileSync(join(f.output,'incoming.patch'))
 assert.match(readFileSync(local,'utf8'),/<<<<<<<[\s\S]*>>>>>>>/)
 assert.match((await f.run('claim')).err,/Resolve the merge/)
 assert.match((await f.run('resolve')).err,/markers remain/)
 assert.deepEqual(readFileSync(f.file),before)
 assert.deepEqual(readFileSync(join(f.output,'incoming.patch')),patch)
 assert.equal(f.calls.some(c=>c.op==='release'),false)
 writeFileSync(local,'{"local":1,"remote":2}\n')
 assert.equal((await f.run('resolve')).code,0)
 assert.equal(f.read().conflict,undefined)
 assert.equal((await f.run('submit')).code,0)
})
test('a different task cannot reuse an active claim directory',async t=>{
 const f=await fixture(t)
 assert.equal((await f.run('claim')).code,0)
 const before=readFileSync(f.file),count=f.calls.length
 assert.match((await f.run('claim','','another')).err,/Another task/)
 assert.deepEqual(readFileSync(f.file),before)
 assert.equal(f.calls.length,count)
})
test('late expired heartbeat cannot delete the replacement claim',async t=>{
 const f=await fixture(t)
 assert.equal((await f.run('claim')).code,0)
 const replacement=JSON.stringify({...f.read(),token:'replacement'})
 f.state.intercept=(op,p)=>{
  if(op!=='heartbeat')return
  f.leases.delete(p.token)
  f.leases.set('replacement',p.id)
  writeFileSync(f.file,replacement)
 }
 assert.match((await f.run('heartbeat')).err,/expired claim/)
 assert.equal(readFileSync(f.file,'utf8'),replacement)
 assert.equal((await f.run('release')).code,0)
})
test('another process cannot renew or release an in-progress setup',async t=>{
 const f=await fixture(t)
 const paused=Promise.withResolvers(),resume=Promise.withResolvers()
 f.state.intercept=async op=>{
  if(op!=='revision')return
  paused.resolve()
  await resume.promise
 }
 const first=f.run('claim')
 try{
  await Promise.race([paused.promise,first.then(r=>assert.fail(r.err))])
  const before=f.calls.length
  for(const op of ['claim','heartbeat','release'])assert.match((await f.run(op)).err,/still running/)
  assert.equal(f.calls.length,before)
 }finally{resume.resolve()}
 assert.equal((await first).code,0)
 assert.equal((await f.run('release')).code,0)
})
test('failed cached copy preserves the seed for retry',{skip:process.platform!=='darwin'},async t=>{
 const f=await fixture(t)
 f.state.cache=join(f.dir,'cache')
 assert.match((await f.run('claim','clone')).err,/ENOSPC/)
 assert.deepEqual(readdirSync(f.output),['source-prior'])
 assert.equal(f.leases.size,0)
 const seed=join(f.state.cache,'files','asset')
 assert.deepEqual(readFileSync(seed),Buffer.alloc(256,42))
 await f.finish()
 assert.deepEqual(readFileSync(seed),Buffer.alloc(256,42))
})

for(const legacy of [false,true]){
 test('exclusive setup retry for '+(legacy?'legacy missing output':'failed rollback'),async t=>{
  const f=await fixture(t)
  f.state.failures=2
  assert.match((await f.run('claim','final')).err,/Release unconfirmed/)
  if(legacy){
   const {id,title,token,base}=f.read()
   writeFileSync(f.file,JSON.stringify({id,title,token,base}))
  }
  const token=f.read().token
  const paused=Promise.withResolvers(),resume=Promise.withResolvers()
  f.state.intercept=async op=>{
   if(op!=='revision')return
   paused.resolve()
   await resume.promise
  }
  const retry=f.run('claim')
  try{
   await Promise.race([paused.promise,retry.then(r=>assert.fail(r.err))])
   const before=f.calls.length
   assert.match((await f.run('release')).err,/still running/)
   for(const op of ['claim','heartbeat','resolve','submit'])assert.match((await f.run(op)).err,/still running/)
   assert.equal(f.calls.length,before)
   assert.deepEqual([...f.leases.keys()],[token])
   assert.equal(f.read().source,undefined)
  }finally{resume.resolve();await retry}
  const result=await retry
  assert.equal(result.code,0,result.err)
  assert.equal(f.read().token,token)
  assert.equal(f.read().output,f.output)
  assert.deepEqual(readdirSync(f.output).sort(),[basename(f.read().source),'source-prior'].sort())
  await f.finish(result)
  assert.equal(f.calls.filter(c=>c.op==='claim').length,1)
 })
}

test('simultaneous retries have one owner before heartbeat and release survives interruption',async t=>{
 const f=await fixture(t)
 f.state.failures=2
 assert.match((await f.run('claim','final')).err,/Release unconfirmed/)
 const before=readFileSync(f.file),count=f.calls.length
 const paused=Promise.withResolvers(),resume=Promise.withResolvers()
 f.state.intercept=async op=>{
  if(op!=='heartbeat')return
  paused.resolve()
  await resume.promise
 }
 const children=[]
 const retries=[0,1].map(i=>f.run('claim','','task',child=>children[i]=child).then(r=>({...r,i})))
 try{
  const loser=await Promise.race(retries)
  assert.match(loser.err,/still running/)
  await Promise.race([paused.promise,retries[1-loser.i].then(r=>assert.fail(r.err))])
  assert.match((await f.run('release')).err,/still running/)
  assert.deepEqual(f.calls.slice(count).map(c=>c.op),['heartbeat'])
  assert.equal(children[1-loser.i].kill('SIGKILL'),true)
  await Promise.all(retries)
  assert.deepEqual(readFileSync(f.file),before)
  assert.equal((await f.run('release')).code,0)
  assert.equal(f.leases.size,0)
  assert.ok(!existsSync(f.file))
 }finally{resume.resolve();await Promise.all(retries)}
})

test('an explicit release already in flight excludes setup retries',async t=>{
 const f=await fixture(t)
 f.state.failures=2
 assert.match((await f.run('claim','final')).err,/Release unconfirmed/)
 const paused=Promise.withResolvers(),resume=Promise.withResolvers()
 f.state.intercept=async op=>{
  if(op!=='release')return
  paused.resolve()
  await resume.promise
 }
 const release=f.run('release')
 try{
  await Promise.race([paused.promise,release.then(r=>assert.fail(r.err))])
  const before=f.calls.length
  assert.match((await f.run('claim')).err,/still running/)
  assert.equal(f.calls.length,before)
 }finally{resume.resolve();await release}
 assert.equal((await release).code,0)
 assert.equal(f.leases.size,0)
 assert.ok(!existsSync(f.file))
})

test('expiry during resumed heartbeat clears the incomplete record and allows a new claim',async t=>{
 const f=await fixture(t)
 f.state.failures=2
 assert.match((await f.run('claim','final')).err,/Release unconfirmed/)
 f.leases.clear()
 assert.match((await f.run('claim')).err,/Invalid or expired claim/)
 assert.ok(!existsSync(f.file))
 await f.finish()
})
