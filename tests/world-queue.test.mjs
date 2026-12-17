import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,board,leaseMs} from '../tools/world/queue.mjs'
import {api,digest,mirror} from '../tools/world/api.mjs'
import {work} from '../tools/world/client.mjs'
import {effort} from '../tools/world/policy.mjs'
const fresh=()=>({tasks:[],history:[]})
const task=(id,deps=[],more={})=>({id,title:id,role:'test',instructions:'Check '+id,deps,...more})
const add=(state,...tasks)=>apply(state,'add',{tasks},true)
const take=(s,worker='A',admin=true,count=8)=>apply(s,'claim',{worker,count},admin)
const done=(s,job,admin=true)=>apply(s,'submit',{...job,stage:'Done',summary:'Verified '+job.id},admin)
test('forward references, duplicate IDs, invalid edges and edits are atomic',()=>{
 const s=fresh()
 for(const batch of [[task('a',['b'])],[task('a'),task('a')],[task('a',['b']),task('b',['a'])],[task('a',['a'])],[task('a',['b','b']),task('b')]]){
  assert.throws(()=>add(s,...batch))
  assert.deepEqual(s,fresh())
 }
 add(s,task('b',['a']),task('a'))
 assert.throws(()=>apply(s,'depends',{id:'a',deps:['b']},true))
 const [a]=take(s);assert.equal(a.id,'a')
 assert.throws(()=>apply(s,'depends',{id:'a',deps:[]},true))
 done(s,a);assert.equal(take(s)[0].id,'b')
})
test('global limit includes all machines, stale claims cannot write or extend',async()=>{
 const s=fresh()
 add(s,...Array.from({length:11},(_,i)=>task('t'+i)))
 const jobs=await Promise.all(Array.from({length:12},(_,i)=>Promise.resolve().then(()=>take(s,'host'+i,false))))
 const flat=jobs.flat()
 assert.equal(flat.length,8);assert.equal(new Set(flat.map(j=>j.id)).size,8)
 assert.deepEqual(take(s),[])
 const old=flat[0],time=Date.now()+leaseMs+1
 assert.throws(()=>apply(s,'heartbeat',old,false,time))
 const [next]=apply(s,'claim',{worker:'z'},false,time)
 assert.equal(next.id,old.id);assert.notEqual(next.token,old.token)
 assert.throws(()=>done(s,old,false))
 assert.ok(!JSON.stringify(board(s)).includes(next.token))
 assert.throws(()=>apply(s,'submit',{...next,stage:'Done',summary:'invalid'},true))
 apply(s,'heartbeat',next,false,time+1000)
 assert.equal(apply(s,'release',next,false,time+2000).stage,'Pending')
})
test('failed prerequisites hold descendants, review and retry release only accepted results',()=>{
 const s=fresh()
 add(s,task('b',['a']),task('c',['b']),task('a'),task('d',['a']))
 const [a]=take(s)
 apply(s,'submit',{...a,stage:'Blocked',summary:'Missing'},true)
 assert.equal(board(s).tasks.filter(t=>t.held).length,3)
 assert.deepEqual(take(s),[])
 apply(s,'review',{id:'a',stage:'Pending',summary:'Try again'},true)
 const [again]=take(s)
 assert.match(again.instructions,/Check a/);assert.match(again.instructions,/Try again/)
 done(s,again)
 const jobs=take(s);assert.deepEqual(jobs.map(t=>t.id),['b','d'])
 assert.equal(jobs[0].inputs[0].result,'Verified a')
})
test('community claims cannot change the queue, read private reviews or approve their own work',async()=>{
 const s=fresh(),key=await digest('test')
 const call=async(op,payload={},admin=false)=>{
  const response=await api(new Request('https://test/v1/'+op,{method:'POST',headers:{'content-type':'application/json',...(admin?{authorization:'Bearer test'}:{})},body:JSON.stringify(payload)}),key,fn=>fn(s))
  return [response.status,await response.json()]
 }
 const tasks=[task('host',[],{pool:'host'}),task('public',[],{pool:'community'}),task('child',['public'])]
 assert.equal((await call('add',{tasks}))[0],403)
 assert.equal((await call('add',{tasks},true))[0],200)
 assert.equal((await call('claim',{worker:'guest',count:16}))[0],400)
 const [job]=(await call('claim',{worker:'guest'}))[1]
 assert.equal(job.id,'public');assert.equal((await call('claim',{worker:'guest'}))[1].length,0)
 assert.equal((await call('submit',{...job,stage:'Done',summary:'Untrusted text'}))[1].stage,'In review')
 assert.doesNotMatch(JSON.stringify(board(s)),/Untrusted text/)
 assert.equal((await call('inspect',job))[0],403)
 const review={id:job.id,stage:'Done',summary:'Approved'}
 assert.equal((await call('review',review))[0],403)
 assert.deepEqual(take(s,'other',false),[])
 assert.equal((await call('review',review,true))[0],200)
 const [child]=take(s,'other',false)
 assert.equal(child.inputs[0].result,'Approved')
 assert.equal((await call('submit',job))[0],409)
})
test('dispatcher fills eight slots, refills them and starts a join only after both predecessors',async()=>{
 const state=fresh(),seen=[],finished=[]
 const ids=Array.from({length:10},(_,i)=>'a'+i)
 add(state,task('join',['a0','a9']),...ids.map(id=>task(id)))
 let peak=0,running=0
 const run=async job=>{
  if(job.id==='join')assert.ok(finished.includes('a0')&&finished.includes('a9'))
  seen.push(job.id);peak=Math.max(peak,++running)
  await new Promise(resolve=>setTimeout(resolve,job.id==='a0'?35:5))
  finished.push(job.id);running--;return {stage:'Done',summary:'Passed'}
 }
 const call=async(op,payload)=>apply(state,op,payload,true)
 await Promise.all(['one','two'].map(worker=>work({call,run,worker,models:['astra'],concurrency:5,signal:new AbortController().signal,idle:30,once:true})))
 assert.equal(new Set(seen).size,11);assert.equal(seen.length,11);assert.equal(peak,8)
 assert.ok(state.tasks.every(t=>t.stage==='Done'))
})
test('effort and model assignments survive dispatch',()=>{
 for(const model of ['astra','opus','neon'])for(const role of ['build','extract','test','measure','place'])assert.equal(effort(role,model),'low')
 for(const model of ['astra','opus'])for(const role of ['plan','research','review'])assert.equal(effort(role,model),'high')
 assert.throws(()=>effort('plan','neon'))
 const s=fresh();add(s,task('n',[],{model:'neon'}),task('o',[],{model:'opus',role:'research'}))
 const [j]=apply(s,'claim',{models:['opus'],worker:'test'},true)
 assert.equal(j.id,'o');assert.equal(j.effort,'high')
 assert.deepEqual(apply(s,'claim',{models:['astra'],worker:'x'},true),[])
})
test('separate contributors can share all eight slots and release unused capacity',()=>{
 const state=fresh()
 add(state,...Array.from({length:10},(_,i)=>task('p'+i,[],{pool:'community'})))
 const a=take(state,'one',false,5),b=take(state,'two',false,5)
 assert.equal(a.length,5);assert.equal(b.length,3)
 assert.equal(take(state,'third',false).length,0)
 apply(state,'release',b[0])
 const [reclaimed]=take(state,'third',false)
 assert.equal(reclaimed.id,b[0].id)
 assert.throws(()=>done(state,b[0],false))
})

test('the Tailscale mirror returns decoded JSON without upstream compression or length',async()=>{
 const response=mirror(new Response('{"limit":8}',{headers:{'content-encoding':'br','content-length':'999'}}))
 assert.equal(response.headers.has('content-encoding'),false)
 assert.equal(response.headers.has('content-length'),false)
 assert.deepEqual(await response.json(),{limit:8})
})
