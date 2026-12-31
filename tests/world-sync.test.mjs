import test from 'node:test'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {chmodSync,mkdirSync,mkdtempSync,renameSync,rmSync,readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {apply,board} from '../tools/world/queue.mjs'
import {collect,revisionOp} from '../tools/world/revisions.mjs'
import {repository} from '../tools/world/repository.mjs'
import {api} from '../tools/world/api.mjs'

function fixture(head){
 const state={tasks:[],history:[]},rows=new Map()
 const store={put:(id,version,bytes)=>rows.set(id,{id,version,bytes}),get:id=>rows.get(id),remove:id=>rows.delete(id),packs:()=>rows.values()}
 const call=async(op,p={},admin=false,actor=1)=>structuredClone(revisionOp(state,op,p,admin,actor,store)??apply(state,op,p,admin,Date.now(),actor))
 revisionOp(state,'bootstrap',{head},true)
 const claim=async(id,role='test')=>{
  await call('add',{tasks:[{id,role,title:id,instructions:id}]},true)
  return (await call('claim',{id,worker:id,protocol:1}))[0]
 }
 return {state,call,claim,rows,store}
}
test('only authorized claim owners can upload, advance or download the shared Git history',async()=>{
 const base='a'.repeat(40),head='b'.repeat(40)
 const {call,state,claim,store,rows}=fixture(base)
 for(const op of ['upload','download','revision','bootstrap','upstream','checkpoint']){
  const r=await api(new Request('https://world.test/v1/'+op,{method:'POST',headers:{'content-type':'application/json'},body:'{}'}),'',()=>assert.fail())
  assert.equal(r.status,403)
 }
 await assert.rejects(call('claim',{worker:'old'}),/Update/)
 const job=await claim('new')
 const p={...job,head,part:0,count:2,data:'UEFDSwAA',stage:'Done',summary:'Checking'}
 await assert.rejects(call('upload',p,false,2),/expired/)
 await call('upload',p)
 await assert.rejects(call('submit',p),/Incomplete/)
 await call('upload',{...p,part:1})
 assert.equal(state.world.head,base)
 await call('submit',p)
 assert.equal(board(state).world.head,head)
 assert.equal(board(state).world.tail,undefined)
 assert.equal(board(state).tasks[0].stage,'Done')
 await assert.rejects(call('checkpoint',{base,head}),/Checkpoint/)
 await call('checkpoint',{base,head},true)
 collect(state,store)
 assert.equal(rows.size,0)
 await assert.rejects(call('download',p),/Checkpoint/)
 const visual=await claim('visual','build')
 Object.assign(state.tasks.at(-1),{demo:'close',context:'wide'})
 await assert.rejects(call('submit',{...visual,stage:'In review',summary:'Compared both views and the visible scale against https://example.com/reference'}),/changed game files/)
 await call('submit',{...visual,stage:'Blocked',summary:'Missing asset'})
 assert.equal(state.world.head,head)
})
function shared(t){
 const tmp=mkdtempSync(join(tmpdir(),'world-sync-')),ref='refs/world/test-'+crypto.randomUUID()
 const repo=repository(process.cwd(),ref)
 t.after(()=>{repo.git(['update-ref','-d',ref]);rmSync(tmp,{force:true,recursive:true})})
 const blob=repo.git(['hash-object','-w','--stdin'],'{}\n').toString().trim()
 const ignore=repo.git(['hash-object','-w','--stdin'],'node_modules\ndist\n').toString().trim()
 const tree=repo.git(['mktree'],'100644 blob '+ignore+'\t.gitignore\n100644 blob '+blob+'\tpackage.json\n').toString().trim()
 const initial=repo.text('commit-tree',tree,'-m','World test fixture')
 const {call,claim,state}=fixture(initial)
 const save=()=>{},report={stage:'Done',summary:'Tested changes'}
 async function start(id){
  const job={...await claim(id),output:tmp}
  await repo.refresh(call,job,save)
  return job
 }
 return {tmp,repo,initial,call,state,start,save,report}
}
test('parallel contributors exchange binary packs and preserve both sides of conflicts',{skip:!existsSync('.git')},async t=>{
 const {tmp,repo,initial,call,state,start,save,report}=shared(t)
 const a=await start('one'),b=await start('two')
 const bytes=randomBytes(530000)
 writeFileSync(join(a.source,'asset.glb'),bytes)
 writeFileSync(join(b.source,'source.ts'),'test\n')
 const first=await repo.submit(call,a,save,report)
 const {count}=state.world.tail[0]
 assert.equal(count,2)
 const parts=await Promise.all([0,1].map(async part=>Buffer.from((await call('download',{head:first.revision,part})).data,'base64')))
 repo.unpack(Buffer.concat(parts),initial,first.revision)
 assert.throws(()=>repo.unpack(Buffer.concat(parts),first.revision,first.revision),/parent/)
 await assert.rejects(call('submit',{...b,...report}),/World changed/)
 await repo.submit(call,b,save,report)
 assert.deepEqual(readFileSync(join(b.source,'asset.glb')),bytes)
 assert.equal(repo.text('show',state.world.head+':source.ts'),'test')
 const c=await start('three'),d=await start('four')
 writeFileSync(join(c.source,'source.ts'),'first\n')
 writeFileSync(join(d.source,'source.ts'),'second\n')
 await repo.submit(call,c,save,report)
 await assert.rejects(repo.submit(call,d,save,report),/Merge conflict/)
 assert.equal(repo.text('show',state.world.head+':source.ts'),'first')
 assert.equal(state.tasks.at(-1).stage,'Running')
 await assert.rejects(repo.refresh(call,d,save,true),/markers/)
 writeFileSync(join(d.source,'source.ts'),'both\n')
 await repo.refresh(call,d,save,true)
 await repo.submit(call,d,save,report)
 assert.equal(repo.text('show',state.world.head+':source.ts'),'both')
 assert.equal(repo.text('ls-tree','--name-only',state.world.head),'.gitignore\nasset.glb\npackage.json\nsource.ts')
})
test('a kept index stages the same tree as a fresh one',{skip:!existsSync('.git')},async t=>{
 const {tmp,repo,call,start,save,report}=shared(t)
 const seed=await start('seed'),other=await start('other'),job=await start('kept')
 const write=(owner,name,text)=>writeFileSync(join(owner.source,name),text)
 const kept=job.source+'.index',log=join(tmp,'trace')
 const tree=()=>repo.text('rev-parse',repo.stage(job)+'^{tree}')
 // Git's trace tells a reused index from the silent fallback.
 function stage(reused=true){
  writeFileSync(log,'')
  process.env.GIT_TRACE=log
  let result
  try{result=tree()}finally{delete process.env.GIT_TRACE}
  const trace=readFileSync(log,'utf8')
  assert.equal(/read-tree [a-f0-9]{40}/.test(trace),!reused)
  assert.deepEqual(readdirSync(tmp).filter(name=>name.includes('.index-')),[])
  renameSync(kept,kept+'.aside')
  assert.equal(result,tree(),'fresh index')
  renameSync(kept+'.aside',kept)
  return result
 }
 for(const name of ['edit.ts','drop.ts','theirs.ts'])write(seed,name,'one\n')
 mkdirSync(join(seed.source,'folder'))
 write(seed,'folder/deep.ts','one\n')
 await repo.submit(call,seed,save,report)
 await repo.refresh(call,job,save)
 // Refreshing onto a newer revision already staged this task once.
 const before=stage()
 rmSync(kept)
 assert.equal(stage(false),before)
 // The same size within the same second is the hardest edit to notice.
 for(const text of ['two\n','six\n','ten\n']){
  write(job,'edit.ts',text)
  write(job,'new.ts',text)
  const head=stage()
  assert.equal(repo.text('show',head+':edit.ts'),text.trim())
  assert.equal(repo.text('show',head+':new.ts'),text.trim())
 }
 rmSync(join(job.source,'drop.ts'))
 rmSync(join(job.source,'folder'),{recursive:true})
 write(job,'folder','now a file\n')
 chmodSync(join(job.source,'edit.ts'),0o755)
 assert.equal(repo.text('ls-tree','--name-only',stage()),'.gitignore\nedit.ts\nfolder\nnew.ts\npackage.json\ntheirs.ts')
 // Merge an edit, an addition and a deletion made by someone else.
 await repo.refresh(call,other,save)
 write(other,'edit.ts','one\n')
 write(other,'incoming.ts','three\n')
 rmSync(join(other.source,'theirs.ts'))
 await repo.submit(call,other,save,report)
 const old=job.base
 await repo.refresh(call,job,save)
 assert.notEqual(job.base,old)
 assert.equal(repo.text('ls-tree','--name-only',stage()),'.gitignore\nedit.ts\nfolder\nincoming.ts\nnew.ts\npackage.json')
 // Generated and secret files are refused and never reach the kept index.
 write(job,'.env','secret\n')
 assert.throws(()=>repo.stage(job),/credentials/)
 rmSync(join(job.source,'.env'))
 const final=stage(false),bytes=readFileSync(kept)
 // Any damage starts a fresh index, which then replaces the damaged one.
 const damaged=[Buffer.alloc(0),randomBytes(400),bytes.subarray(0,bytes.length>>1)]
 for(let at=0;at<bytes.length;at+=97){
  const flipped=Buffer.from(bytes)
  flipped[at]^=1
  damaged.push(flipped)
 }
 for(const damage of damaged){
  writeFileSync(kept,damage)
  assert.equal(stage(false),final)
 }
 assert.equal(stage(),final)
 // A lock left by a killed Git process belongs to nobody.
 writeFileSync(kept+'.lock','')
 assert.equal(stage(),final)
 // Heartbeats in separate processes never share an index.
 write(job,'edit.ts','parallel\n')
 const script=`import {repository} from ${JSON.stringify(new URL('../tools/world/repository.mjs',import.meta.url).href)}
  const repo=repository(),job=JSON.parse(process.argv[1])
  for(let i=0;i<5;i++)console.log(repo.text('rev-parse',repo.stage(job)+'^{tree}'))`
 const runs=await Promise.all(Array.from({length:4},()=>
  promisify(execFile)(process.execPath,['--input-type=module','-e',script,JSON.stringify(job)])))
 const expected=stage()
 for(const {stdout} of runs)assert.deepEqual(stdout.trim().split('\n'),Array(5).fill(expected))
})
