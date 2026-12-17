import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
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
test('parallel contributors exchange binary packs and preserve both sides of conflicts',{skip:!existsSync('.git')},async t=>{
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
