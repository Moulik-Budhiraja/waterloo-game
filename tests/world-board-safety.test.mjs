import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {execFile,execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {api,digest} from '../tools/world/api.mjs'
import {apply,board,leaseMs} from '../tools/world/queue.mjs'
import {revisionOp} from '../tools/world/revisions.mjs'
import {sign} from '../tools/world/sign.mjs'

const secret='fixture-board-key'
async function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'world-safety-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const state={tasks:[],history:[]},rows=new Map(),hash=await digest(secret)
 const photos={publish(){},put:(id,version,bytes)=>rows.set(id,{id,version,bytes}),get:id=>rows.get(id),remove:id=>rows.delete(id),
  packs:()=>[...rows.values()].filter(r=>r.id.startsWith('pack:'))}
 // The hosted transaction discards every change when an action throws.
 const transaction=change=>{
  const next=structuredClone(state),result=change(next)
  for(const key of Object.keys(state))delete state[key]
  Object.assign(state,next)
  return result
 }
 const handle=request=>api(request,hash,transaction,photos)
 const identity=name=>{
  const file=join(root,name)
  execFileSync('ssh-keygen',['-q','-t','ed25519','-N','','-f',file])
  return {file,key:readFileSync(file+'.pub','utf8').split(' ')[1]}
 }
 // Without a signer the request carries the board key.
 const send=async(op,payload,who,headers)=>{
  const body=typeof payload==='string'?payload:JSON.stringify(payload)
  headers??=who?sign(op,body,who.file):{authorization:'Bearer '+secret}
  const response=await handle(new Request('https://test/v1/'+op,{method:'POST',headers:{'content-type':'application/json',...headers},body}))
  return {status:response.status,...await response.json()}
 }
 return {root,state,handle,identity,send}
}
const task=(id,more={})=>({id,title:id,role:'test',instructions:'Check '+id,...more})

test('an expired collaborator list is named as the cause without revealing who is on it',async t=>{
 const {state,identity,send}=await fixture(t),listed=identity('listed'),stranger=identity('stranger')
 const replies=async()=>[await send('access',{},listed),await send('access',{},stranger)]
 const missing=await replies()
 assert.deepEqual((await send('roster',{keys:[{id:11,key:listed.key}]})),{status:200,updated:true})
 const current=await replies()
 assert.equal(current[0].role,'contributor')
 assert.deepEqual(current[1],{status:403,error:'A current GitHub repository collaborator key is required'})
 await send('add',{tasks:[task('one')]})
 state.roster.until=Date.now()-1
 const before=JSON.stringify(state)
 for(const [member,other] of [missing,await replies()]){
  assert.equal(member.status,403)
  assert.match(member.error,/collaborator list has expired/)
  assert.deepEqual(member,other)
 }
 assert.equal((await send('claim',{worker:'w'},listed)).status,403)
 assert.equal(JSON.stringify(state),before)
})
test('a wrong clock or an oversized request is not reported as a missing key',async t=>{
 const {identity,send}=await fixture(t),user=identity('user')
 await send('roster',{keys:[{id:11,key:user.key}]})
 const time=Date.now(),clock=t.mock.method(Date,'now',()=>time-120000)
 const headers=sign('access','{}',user.file)
 clock.mock.restore()
 const late=await send('access',{},null,headers)
 assert.equal(late.status,403)
 assert.match(late.error,/clock/)
 assert.match((await send('access',{},null,{})).error,/Sign in/)
 const large=await send('submit',{summary:'x'.repeat(70000)},user)
 assert.deepEqual(large,{status:400,error:'Expected a JSON object up to 64 KiB'})
})
test('the host can post a long collaborator list and a malformed batch is a client error',async t=>{
 const {state,identity,send}=await fixture(t),user=identity('user')
 // A 4096-bit RSA public key takes 716 characters.
 const keys=[{id:11,key:user.key},...Array.from({length:200},(_,i)=>({id:i+100,key:'A'.repeat(716)}))]
 assert.deepEqual(await send('roster',{keys}),{status:200,updated:true})
 assert.equal((await send('access',{},user)).role,'contributor')
 assert.equal((await send('roster',{keys},user)).status,403)
 assert.equal((await send('add',{tasks:Array(20).fill(task('x',{instructions:'y'.repeat(7000)}))})).status,400)
 assert.equal((await send('add',{tasks:[null]})).status,400)
 assert.deepEqual(state.tasks,[])
})
test('uploading a large change renews its claim up to the hour limit',()=>{
 const state={tasks:[],history:[]},rows=new Map(),base='a'.repeat(40),head='b'.repeat(40)
 const store={put:(id,version,bytes)=>rows.set(id,bytes)}
 revisionOp(state,'bootstrap',{head:base},true)
 apply(state,'add',{tasks:[task('pack')]},true)
 const [job]=apply(state,'claim',{worker:'w',protocol:1},false,Date.now(),1),{lease}=state.tasks[0]
 const upload=part=>revisionOp(state,'upload',{...job,base,head,part,count:4,data:'UEFDSwAA'},false,1,store)
 lease.expires=Date.now()+1000
 upload(0)
 assert.ok(lease.expires>Date.now()+leaseMs-5000)
 lease.deadline=Date.now()+60000
 upload(1)
 assert.equal(lease.expires,lease.deadline)
 lease.expires=Date.now()-1
 assert.throws(()=>upload(2),/expired/)
})
test('submitting again after a lost reply returns the saved result once',async t=>{
 const {root,state,handle,identity,send}=await fixture(t),user=identity('user'),other=identity('other')
 const repo=join(root,'repo'),home=join(root,'home')
 mkdirSync(repo)
 const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim()
 git('init','-q')
 git('config','user.name','Fixture')
 git('config','user.email','fixture@example.invalid')
 git('config','commit.gpgsign','false')
 writeFileSync(join(repo,'package.json'),'{}')
 git('add','.')
 git('commit','-qm','Fixture')
 const base=git('rev-parse','HEAD')
 await send('roster',{keys:[{id:11,key:user.key},{id:12,key:other.key}]})
 await send('add',{tasks:[task('one')]})
 await send('bootstrap',{head:base})
 let drop=true
 const server=createServer(async(req,res)=>{
  const body=await Array.fromAsync(req)
  const reply=await handle(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:Buffer.concat(body)}))
  // The board saves the result, then the connection drops before the reply.
  if(req.url==='/v1/submit'&&drop){drop=false;return req.socket.destroy()}
  res.writeHead(reply.status,Object.fromEntries(reply.headers))
  res.end(Buffer.from(await reply.arrayBuffer()))
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>{server.close();server.closeAllConnections()})
 const env={...process.env,WORLD_URL:'http://127.0.0.1:'+server.address().port,WORLD_HOME:home,WORLD_SOURCE:repo,WORLD_SIGNING_KEY:user.file,TMPDIR:root}
 for(const name of ['WORLD_KEY_FILE','WORLD_OUTPUT','WORLD_CACHE','WORLD_MODELS','WORLD_SLOTS'])delete env[name]
 const run=(op,...args)=>new Promise(resolve=>{
  const child=execFile(process.execPath,['tools/world/cli.mjs',op,...args],{env,timeout:30000},(error,out,err)=>resolve({code:error?.code??0,out,err}))
  child.stdin.on('error',()=>{})
  child.stdin.end('Measured the curb twice')
 })
 const claim=await run('claim')
 assert.equal(claim.code,0,claim.err)
 const {token}=state.tasks[0].lease,{source}=JSON.parse(claim.out)
 writeFileSync(join(source,'change'),'measured')
 assert.notEqual((await run('submit')).code,0)
 const saved=structuredClone(state.tasks[0]),events=state.history.length
 assert.equal(saved.stage,'Done')
 const again=await run('submit')
 assert.equal(again.code,0,again.err)
 assert.deepEqual(JSON.parse(again.out),{stage:'Done',synced:true,revision:saved.revision})
 assert.deepEqual(state.tasks[0],saved)
 assert.equal(state.history.length,events)
 assert.equal(state.world.tail.length,1)
 assert.equal(git('show',saved.revision+':change'),'measured')
 assert.deepEqual(readdirSync(join(home,(await digest(env.WORLD_URL)).slice(0,16))).filter(name=>name==='claim.json'),[])
 // Only the same account repeating the same claim sees it.
 const report={id:'one',token,stage:'Done',summary:'Repeat'}
 assert.equal((await send('submit',report,other)).status,409)
 assert.equal((await send('submit',report)).status,409)
 assert.equal((await send('submit',{...report,token:'unknown'},user)).status,409)
 assert.ok(!JSON.stringify(board(state)).includes(token))
 // A different report is refused, never answered with the earlier result.
 const first={...report,summary:'Measured the curb twice'}
 for(const changed of [report,{...first,stage:'Blocked'}]){
  const refused=await send('submit',changed,user)
  assert.equal(refused.status,409)
  assert.match(refused.error,/different report/)
  assert.deepEqual(state.tasks[0],saved)
 }
 assert.deepEqual(await send('submit',first,user),{status:200,stage:'Done',synced:true,revision:saved.revision})
 // A later decision on the task ends the repeat.
 state.tasks[0].stage='Blocked'
 await send('review',{id:'one',stage:'Pending',summary:'Measure again'})
 assert.equal((await send('submit',report,user)).status,409)
 assert.equal(state.tasks[0].stage,'Pending')
})
