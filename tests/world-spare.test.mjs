import test from 'node:test'
import assert from 'node:assert/strict'
import cp,{execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {createHash} from 'node:crypto'
import {existsSync,lstatSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,readlinkSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {syncBuiltinESMExports} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {repository,spareTrees} from '../tools/world/repository.mjs'

// The fixture sets its own line endings.
for(const name of Object.keys(process.env))if(name.startsWith('GIT_CONFIG_'))delete process.env[name]
const module=new URL('../tools/world/repository.mjs',import.meta.url).href
const snapshot=root=>readdirSync(root,{recursive:true}).sort().filter(name=>!name.startsWith('node_modules')).map(name=>{
 const path=join(root,name)
 return [name,lstatSync(path).isDirectory()?null:createHash('sha256').update(readFileSync(path)).digest('hex')]
})
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'world spare ')),cwd=join(root,'repo'),cache=join(root,'spare-tree')
 const original=process.env.WORLD_CACHE
 process.env.WORLD_CACHE=cache
 t.after(()=>{
  if(original===undefined)delete process.env.WORLD_CACHE
  else process.env.WORLD_CACHE=original
  rmSync(root,{recursive:true,force:true,maxRetries:20,retryDelay:100})
 })
 mkdirSync(join(cwd,'node_modules'),{recursive:true})
 execFileSync('git',['init','-q',cwd])
 // CRLF conversion is where a patched tree would differ from a fresh one.
 execFileSync('git',['config','core.autocrlf','true'],{cwd})
 const repo=repository(cwd)
 const put=(name,data)=>{mkdirSync(join(cwd,name,'..'),{recursive:true});writeFileSync(join(cwd,name),data)}
 const commit=()=>{
  repo.git(['add','-Af','--','.',':!node_modules'])
  repo.git(['-c','user.name=Fixture','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qm','fixture'])
  return repo.text('rev-parse','HEAD')
 }
 const fresh=head=>{
  const path=mkdtempSync(join(root,'fresh-')),archive=join(root,'reference.tar')
  repo.git(['archive','--output='+archive,head])
  execFileSync('tar',['-xf','../reference.tar'],{cwd:path})
  return snapshot(path)
 }
 // Refilling is tested directly, so claims here do not start it themselves.
 function claim(head,expected){
  const path=mkdtempSync(join(root,'source-')),run=cp.execFileSync,start=cp.spawn
  let refills=0,full=0
  cp.spawn=()=>{refills++;return {on(){},unref(){}}}
  cp.execFileSync=(cmd,args,options)=>{
   if(cmd==='git'&&args[0]==='archive'&&args.at(-1)===head)full++
   return run(cmd,args,options)
  }
  syncBuiltinESMExports()
  try{repo.materialize(head,path)}
  finally{cp.execFileSync=run;cp.spawn=start;syncBuiltinESMExports()}
  assert.equal(refills,1)
  assert.deepEqual(snapshot(path),expected)
  assert.ok(readlinkSync(join(path,'node_modules')).startsWith(join(cwd,'node_modules')))
  return {path,full}
 }
 put('.gitattributes','lf.txt text eol=lf\n')
 put('text.txt','one\ntwo\n')
 put('lf.txt','one\ntwo\n')
 put('deep/er/gone.txt','gone\n')
 put('asset.bin',Buffer.from([0,1,2,10,13,10]))
 return {root,cwd,cache,repo,put,commit,fresh,claim,build:head=>spareTrees(cwd,cache).build(head)}
}
const windows={skip:process.platform!=='win32'}

test('a claim takes the spare tree and brings an older one up to date',windows,async t=>{
 const f=fixture(t),a=f.commit(),first=f.fresh(a)
 assert.equal(f.claim(a,first).full,1)
 assert.equal(await f.build(a),true)
 assert.equal(await f.build(a),false)
 const inode=lstatSync(join(f.cache,'spare','files'),{bigint:true}).ino
 const taken=f.claim(a,first)
 assert.equal(taken.full,0)
 assert.equal(lstatSync(taken.path,{bigint:true}).ino,inode)
 assert.ok(!existsSync(join(f.cache,'spare')))
 writeFileSync(join(taken.path,'text.txt'),'local')

 assert.equal(await f.build(a),true)
 assert.deepEqual(readdirSync(f.cache).sort(),['owner','spare'])
 f.put('text.txt','one\nthree\n')
 f.put('lf.txt','one\nthree\n')
 f.put('new folder/é.txt','new\n')
 f.put('asset.bin',Buffer.from([0,13,10,10]))
 rmSync(join(f.cwd,'deep'),{recursive:true})
 const b=f.commit()
 assert.equal(f.claim(b,f.fresh(b)).full,0)
 assert.equal(await f.build(b),true)
 assert.equal(f.claim(a,first).full,0)
})

test('an unusable spare tree falls back to a full extraction',windows,async t=>{
 const f=fixture(t),a=f.commit(),first=f.fresh(a)
 const spoil={
  'missing base':()=>writeFileSync(join(f.cache,'spare','base'),'0'.repeat(39)+'1\n'),
  'damaged record':()=>writeFileSync(join(f.cache,'spare','base'),''),
  'other line endings':()=>f.repo.git(['config','core.autocrlf','false']),
 }
 for(const [name,change] of Object.entries(spoil)){
  assert.equal(await f.build(a),true,name)
  change()
  assert.equal(f.claim(a,f.fresh(a)).full,1,name)
 }
 f.repo.git(['config','core.autocrlf','true'])
 assert.equal(await f.build(a),true)
 f.put('.gitattributes','text.txt text eol=lf\n')
 const b=f.commit()
 assert.equal(f.claim(b,f.fresh(b)).full,1)
 f.put('.gitattributes','lf.txt export-ignore\n')
 const c=f.commit()
 assert.equal(await f.build(c),true)
 f.put('text.txt','changed\n')
 const d=f.commit()
 assert.equal(f.claim(d,f.fresh(d)).full,1)
 assert.equal(f.claim(a,first).full,1)
})

test('a folder without the marker is never used or cleaned',windows,async t=>{
 const f=fixture(t),a=f.commit(),first=f.fresh(a)
 mkdirSync(join(f.cache,'spare','files'),{recursive:true})
 mkdirSync(join(f.cache,'dead-photos'))
 writeFileSync(join(f.cache,'spare','base'),a)
 const before=snapshot(f.cache)
 assert.equal(f.claim(a,first).full,1)
 assert.equal(await f.build(a),false)
 assert.deepEqual(snapshot(f.cache),before)
 // A copied marker names another folder.
 rmSync(f.cache,{recursive:true})
 assert.equal(await f.build(a),true)
 renameSync(f.cache,f.cache+'-old')
 mkdirSync(f.cache)
 writeFileSync(join(f.cache,'owner'),readFileSync(join(f.cache+'-old','owner')))
 assert.equal(await f.build(a),false)
})

function start(t,f,code,...args){
 const child=spawn(process.execPath,['--input-type=module','-e',`
  import fs from 'node:fs'
  import cp from 'node:child_process'
  import {syncBuiltinESMExports} from 'node:module'
  const pause=()=>{fs.writeSync(1,'ready');fs.readSync(0,Buffer.alloc(1))}
  const [cwd,cache,head,path]=process.argv.slice(1)
  const {repository,spareTrees}=await import(${JSON.stringify(module)})
  ${code}`,f.cwd,f.cache,...args],{stdio:['pipe','pipe','inherit']})
 const exit=once(child,'exit')
 t.after(()=>{if(child.exitCode===null&&child.signalCode===null)child.kill('SIGKILL')})
 return {child,exit,ready:Promise.race([once(child.stdout,'data'),exit.then(()=>assert.fail('exited early'))])}
}

test('parallel claims never share a tree',windows,async t=>{
 const f=fixture(t),a=f.commit(),first=f.fresh(a)
 assert.equal(await f.build(a),true)
 const paths=[1,2,3].map(()=>mkdtempSync(join(f.root,'race-')))
 const jobs=paths.map(path=>start(t,f,`
  cp.spawn=()=>({on(){},unref(){}})
  syncBuiltinESMExports()
  pause()
  repository(cwd).materialize(head,path)`,a,path))
 await Promise.all(jobs.map(job=>job.ready))
 const inode=lstatSync(join(f.cache,'spare','files'),{bigint:true}).ino
 for(const job of jobs)job.child.stdin.end('x')
 for(const job of jobs)assert.deepEqual(await job.exit,[0,null])
 for(const path of paths)assert.deepEqual(snapshot(path),first)
 assert.equal(paths.filter(path=>lstatSync(path,{bigint:true}).ino===inode).length,1)
})

test('one refill runs at a time and a killed one is replaced',windows,async t=>{
 const f=fixture(t),a=f.commit(),first=f.fresh(a)
 const stuck=start(t,f,`
  const {writeFileSync}=fs
  fs.writeFileSync=(name,...args)=>{
   if(name.endsWith('base'))pause()
   return writeFileSync(name,...args)
  }
  syncBuiltinESMExports()
  await spareTrees(cwd,cache).build(head)`,a)
 await stuck.ready
 assert.equal(await f.build(a),false)
 assert.equal(f.claim(a,first).full,1)
 stuck.child.kill('SIGKILL')
 await stuck.exit
 assert.ok(readdirSync(f.cache).some(name=>name.startsWith('building-')))
 // A claim killed after taking the spare leaves its tree behind.
 mkdirSync(join(f.cache,'taken-'+stuck.child.pid+'-source'))
 mkdirSync(join(f.cache,'taken-'+process.pid+'-source'))
 assert.equal(await f.build(a),true)
 assert.deepEqual(readdirSync(f.cache).sort(),['owner','spare','taken-'+process.pid+'-source'])
 assert.equal(f.claim(a,first).full,0)
})

test('a claim refills the spare tree in the background',windows,async t=>{
 const f=fixture(t),a=f.commit(),path=mkdtempSync(join(f.root,'source-'))
 f.repo.materialize(a,path)
 for(let i=0;i<600&&!existsSync(join(f.cache,'spare'));i++)await sleep(100)
 assert.deepEqual(snapshot(join(f.cache,'spare','files')),snapshot(path))
 await sleep(500)
})
