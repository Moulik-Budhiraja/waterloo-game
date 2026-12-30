import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,board,leaseMs} from '../tools/world/queue.mjs'
import {api,digest,mirror} from '../tools/world/api.mjs'
import {offers} from '../tools/world/t3.mjs'
import {limit} from '../tools/world/policy.mjs'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {sign} from '../tools/world/sign.mjs'
import {machine} from '../tools/world/machine.mjs'
const identity=(t,type='ed25519')=>{
 const dir=mkdtempSync(join(tmpdir(),'world-fixture-')),file=join(dir,'identity')
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 execFileSync('ssh-keygen',['-q','-t',type,'-N','','-f',file])
 return {file,key:readFileSync(file+'.pub','utf8').split(' ')[1]}
}
import {effort} from '../tools/world/policy.mjs'
const fresh=()=>({tasks:[],history:[]})
const task=(id,deps=[],more={})=>({id,title:id,role:'test',instructions:'Check '+id,deps,...more})
const add=(state,...tasks)=>apply(state,'add',{tasks},true)
const take=(s,worker='A',admin=true,count=limit)=>apply(s,'claim',{worker,count},admin)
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
test('independent machine budgets share one exclusive task queue, stale claims cannot write or extend',async()=>{
 const s=fresh()
 add(s,...Array.from({length:20},(_,i)=>task('t'+i)))
 const jobs=await Promise.all(Array.from({length:12},(_,i)=>Promise.resolve().then(()=>apply(s,'claim',{worker:'agent'+i,machine:'one',slots:8},false))))
 const flat=jobs.flat()
 assert.equal(flat.length,8);assert.equal(new Set(flat.map(j=>j.id)).size,8)
 assert.deepEqual(apply(s,'claim',{worker:'one',slots:8},false),[])
 const other=take(s,'two',false,8)
 assert.equal(other.length,8)
 assert.equal(new Set([...flat,...other].map(t=>t.id)).size,16)
 assert.equal(board(s).devices,2)
 assert.equal((await machine('https://world.moulik.dev','a')),await machine('https://world.moulik.dev','a'))
 assert.notEqual(await machine('https://world.moulik.dev','a'),await machine('https://world.moulik.dev','b'))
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
test('community claims cannot change the queue, read private reviews or approve their own work',async t=>{
 const auth=identity(t)
 const s=fresh(),key=await digest('test')
 const call=async(op,payload={},admin=false)=>{
  const response=await api(new Request('https://test/v1/'+op,{method:'POST',headers:{'content-type':'application/json',...(admin?{authorization:'Bearer test'}:sign(op,JSON.stringify(payload),auth.file))},body:JSON.stringify(payload)}),key,fn=>fn(s))
  return [response.status,await response.json()]
 }
 await call('roster',{keys:[{key:auth.key,id:11}]},true)
 const tasks=[task('host',[],{pool:'host'}),task('public',[],{pool:'community'}),task('child',['public'])]
 assert.equal((await call('add',{tasks}))[0],403)
 assert.equal((await call('add',{tasks},true))[0],200)
 assert.equal((await call('claim',{worker:'guest',count:-1}))[0],400)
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
async function boardAccess(t){
 const state=fresh(),key=await digest('test'),a=identity(t),b=identity(t)
 const client=file=>async(op,payload={},status=200)=>{
  const body=JSON.stringify(payload)
  const auth=file?sign(op,body,file):{authorization:'Bearer test'}
  const req=new Request('https://test/v1/'+op,{method:'POST',headers:{'content-type':'application/json',...auth},body})
  const response=await api(req,key,fn=>fn(state))
  const result=await response.json()
  assert.equal(response.status,status,op+' '+JSON.stringify(result))
  return result
 }
 const host=client(),keys=[{id:11,key:a.key},{id:12,key:b.key}]
 await host('roster',{keys})
 return {state,host,keys,client,writer:client(a.file),other:client(b.file)}
}
test('a GitHub maintainer can retry blocked host work and review submissions while claiming as a contributor',async t=>{
 const {state,host,writer,other}=await boardAccess(t)
 const id='build-retry',retry={id,stage:'Pending',summary:'Test with the merged fix'}
 add(state,task(id,[],{pool:'host'}))
 const [job]=take(state)
 await host('submit',{...job,stage:'Blocked',summary:'Missing ground'})
 await writer('review',retry,403)
 await host('grant',{id:11})
 assert.deepEqual(await writer('access'),{id:11,role:'maintainer',keys:1})
 await other('review',{...retry,actor:11,admin:true,role:'maintainer'},403)
 assert.equal((await writer('inspect',{id})).summary,'Missing ground')
 assert.equal((await writer('review',retry)).stage,'Pending')
 await writer('add',{tasks:[task('public',[],{pool:'community'})]})
 const [claim]=await writer('claim',{worker:'guest'})
 assert.equal(claim.id,'public')
 await writer('release',claim)
 const [submission]=await other('claim',{worker:'other'})
 await other('submit',{...submission,stage:'Done',summary:'Checked'})
 assert.equal((await writer('inspect',submission)).summary,'Checked')
 assert.equal((await writer('review',{id:'public',stage:'Done',summary:'Verified'})).stage,'Done')
 for(const op of ['roster','grant','revoke','bootstrap','upstream','checkpoint']){
  await writer(op,{id:12,keys:[],head:'a'.repeat(40)},403)
 }
 assert.deepEqual(await other('access',{id:11}),{id:12,role:'contributor',keys:1})
})
test('board access follows a current GitHub account across key rotation and can be revoked independently',async t=>{
 const {state,host,keys,client,writer,other}=await boardAccess(t)
 const id=11,replacement=identity(t),next=client(replacement.file)
 await host('grant',{id:99},409)
 await host('grant',{id:'11'},400)
 await host('grant',{id})
 assert.deepEqual(await host('access',{id}),{id,role:'maintainer',keys:1})
 await host('roster',{keys:[keys[1],{id,key:replacement.key}]})
 await writer('access',{},403)
 assert.equal((await next('access')).role,'maintainer')
 await host('revoke',{id})
 assert.equal((await next('access')).role,'contributor')
 await next('add',{tasks:[task('denied')]},403)
 await host('grant',{id})
 state.roster.until=0
 await host('grant',{id:12},409)
 assert.deepEqual(await host('access',{id}),{id,role:'inactive',keys:0})
 await next('add',{tasks:[task('stale')]},403)
 await other('access',{},403)
 assert.deepEqual(state.tasks,[])
})
test('only current maintainers can fetch unpublished review photos by signed path',async t=>{
 const {state,host,keys}=await boardAccess(t)
 const member=identity(t),key=await digest('test')
 await host('roster',{keys:[...keys,{id:11,key:member.key}]})
 const path='/demo/library/a1.jpg',other='/demo/library/b2.jpg'
 const photos={get:id=>({version:id==='library'?'a1':'b2',bytes:new Uint8Array([42]),public:false})}
 const proof=()=>sign('evidence',JSON.stringify({path}),member.file)
 const get=(url,headers)=>api(new Request('https://test'+url,{headers}),key,fn=>fn(state),photos)
 assert.equal((await get(path)).status,403)
 assert.equal((await get(path,proof())).status,403)
 await host('grant',{id:11})
 const signed=proof()
 assert.equal((await get(other,signed)).status,403)
 assert.equal((await get(path,signed)).headers.get('content-type'),'image/jpeg')
 assert.equal((await get(path,signed)).status,409)
 await host('revoke',{id:11})
 assert.equal((await get(path,proof())).status,403)
 assert.equal((await get(other,{authorization:'Bearer test'})).status,200)
})
test('T3 offers fill free slots, respect pools, and only unlock a completed join',()=>{
 const s=fresh(),n=limit+2,a=i=>'a'+i
 add(s,task('join',[a(0),a(n-1)]),...Array.from({length:n},(_,i)=>task(a(i))),task('community',[],{pool:'community'}),task('host',[],{pool:'host',model:'opus',role:'plan'}))
 const offer=()=>apply(s,'offers',{worker:'A'},true)
 assert.equal(offer().length,limit)
 const jobs=take(s)
 assert.equal(offer().length,0)
 done(s,jobs[0]);assert.deepEqual(offer().map(t=>t.id),[a(limit)])
 for(const job of jobs.slice(1))done(s,job)
 assert.deepEqual(offers(board(s)).map(t=>t.id),[a(limit),a(limit+1),'community'])
 assert.deepEqual(offer().map(t=>t.id),[a(limit),a(limit+1),'host'])
 assert.deepEqual(offer().map(t=>t.target.options),[{reasoningEffort:'medium'},{reasoningEffort:'medium'},{effort:'high'}])
 for(const job of take(s))done(s,job)
 assert.deepEqual(offer().map(t=>t.id),['join'])
})
test('Pi is an opt-in Astra target, not a new model or a different queue',()=>{
 const s=fresh(),worker='guest'
 add(s,task('build-bench',[],{role:'build'}),task('spec-gym',[],{role:'plan',models:['astra','opus']}),
  task('other',[],{model:'fable'}),task('private',[],{pool:'host'}))
 const list=opts=>apply(s,'offers',{worker,...opts},false)
 const defaults=list()
 assert.deepEqual(list({astraProvider:'codex'}),defaults)
 assert.deepEqual(defaults[0].target,{providerInstanceId:'codex',model:'gpt-6.3-astra',options:{reasoningEffort:'medium'}})
 const pi={astraProvider:'pi'}
 const target=thinking=>({providerInstanceId:'pi',model:'openai-codex/gpt-6.3-astra',options:{thinking}})
 assert.deepEqual(list(pi),[{id:'build-bench',target:target('medium')},{id:'spec-gym',target:target('high')},defaults[2]])
 assert.deepEqual(list({...pi,models:['opus']}),list({models:['opus']}))
 assert.deepEqual(list(),defaults)
 for(const astraProvider of ['unknown',null,{}])assert.throws(()=>list({astraProvider}),{status:400})
 const [job]=apply(s,'claim',{worker,id:'build-bench',models:['astra']},false)
 assert.equal(job.model,'astra')
 assert.equal(job.effort,'medium')
 assert.deepEqual(list({...pi,slots:1}),[])
})
test('the signed helper requests Pi explicitly and refuses a legacy Codex reply',t=>{
 const {file}=identity(t)
 const s=fresh()
 add(s,task('build-bench',[],{role:'build'}))
 const run=(preference,legacy=false)=>{
  const reply=apply(s,'offers',{worker:'guest',astraProvider:legacy?undefined:preference},false)
  const stub=`globalThis.fetch=async(url,{body})=>{
   const payload=JSON.parse(body)
   if(new URL(url).pathname!=='/v1/offers'||payload.astraProvider!==process.env.WORLD_ASTRA_PROVIDER||payload.models.join(',')!=='astra')throw Error('Unexpected offer request')
   return Response.json(${JSON.stringify(reply)})
  }`
  const env={...process.env,WORLD_URL:'http://127.0.0.1:1',WORLD_SIGNING_KEY:file,WORLD_MODELS:'astra'}
  delete env.WORLD_KEY_FILE
  delete env.WORLD_ASTRA_PROVIDER
  if(preference)env.WORLD_ASTRA_PROVIDER=preference
  return JSON.parse(execFileSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(stub),'tools/world/cli.mjs','work'],{env,encoding:'utf8',stdio:'pipe'}))
 }
 assert.equal(run()[0].target.providerInstanceId,'codex')
 assert.equal(run('pi')[0].target.providerInstanceId,'pi')
 assert.throws(()=>run('pi',true),/Board returned Codex/)
})
test('the reserve prioritizes real repairs, bounds planning and never repeats a task',async()=>{
 const {reserve}=await import('../tools/world/frontier.mjs')
 const place={name:'Campus',x:0,z:0}
 const rows=[{id:'sector-0_0',stage:'Done',place},{id:'sector-0_0-edges',stage:'Blocked',place}]
 const tasks=reserve(rows)
 assert.equal(tasks[0].id,'sector-0_0-edges-repair')
 assert.deepEqual(reserve([...rows,...tasks]),[])
 assert.deepEqual(reserve([...rows,...Array.from({length:limit+4},()=>({id:'active',ready:true}))]),[])
})
test('effort and model assignments survive dispatch',()=>{
 for(const model of ['astra','opus','neon'])for(const role of ['build','extract','test','measure','place'])assert.equal(effort(role,model),model==='neon'?'low':'medium')
 for(const model of ['astra','opus'])for(const role of ['plan','research','review'])assert.equal(effort(role,model),'high')
 assert.throws(()=>effort('plan','neon'))
 const s=fresh();add(s,task('n',[],{model:'neon'}),task('o',[],{model:'opus',role:'research'}))
 const [j]=apply(s,'claim',{models:['opus'],worker:'test'},true)
 assert.equal(j.id,'o');assert.equal(j.effort,'high')
 assert.deepEqual(apply(s,'claim',{models:['astra'],worker:'x'},true),[])
})
test('Ralph stays at its limit while one contributor can fill all remaining work',()=>{
 const s=fresh(),total=35,rest=total-limit
 add(s,...Array.from({length:total},(_,i)=>task('work'+i)))
 assert.equal(take(s).length,limit)
 assert.deepEqual(take(s,'other-host-process'),[])
 assert.throws(()=>apply(s,'claim',{worker:'A',slots:limit+1},true))
 const guest=(op,opts={})=>apply(s,op,{worker:'friend',machine:'A',...opts},false,Date.now(),'123')
 assert.equal(guest('offers').length,rest)
 assert.equal(offers(board(s)).length,rest)
 assert.equal(guest('claim',{count:rest-4}).length,rest-4)
 assert.deepEqual(guest('offers',{slots:rest-4}),[])
 assert.equal(guest('offers',{slots:rest-2}).length,2)
 assert.equal(guest('claim',{count:1000}).length,4)
 assert.equal(board(s).hostActive,limit)
 assert.equal(board(s).hostLimit,limit)
 assert.deepEqual(guest('offers'),[])
})
test('separate contributors can exceed eight total slots and release unused capacity',()=>{
 const state=fresh()
 add(state,...Array.from({length:10},(_,i)=>task('p'+i,[],{pool:'community'})))
 const a=take(state,'one',false,5),b=take(state,'two',false,5)
 assert.equal(a.length,5);assert.equal(b.length,5)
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

test('a visual task keeps its pin and cannot be completed without a demo and comparison',async()=>{
 const s=fresh(),place={name:'Library',x:1,z:-3}
 add(s,task('library',[],{role:'build',place}))
 assert.throws(()=>add(s,task('invalid',[],{place:{...place,x:Infinity}})))
 const [job]=take(s)
 assert.deepEqual(job.place,place)
 assert.throws(()=>done(s,job),/photograph/)
 assert.throws(()=>apply(s,'submit',{...job,stage:'In review',summary:'Built'},true),/photograph/)
 apply(s,'submit',{...job,stage:'Blocked',summary:'Missing render'},true)
 const review={id:'library',stage:'Done',summary:'Accepted'}
 assert.throws(()=>apply(s,'review',review,true),/photograph/)
 const key=await digest('tester'),images=new Map()
 const photos={put:(id,version,bytes,visible)=>images.set(id,{version,bytes,public:visible}),get:id=>images.get(id),publish(){}}
 const post=async (image,view)=>api(new Request('https://test/v1/demo',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer tester'},body:JSON.stringify({id:job.id,image,view})}),key,fn=>fn(s),photos)
 assert.equal((await post('abcdef')).status,400)
 const {demo}=await import('../tools/world/demo.mjs')
 const photo=await demo(new URL('../tools/world/web/candidate/bench.jpg',import.meta.url))
 const result=await post(photo)
 assert.equal(result.status,200)
 const path=(await result.json()).demo
 assert.equal((await api(new Request('https://test'+path),key,null,photos)).headers.get('content-type'),'image/jpeg')
 assert.throws(()=>apply(s,'review',review,true),/context/)
 assert.equal((await post(photo,'context')).status,409)
 const wide=await demo(new URL('../tools/world/web/candidate/wide.jpg',import.meta.url))
 assert.equal((await post(wide,'context')).status,200)
 assert.throws(()=>apply(s,'review',review,true),/comparison/)
 const decision={...review,comparison:'https://example.org/source Compare the edge and the paving.'}
 assert.throws(()=>apply(s,'review',decision,true),/Independent/)
 apply(s,'audit',{id:job.id},true)
 assert.equal((await post(photo)).status,409)
 const [audit]=take(s)
 assert.equal(audit.effort,'high')
 assert.throws(()=>done(s,audit),/independent/)
 apply(s,'submit',{...audit,stage:'Done',summary:'Checked both views, the curb and adjacent travel corridor against https://example.org/photo and found no remaining issue.'},true)
 apply(s,'review',decision,true)
 assert.equal(board(s).tasks.find(t=>t.id===job.id).stage,'Done')
})

test('sector ownership is stable and plans cannot outrun reviews',async()=>{
 const {next,sections}=await import('../tools/world/frontier.mjs')
 const p=[[89,0],[129,0],[129,10],[89,10]]
 const blocks=Array.from({length:8},(_,id)=>({id,p:p.map(([x,z])=>[x+id*200,z])}))
 assert.equal(sections(blocks)[0].id,'sector-1_0')
 blocks[0].p.reverse();blocks[0].p.push(blocks[0].p[0])
 const jobs=next([],blocks)
 assert.equal(jobs.length,15);assert.deepEqual(next(jobs,blocks),[])
 jobs.find(t=>t.id==='sector-1_0-check').stage='Done'
 assert.equal(next(jobs,blocks).length,5)
})

test('a mirrored demo keeps its image type and historical work still requires evidence',()=>{
 const response=mirror(new Response('image',{headers:{'content-type':'image/jpeg'}}))
 assert.equal(response.headers.get('content-type'),'image/jpeg')
 const s=fresh(),payload={task:task('capture')}
 assert.throws(()=>apply(s,'record',payload,false))
 apply(s,'record',payload,true)
 assert.equal(s.tasks[0].stage,'In review')
 assert.throws(()=>apply(s,'review',{id:'capture',stage:'Done',summary:'Accepted'},true),/photograph/)
})

test('visual submissions create a separate high effort review and do not release dependencies',()=>{
 const s=fresh();add(s,task('wall',[],{role:'build'}),task('paint',['wall']))
 const [job]=take(s)
 Object.assign(s.tasks[0],{demo:'/near.jpg',context:'/far.jpg'})
 assert.throws(()=>done(s,job),/reference/)
 apply(s,'submit',{...job,stage:'In review',summary:'Both views show the same edge condition as https://example.org/wall with an inferred joint depth.'},true)
 const [check]=take(s)
 assert.equal(check.role,'review')
 assert.equal(check.effort,'high')
 assert.deepEqual(take(s),[])
 assert.deepEqual(check.refs.slice(0,2),['https://world.moulik.dev/near.jpg','https://world.moulik.dev/far.jpg'])
})
test('no anonymous, unlisted, tampered, replayed, revoked or expired collaborator writes',async t=>{
 const s=fresh(),admin=await digest('secret'),a=identity(t),b=identity(t,'rsa')
 const send=async(op,payload,proof={})=>{
  const req=new Request('https://test/v1/'+op,{method:'POST',headers:{'content-type':'application/json',...proof},body:JSON.stringify(payload)})
  return api(req,admin,fn=>fn(s))
 }
 add(s,task('one'),task('two'))
 const original=JSON.stringify(s)
 for(const op of ['claim','heartbeat','submit','release','demo','review','recover','roster'])assert.equal((await send(op,{})).status,403)
 const p={worker:'P'},proof=sign('claim',JSON.stringify(p),a.file)
 assert.equal((await send('claim',p,proof)).status,403)
 assert.equal(JSON.stringify(s),original)
 s.roster={keys:[{id:2,key:a.key},{id:3,key:b.key}],until:Date.now()+100000}
 assert.equal((await send('claim',{...p,count:2},proof)).status,403)
 assert.equal((await send('release',p,proof)).status,403)
 const [job]=await (await send('claim',p,proof)).json()
 assert.equal((await send('claim',p,proof)).status,409)
 const release=who=>send('release',job,sign('release',JSON.stringify(job),who.file))
 assert.equal((await release(b)).status,409)
 s.roster.keys.shift()
 assert.equal((await release(a)).status,403)
 s.roster.until=0
 assert.equal((await release(b)).status,403)
 assert.equal(board(s).tasks[0].stage,'Running')
 assert.ok(!JSON.stringify(board(s)).includes(a.key))
})
test('failed visual checks generate bounded repairs and only independent approval releases dependents',()=>{
 const s=fresh(),place={name:'Table',x:0,z:0}
 add(s,task('study',[],{place,role:'build'}),task('later',['study']))
 const [work]=take(s)
 const root=s.tasks[0],submit=j=>apply(s,'submit',{...j,stage:'Done',summary:'Checked views and clearances against https://example.org/photo with corrected physical seating and desk clearances.'},true)
 Object.assign(root,{demo:'a',context:'b'});submit(work)
 const [check]=take(s)
 apply(s,'submit',{...check,stage:'Blocked',summary:'Backpack clips chair'},true)
 const [fix]=apply(s,'recover',{},true).repairs
 assert.equal(root.repair,fix)
 assert.deepEqual(apply(s,'recover',{},true).repairs,[])
 const [job]=take(s)
 assert.match(job.instructions,/Backpack clips chair/)
 const repair=s.tasks.find(t=>t.id===job.id)
 Object.assign(repair,{demo:'c',context:'d'});submit(job)
 const review=()=>apply(s,'review',{id:fix,stage:'Done',summary:'Verified in game',comparison:'Measured the seated avatar again using https://example.org/photo'},true)
 assert.throws(review)
 const audit=take(s)
 assert.equal(audit.length,1)
 submit(audit[0])
 assert.deepEqual(take(s),[])
 review()
 assert.equal(take(s)[0].id,'later')
})
test('gameplay repairs require a replay, a second outcome and later consequences',()=>{
 const s=fresh()
 add(s,task('fix-system-response-play-1',[],{role:'build'}))
 const [job]=take(s)
 assert.match(job.instructions,/free roam/)
 Object.assign(s.tasks[0],{demo:'close',context:'wide'})
 const send=summary=>apply(s,'submit',{...job,stage:'In review',summary},true)
 const comparison='Response at the station seen in two views and checked against https://example.org/photo'
 assert.throws(()=>send(comparison),/Trigger/)
 const branch=comparison+'\nTrigger: Approached an owner and spoke to them.\nAlternative: Walked away without agreeing to a task.'
 assert.throws(()=>send(branch),/Aftermath/)
 send(branch+'\nAftermath: No active task or payment after returning.')
 const [audit]=take(s)
 assert.match(audit.instructions,/Replay the interaction/)
})
test('Fable models use native personal Claude and independent high effort review',async()=>{
 const {batch}=await import('../tools/world/frontier.mjs')
 const s=fresh()
 const rows=batch({id:'sector-0_-1',x:0,z:-200,buildings:[{id:1,name:'E3'}]})
 assert.equal(rows[1].model,'fable')
 const id='fix-sector-0_-1-model-1'
 add(s,task('other',[],{pool:'host'}),task(id,[],{role:'build',pool:'host'}))
 const [offer]=apply(s,'offers',{worker:'host'},true).filter(t=>t.id===id)
 assert.deepEqual(offer.target,{providerInstanceId:'claudeAgent',model:'claude-fable-5-2',options:{effort:'medium'}})
 assert.equal(apply(s,'offers',{worker:'friend'},false).length,0)
 const [model]=apply(s,'claim',{worker:'host',id},true)
 assert.equal(model.model,'fable')
 const t=s.tasks.find(t=>t.id===id)
 Object.assign(t,{demo:'a',context:'b'})
 apply(s,'submit',{...model,stage:'In review',summary:'Checked both close and distance views against the photos at https://example.org/reference'},true)
 const check=apply(s,'offers',{worker:'host'},true).find(job=>job.id===t.audit)
 assert.deepEqual(check.target.options,{reasoningEffort:'high'})
 assert.throws(()=>effort('review','fable'))
})
