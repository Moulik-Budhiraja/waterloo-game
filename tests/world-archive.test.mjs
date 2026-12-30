import test from 'node:test'
import assert from 'node:assert/strict'
import cp,{execFileSync,spawn,spawnSync} from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {createHash,randomBytes} from 'node:crypto'
import {chmodSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,readlinkSync,renameSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {repository} from '../tools/world/repository.mjs'

function snapshot(root){
 return readdirSync(root,{recursive:true}).sort().filter(name=>name!=='node_modules').map(name=>{
  const path=join(root,name),info=lstatSync(path)
  return [name,info.mode,info.isDirectory()?null:info.isSymbolicLink()?readlinkSync(path):createHash('sha256').update(readFileSync(path)).digest('hex')]
 })
}

test('a fresh claim extracts a Git archive larger than the child process buffer',t=>{
 const root=mkdtempSync(join(tmpdir(),'world claim ')),cwd=join(root,'repo'),source=join(root,'source')
 const cache=process.env.WORLD_CACHE,run=cp.execFileSync
 t.after(()=>{
  cp.execFileSync=run
  syncBuiltinESMExports()
  if(cache===undefined)delete process.env.WORLD_CACHE
  else process.env.WORLD_CACHE=cache
  rmSync(root,{recursive:true,force:true})
 })
 delete process.env.WORLD_CACHE
 execFileSync('git',['init','-q',cwd])
 const repo=repository(cwd),asset=randomBytes(64*1024)
 writeFileSync(join(cwd,'asset.bin'),asset)
 repo.git(['add','-f','asset.bin'])
 repo.git(['-c','user.name=Fixture','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qm','fixture'])
 // Scale down the stdout limit so the test doesn't need a 512 MiB fixture.
 cp.execFileSync=(cmd,args,options)=>run(cmd,args,
  cmd==='git'&&args.includes('archive')?{...options,maxBuffer:1024}:options)
 syncBuiltinESMExports()
 repo.materialize(repo.text('rev-parse','HEAD'),source)
 assert.deepEqual(readFileSync(join(source,'asset.bin')),asset)
})

test('worker archive refresh shares changed assets and survives interrupted publication',{skip:process.platform!=='darwin'},async t=>{
 const root=mkdtempSync(join(tmpdir(),'world archive ')),cwd=join(root,'repo'),cache=join(root,'archive')
 const original=process.env.WORLD_CACHE
 t.after(()=>{
  if(original===undefined)delete process.env.WORLD_CACHE
  else process.env.WORLD_CACHE=original
  rmSync(root,{recursive:true,force:true})
 })
 mkdirSync(cwd)
 execFileSync('git',['init','-q',cwd])
 const repo=repository(cwd),file=name=>join(cwd,name)
 const commit=()=>{
  repo.git(['add','-Af','--','.',':!node_modules'])
  repo.git(['-c','user.name=Fixture','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qm','fixture'])
  return repo.text('rev-parse','HEAD')
 }
 const clean=head=>{
  const path=mkdtempSync(join(root,'clean-'))
  // BSD tar may close stdin after the end marker while Node is still
  // writing Git's zero padding. Compare against the same complete bytes.
  const reference=join(root,'reference.tar')
  repo.git(['archive','--output='+reference,head])
  execFileSync('tar',['-xf',reference,'-C',path])
  return snapshot(path)
 }
 const check=(path,expected)=>{
  assert.deepEqual(snapshot(path),expected)
  assert.equal(readlinkSync(join(path,'node_modules')),file('node_modules'))
 }
 const copy=(head,expected)=>{
  const path=mkdtempSync(join(root,'copy-'))
  repo.materialize(head,path)
  check(path,expected)
  return path
 }
 mkdirSync(file('node_modules'))
 writeFileSync(file('stable.bin'),randomBytes(1024*1024))
 writeFileSync(file('change.bin'),randomBytes(512*1024))
 writeFileSync(file('old'),'rename')
 mkdirSync(file('nested'))
 writeFileSync(file('nested/delete'),'delete')
 writeFileSync(file('run'),'#!/bin/sh\n')
 const a=commit(),first=clean(a)
 delete process.env.WORLD_CACHE
 copy(a,first)
 assert.ok(!existsSync(cache))
 assert.ok(!existsSync(cache+'.refresh'))
 const unrelated=mkdtempSync(join(root,'unrelated-'))
 writeFileSync(join(unrelated,'keep'),'unrelated')
 process.env.WORLD_CACHE=unrelated
 copy(a,first)
 assert.equal(readFileSync(join(unrelated,'keep'),'utf8'),'unrelated')
 // A sibling name alone gives no permission to adopt, clean or lock it.
 const controls=folder=>{
  for(const name of ['stage-photos','previous','ordinary']){
   mkdirSync(join(folder,name),{recursive:true})
   writeFileSync(join(folder,name,'keep'),randomBytes(128))
  }
 }
 for(const present of [true,false])for(const linked of [false,true]){
  const folder=mkdtempSync(join(root,'controls-')),target=join(folder,'cache')
  if(present){
   mkdirSync(target)
   writeFileSync(join(target,'keep'),'unrelated')
  }
  const work=target+'.refresh'
  if(linked){
   mkdirSync(join(folder,'photos'))
   symlinkSync(join(folder,'photos'),work)
  }
  controls(work)
  const before=snapshot(folder)
  process.env.WORLD_CACHE=target
  copy(a,first)
  assert.deepEqual(snapshot(folder),before)
 }
 process.env.WORLD_CACHE=cache
 const initial=copy(a,first)
 writeFileSync(file('change.bin'),randomBytes(512*1024))
 renameSync(file('old'),file('new name'))
 rmSync(file('nested'),{recursive:true})
 chmodSync(file('run'),0o755)
 const b=commit(),second=clean(b)
 const run=cp.execFileSync,copies=[]
 let binary
 try{
  cp.execFileSync=(cmd,args,options)=>{
   if(cmd==='git'&&args[0]==='apply'){
    assert.equal(options.input,undefined)
    binary=args.at(-1)
    assert.ok(lstatSync(binary).size>512*1024)
   }
   return run(cmd,args,options)
  }
  syncBuiltinESMExports()
  copies.push(copy(b,second))
 }finally{
  cp.execFileSync=run
  syncBuiltinESMExports()
 }
 assert.ok(binary&&!existsSync(binary))
 while(copies.length<9)copies.push(copy(b,second))
 const seed=join(cache,'files')
 const verifySeed=(head,expected)=>{
  assert.equal(readFileSync(join(cache,'base'),'utf8'),head)
  assert.deepEqual(snapshot(seed),expected)
  assert.ok(!existsSync(join(seed,'node_modules')))
 }
 // Confirm the filesystem can report both shared and private blocks.
 const probe=fileURLToPath(new URL('../tools/world/findings/worker-archive-refresh/private.py',import.meta.url))
 const sizes=paths=>execFileSync('/usr/bin/python3',[probe,...paths],{encoding:'utf8'}).trim().split('\n').map(Number)
 const assets=copies.flatMap(path=>['stable.bin','change.bin'].map(name=>join(path,name)))
 const apfs=spawnSync('df',['-T','apfs',root]).status===0
 if(apfs){
  assert.ok(sizes([file('stable.bin')])[0]>0)
  // The original worker still shares its unchanged binary across refreshes.
  assert.deepEqual(sizes([join(initial,'stable.bin')]),[0])
  const bytes=sizes(assets)
  t.diagnostic('APFS private bytes per stable and changed asset pair: '+bytes.join(' '))
  assert.deepEqual(bytes,assets.map(()=>0))
 }
 verifySeed(b,second)
 writeFileSync(join(copies[0],'change.bin'),'local')
 writeFileSync(join(copies[0],'stable.bin'),'local')
 for(const path of copies.slice(1))check(path,second)
 verifySeed(b,second)

 writeFileSync(file('third'),'third')
 chmodSync(file('run'),0o644)
 const c=commit(),third=clean(c)
 // Stop a separate process at a real publication boundary. No production
 // hooks or timers are needed to arrange contention or simulate a crash.
 const module=new URL('../tools/world/repository.mjs',import.meta.url).href
 function worker(head,point){
  const path=mkdtempSync(join(root,'worker-'))
  const child=spawn(process.execPath,['--input-type=module','-e',`
   import fs from 'node:fs'
   import cp from 'node:child_process'
   import {syncBuiltinESMExports} from 'node:module'
   import {repository} from ${JSON.stringify(module)}
   const [cwd,head,path,point]=process.argv.slice(1)
   function pause(){
    fs.writeSync(1,'ready')
    fs.readSync(0,Buffer.alloc(1))
   }
   const {writeFileSync,renameSync}=fs
   fs.writeFileSync=(name,...args)=>{
    if(point==='metadata'&&name.endsWith('/base'))pause()
    return writeFileSync(name,...args)
   }
   fs.renameSync=(from,to)=>{
    renameSync(from,to)
    if(point==='rotation'&&from===process.env.WORLD_CACHE)pause()
    if(point==='published'&&to===process.env.WORLD_CACHE)pause()
   }
   const {execFileSync}=cp
   cp.execFileSync=(cmd,...args)=>{
    if(point==='reader'&&cmd.endsWith('/lockf'))fs.writeSync(1,'ready')
    return execFileSync(cmd,...args)
   }
   syncBuiltinESMExports()
   repository(cwd).materialize(head,path)
  `,cwd,head,path,point],{stdio:['pipe','pipe','inherit']})
  const exit=once(child,'exit')
  const ready=Promise.race([once(child.stdout,'data'),exit.then(()=>assert.fail('worker exited before checkpoint'))])
  t.after(()=>{if(child.exitCode===null&&child.signalCode===null)child.kill('SIGKILL')})
  return {child,ready,exit,path}
 }
 for(const point of ['metadata','rotation','published']){
  const interrupted=worker(c,point)
  await interrupted.ready
  interrupted.child.kill('SIGKILL')
  assert.deepEqual(await interrupted.exit,[null,'SIGKILL'])
  if(point==='metadata')verifySeed(b,second)
  if(point==='published'){
   verifySeed(c,third)
   copy(c,third)
  }
  copy(b,second)
  verifySeed(b,second)
  assert.deepEqual(readdirSync(cache+'.refresh'),['lock'])
 }
 // Even a real journal cannot authorize a replacement at the same path.
 const work=cache+'.refresh'
 for(const [point,name] of [['metadata','stage'],['rotation','previous'],['published','previous']]){
  const interrupted=worker(c,point)
  await interrupted.ready
  interrupted.child.kill('SIGKILL')
  assert.deepEqual(await interrupted.exit,[null,'SIGKILL'])
  const entry=join(work,name),saved=join(root,'saved')
  renameSync(entry,saved)
  mkdirSync(entry)
  mkdirSync(join(entry,'files'))
  writeFileSync(join(entry,'base'),b)
  writeFileSync(join(entry,'files','keep'),randomBytes(128))
  const before=snapshot(work)
  copy(a,first)
  assert.deepEqual(snapshot(work),before)
  if(point==='rotation')assert.ok(!existsSync(cache))
  else if(point==='published')verifySeed(c,third)
  else verifySeed(b,second)
  rmSync(entry,{recursive:true})
  renameSync(saved,entry)
  copy(b,second)
  verifySeed(b,second)
  assert.deepEqual(readdirSync(work),['lock'])
 }
 const writer=worker(c,'metadata')
 await writer.ready
 const older=worker(a,'reader'),current=worker(b,'reader')
 await Promise.all([older.ready,current.ready])
 writer.child.stdin.end('x')
 for(const [job,expected] of [[writer,third],[older,first],[current,second]]){
  assert.deepEqual(await job.exit,[0,null])
  check(job.path,expected)
 }
 for(let i=0;i<5;i++){
  writeFileSync(file('third'),String(i))
  const head=commit(),expected=clean(head)
  copy(head,expected)
  verifySeed(head,expected)
  if(apfs)assert.deepEqual(sizes([join(initial,'stable.bin')]),[0])
  assert.deepEqual(readdirSync(cache).sort(),['base','files'])
  assert.deepEqual(readdirSync(cache+'.refresh'),['lock'])
 }

 // An archive can exclude a tracked path even though the blob is unchanged.
 writeFileSync(file('.gitattributes'),'third export-ignore\n')
 const filtered=commit()
 copy(filtered,clean(filtered))
 copy(c,third)
 controls(work)
 const before=snapshot(work)
 copy(a,first)
 verifySeed(c,third)
 assert.deepEqual(snapshot(work),before)
})
