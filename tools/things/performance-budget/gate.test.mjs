import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sceneLimits,ownerLimits,batch,contribution,grade} from './ledger.mjs'
import {verifyJob} from './certify.mjs'
const sample={percentileMs:18,maximumMs:40,calls:1031,triangles:5000000,bytes:2147483648}
test('freeze exact margins, clip shares and reject invalid inputs',()=>{
 const s=sceneLimits('laptop',sample)
 assert.equal(s.calls,1238)
 assert.ok(Object.isFrozen(s))
 for(const [v,want] of [[0,1],[.5,.6],[.51,.7],[20,20]])
   assert.equal(ownerLimits('laptop',s,{...sample,percentileMs:v}).percentileMs,want)
 assert.equal(sceneLimits('phone',{...sample,calls:0}).calls,0)
 assert.throws(()=>sceneLimits('phone',{...sample,bytes:NaN}))
})
test('new owner limits, batch and combined calls',()=>{
 for(const device of ['phone','laptop']){
   const s=sceneLimits(device,sample),limits=ownerLimits(device,s)
   for(const key of Object.keys(limits)){
     const rows=value=>grade('new',device,'quad',{...limits,[key]:value},limits).filter(r=>r.over)
     assert.equal(rows(limits[key]).length,0)
     assert.equal(rows(limits[key]+(key==='percentileMs'?.1:1))[0].metric,key)
   }
 }
 const rows=batch('a',6,8,[{owner:'a',start:0,count:4},{owner:'b',start:4,count:4}])
 assert.deepEqual([...rows.values()],[{calls:1,triangles:8},{calls:0,triangles:8}])
 assert.throws(()=>batch('a',6,8,[{owner:'b',start:1,count:7}]))
})
test('paired controls preserve workload and exclusive floor',()=>{
 for(const [ms,want] of [[18,.5],[17,.5],[15,2]]){
   const pairs=['full','control','full'].map(order=>({order,exclusive:[.5],
     full:{intervals:[17],heap:20,graphics:10,calls:1,triangles:8,parity:[0,1],storage:12,draws:[[1,8],[1,8]],spans:[0,.5]},
     control:{intervals:[ms],heap:22,parity:[0,1],storage:2,draws:[[0,0],[0,0]],spans:[0,0]}}))
   assert.equal(contribution('lamp',pairs).percentileMs,want)
   pairs[0].control.parity[1]='different'
   assert.throws(()=>contribution('lamp',pairs))
 }
})
test('stale completion ignored and corrupt response rejected',()=>{
 const job={request:'next',profiles:['laptop','phone'],owners:['a'],payload:'x'}
 assert.equal(verifyJob(job,{...job,request:'old',complete:true}),false)
 for(const change of [{profiles:['laptop']},{owners:[]},{payload:'y'},{complete:false}])
   assert.throws(()=>verifyJob(job,{...job,complete:true,...change}))
})

test('scopes exclude child work and discard stale jobs',async t=>{
 const {scope,deferred,connect,limits,bind}=await import('../../../src/things/performance-budget/index.ts')
 let now=0
 t.mock.method(performance,'now',()=>now)
 const spans=[],objects=[]
 const session={span:(...args)=>spans.push(args),limits:()=>sample,bind:(...args)=>objects.push(args)}
 const close=connect(session)
 const late=deferred('a',()=>assert.fail('stale job'))
 try{
   assert.ok(Object.isFrozen(limits('phone','shops','a')))
   assert.throws(()=>connect(session))
   scope('a','update',()=>{
     now=1
     scope('b','draw',()=>{now=3})
     now=6
   })
   bind('b',{},'mesh')
   assert.equal(objects.length,1)
   assert.deepEqual(spans,[['b','draw',2],['a','update',4]])
 }finally{close()}
 const next=connect({...session})
 try{late()}finally{next()}
 assert.throws(()=>limits('phone','shops','a'))
})
test('registration cleanup is idempotent and events are immutable',async()=>{
 const {registerCost,inventory,observe,publish}=await import('../../../src/things/performance-budget/index.ts')
 const item={peak:1,cases:['shops'],active:()=>['lamp'],resources:[],batches:[],control:()=>()=>{},replay(){}}
 const remove=registerCost('a',item)
 assert.throws(()=>registerCost('a',item))
 remove()
 const again=registerCost('a',item)
 remove()
 assert.deepEqual(inventory()[0].active,['lamp'])
 again()
 assert.deepEqual(inventory(),[])
 let count=0
 const stop=observe(e=>{assert.ok(Object.isFrozen(e));count++})
 publish({type:'sample'})
 stop()
 publish({type:'complete'})
 assert.equal(count,1)
})

test('replay preserves outputs, enforces order and restores only once',async()=>{
 const {control,registerCost,recordCosts,bind}=await import('../../../src/things/performance-budget/index.ts')
 const seen=[]
 const descriptor={peak:1,cases:['quad'],active:()=>['one'],resources:['mesh'],batches:[],
   control:()=>()=>seen.push('restore'),replay:(tick,value)=>seen.push([tick,value.x])}
 const a=registerCost('a',descriptor),b=registerCost('b',descriptor)
 const run=recordCosts(()=>sample)
 try{
   const resource={}
   bind('a',resource,'mesh')
   assert.equal(run.owner(resource,'mesh'),'a')
   assert.throws(()=>bind('b',resource,'mesh'))
   const outputs=[{x:1},{x:2}]
   const playback=control('a',outputs)
   outputs[1].x=9
   assert.throws(()=>playback.advance(1))
   playback.advance(0)
   playback.advance(1)
   playback.finish()
   playback.finish()
   assert.deepEqual(seen,[[0,1],[1,2],'restore'])
   assert.throws(()=>playback.advance(0))
   const interrupted=control('a',outputs)
   assert.throws(()=>interrupted.finish(),/Incomplete/)
   assert.equal(seen.length,4)
 }finally{run.disconnect();a();b()}
})

test('exclusive spans use host time while game time is frozen',async t=>{
 const {recordCosts,scope}=await import('../../../src/things/performance-budget/index.ts')
 t.mock.method(performance,'now',()=>0)
 let host=0
 const trace=recordCosts(()=>sample,()=>host)
 try{
   scope('lamp','update',()=>{host=1.25})
   assert.equal(trace.closeFrame().lamp,1.25)
   assert.deepEqual(Object.keys(trace.closeFrame()),[])
 }finally{trace.disconnect()}
})

test('only provisional scene time is advisory, measured budgets still block',async()=>{
 const {blockingFailures}=await import('./certify.mjs')
 const rows=[{owner:'scene',unit:'ms'},{owner:'scene',unit:'bytes'},{owner:'a',unit:'ms'}]
 assert.deepEqual(blockingFailures(rows,true),rows.slice(1))
 assert.deepEqual(blockingFailures(rows,false),rows)
})

test('raw paired draws, exclusive spans and storage must agree with every summary',()=>{
 const arm=()=>({parity:[[0],[1],[2]],intervals:[16,16],draws:[[10,70],[20,15],[10,15]],spans:[0,0,0],heap:20,storage:100})
 const pairs=['full','control','full'].map(order=>({order,exclusive:[0,99],
   full:{...arm(),draws:[[1010,70],[21,2000015],[10,15]],spans:[200,-0,99],calls:1000,triangles:2000000,
     storage:125,graphics:25},control:arm()}))
 const expected={percentileMs:99,calls:1000,triangles:2000000,bytes:25}
 assert.deepEqual(contribution('lamp',pairs),expected)
 assert.deepEqual(contribution('lamp',JSON.parse(JSON.stringify(pairs))),expected)
 const stripped=structuredClone(pairs)
 for(const {full,control} of stripped)for(const side of [full,control]){
   side.parity='same'
   delete side.draws
   delete side.spans
   delete side.storage
 }
 assert.throws(()=>contribution('lamp',stripped))
 for(const mutate of [
   p=>p.full.calls=0,p=>p.full.triangles=0,p=>p.full.graphics=0,p=>p.exclusive[1]=0,
   p=>p.full.spans.pop(),p=>p.control.spans.pop(),p=>p.control.draws.pop(),p=>p.control.draws[1][0]=22,
   p=>p.full.draws[0][0]=1010.1,p=>p.full.draws[1][1]=NaN,p=>p.full.spans[0]=-1,
   p=>{delete p.full.draws;delete p.control.draws},p=>{delete p.full.spans;delete p.control.spans}
 ]){
   const bad=structuredClone(pairs)
   mutate(bad[1])
   assert.throws(()=>contribution('lamp',bad))
 }
})
