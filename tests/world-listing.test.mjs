import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {DatabaseSync} from 'node:sqlite'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {digest} from '../tools/world/api.mjs'
import {listing} from '../tools/world/listing.mjs'
import {fetchBoard} from '../tools/world/network.mjs'
import {apply} from '../tools/world/queue.mjs'
import {sign} from '../tools/world/sign.mjs'

const secret='fixture-board-key',root=new URL('../',import.meta.url),file=path=>fileURLToPath(new URL(path,root))
const picture=name=>readFileSync(file('tools/world/web/'+name+'.jpg')).toString('base64')
const stubs={
 'cloudflare:workers':'export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}',
 './assets.js':'export default new Map()'
}
const {outputFiles:[bundle]}=await build({entryPoints:[file('tools/world/cloud.mjs')],bundle:true,write:false,format:'esm',platform:'browser',
 plugins:[{name:'stubs',setup(b){
  b.onResolve({filter:/^(cloudflare:workers|\.\/assets\.js)$/},({path})=>({path,namespace:'stub'}))
  b.onLoad({filter:/.*/,namespace:'stub'},({path})=>({contents:stubs[path]}))
 }}]})
const cloud=await import('data:text/javascript;base64,'+Buffer.from(bundle.contents).toString('base64'))

// The deployed Worker on a local SQLite file. It counts how often the queue is read.
async function worker(){
 const db=new DatabaseSync(':memory:'),env={MAINTAINER_HASH:await digest(secret)}
 let reads=0
 const exec=(query,...args)=>{
  if(query==='SELECT value FROM queue ORDER BY id')reads++
  const rows=db.prepare(query).all(...args.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v))
  return {toArray:()=>rows}
 }
 const transactionSync=change=>{
  db.exec('BEGIN')
  try{const result=change();db.exec('COMMIT');return result}
  catch(e){db.exec('ROLLBACK');throw e}
 }
 let queue
 const start=()=>{queue=new cloud.WorldQueue({storage:{sql:{exec},transactionSync}},env)}
 start()
 env.QUEUE={getByName:()=>queue}
 const open=(path,options)=>cloud.default.fetch(new Request('https://test'+path,options),env)
 return {
  // Cloudflare can drop an idle board from memory at any time.
  restart:start,reads:()=>reads,open,
  get:(path,tag)=>open(path,tag?{headers:{'if-none-match':tag}}:{}),
  state:()=>JSON.parse(exec('SELECT value FROM queue ORDER BY id').toArray().map(r=>r.value).join('')),
  async send(op,payload,signer){
   const body=JSON.stringify(payload),proof=signer?sign(op,body,signer):{authorization:'Bearer '+secret}
   const response=await open('/v1/'+op,{method:'POST',headers:{'content-type':'application/json',...proof},body})
   return {status:response.status,...await response.json()}
  }
 }
}
function member(t){
 const dir=mkdtempSync(join(tmpdir(),'world-listing-')),signer=join(dir,'member')
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 execFileSync('ssh-keygen',['-q','-t','ed25519','-N','','-f',signer])
 return {signer,key:readFileSync(signer+'.pub','utf8').split(' ')[1]}
}
const task=(id,more={})=>({id,title:'Title '+id,role:'test',instructions:'Do '+id,...more})

test('polls of an unchanged board are empty and read the queue once',async()=>{
 const {get,send,reads}=await worker()
 await send('add',{tasks:[task('one'),task('two',{deps:['one']})]})
 const first=await get('/page.json'),tag=first.headers.get('etag'),before=reads()
 assert.equal(first.status,200)
 assert.match(tag,/^"[^"]+"$/)
 assert.equal(first.headers.get('cache-control'),'no-store')
 const report=await get('/task/one.json')
 for(let i=0;i<20;i++){
  for(const [path,seen] of [['/page.json',tag],['/task/one.json',report.headers.get('etag')]]){
   const poll=await get(path,seen)
   assert.equal(poll.status,304)
   assert.equal((await poll.arrayBuffer()).byteLength,0)
  }
 }
 assert.equal(reads(),before)
 // Every tab shares the one read that follows a change.
 await send('add',{tasks:[task('three')]})
 const changed=reads(),tabs=await Promise.all(Array.from({length:20},()=>get('/page.json',tag)))
 assert.deepEqual(tabs.map(r=>r.status),Array(20).fill(200))
 assert.equal(reads(),changed+1)
 // A heartbeat changes nothing that the page shows, so it stays a 304.
 const job=(await send('claim',{worker:'w'}))[0]
 const running=(await get('/page.json',tag)).headers.get('etag')
 assert.notEqual(running,tag)
 assert.equal((await send('heartbeat',job)).status,200)
 assert.equal((await get('/page.json',running)).status,304)
})

test('the page and its reports repeat only what the public board publishes',async()=>{
 const {get,send,state,open}=await worker()
 await send('roster',{keys:[{id:11,key:'private-key'}]})
 await send('add',{tasks:[task('one',{role:'build',refs:['https://example.org/photo'],place:{name:'Hall',x:1,z:2}}),task('two',{deps:['one']})]})
 await send('claim',{worker:'secret-worker',machine:'secret-machine',id:'one'})
 const text=await (await get('/board.json')).text()
 // Command line clients read this file. Leave it as the queue writes it.
 assert.equal(text,JSON.stringify(apply(state(),'board')))
 const board=JSON.parse(text),page=await (await get('/page.json')).json()
 assert.deepEqual(page.tasks.map(t=>t.id),board.tasks.map(t=>t.id))
 assert.deepEqual(Object.keys(page).filter(k=>!['tasks','history'].includes(k)).map(k=>[k,page[k]]),['progress','devices','hostActive','hostLimit'].map(k=>[k,board[k]]))
 for(const [i,event] of page.history.entries())assert.deepEqual(event,Object.fromEntries(['seq','id','stage','note'].map(k=>[k,board.history[i][k]])))
 for(const [i,row] of page.tasks.entries()){
  const original=board.tasks[i]
  const report=await (await get('/task/'+row.id+'.json')).json()
  for(const part of [row,report])for(const [key,value] of Object.entries(part))assert.deepEqual(value,original[key],row.id+' '+key)
  assert.deepEqual(Object.keys(original).filter(k=>!(k in row)&&!(k in report)).sort(),
   ['completedAt','expires','instructions','item','level','milestone','model','models','revision','role','step'].filter(k=>k in original))
 }
 const all=JSON.stringify(page)
 for(const secret of ['secret-worker','secret-machine','private-key','token'])assert.ok(!all.includes(secret),secret)
 for(const id of ['missing','__proto__','constructor'])assert.equal((await get('/task/'+id+'.json')).status,404)
 assert.equal((await open('/v1/list')).status,404)
 assert.equal((await open('/page.json',{method:'POST'})).status,405)
})

test('a tag survives a restart and the changes an edge makes to it',async()=>{
 const {get,send,restart}=await worker()
 await send('add',{tasks:[task('one')]})
 const tag=(await get('/page.json')).headers.get('etag')
 restart()
 for(const seen of [tag,'W/'+tag,'"other", W/'+tag])assert.equal((await get('/page.json',seen)).status,304,seen)
 // Without a usable tag the whole list is sent again.
 for(const seen of [undefined,'"other"',tag.slice(1,-1)])assert.equal((await get('/page.json',seen)).status,200,String(seen))
})

test('the remembered list always equals a fresh one',async t=>{
 const {signer,key}=member(t),shots=['before/approach','before/bench','candidate/wide'].map(picture)
 let clock=Date.now(),seed=7
 t.mock.method(Date,'now',()=>clock)
 const random=n=>(seed=seed*16807%2147483647)%n,any=rows=>rows[random(rows.length)]
 const {get,send,state,restart,reads}=await worker()
 const jobs=[],done={},proof='Compared with https://example.org/photo and it matches in both of the views that were checked.'
 const note=()=>proof+' '+random(1e9)+'\nTrigger: pressed the key\nAlternative: walked away\nAftermath: still waiting'
 const roster=()=>send('roster',{keys:[{id:11,key}]})
 const tasks=()=>state().tasks
 // Usually work on a live claim, sometimes on one that has run out.
 const recent=()=>{const live=new Set(tasks().map(t=>t.lease?.token));return any(random(5)?jobs.filter(j=>live.has(j.token)):jobs)??jobs.at(-1)}
 await roster();await send('bootstrap',{head:'a'.repeat(40)})
 await send('add',{tasks:Array.from({length:24},(_,i)=>task('t'+i,{role:any(['test','build','review','research']),deps:i>12?['t'+(i-12)]:[],refs:['https://example.org/'+i],
  ...(i%4?{place:{name:'P'+i,x:i,z:-i}}:{item:'item'+i,step:'build',models:['astra','opus']})}))})
 const actions={
  add:i=>send('add',{tasks:[task('n'+i,{role:any(['test','build']),place:{name:'N',x:i,z:1}})]}),
  record:i=>send('record',{task:task('r'+i,{place:{name:'R',x:i,z:2}})}),
  async claim(){
   // Signing starts a process, so only some of the work is a contributor's.
   const member=random(4)?undefined:signer,got=await send('claim',{worker:'w',machine:'m',protocol:1,count:1},member)
   if(got[0])jobs.push({member,...got[0]})
   return got
  },
  heartbeat:()=>{const {member,...job}=recent();return send('heartbeat',job,member)},
  release:()=>{const {member,...job}=recent();return send('release',job,member)},
  async demo(){
   const {member,...job}=recent()
   await send('demo',{...job,image:any(shots)},member)
   return send('demo',{...job,image:any(shots),view:'context'},member)
  },
  async submit(){
   const {member,...job}=recent(),world=state().world,head=random(1e9).toString(16).padStart(40,'0')
   const stage=any(['Done','Done','In review','Blocked']),visual=['build','place'].includes(job.role)
   if(visual)await send('upload',{id:job.id,token:job.token,base:world.head,head,part:0,count:1,data:'UEFDSwAA'},member)
   return send('submit',{id:job.id,token:job.token,base:world.head,...(visual&&stage!=='Blocked'?{head}:{}),stage,summary:note()},member)
  },
  async checkpoint(){const {head,mirror}=state().world;return send('checkpoint',{base:mirror,head})},
  review:()=>send('review',{id:any(tasks().filter(t=>['In review','Blocked'].includes(t.stage)))?.id,stage:any(['Done','Blocked','Pending']),summary:note(),comparison:proof},random(8)?undefined:signer),
  async audit(){
   const id=any(tasks().filter(t=>t.id[0]==='r'&&t.stage==='In review'&&!t.audit))?.id
   await send('demo',{id,image:shots[0]})
   await send('demo',{id,image:shots[1],view:'context'})
   return send('audit',{id})
  },
  recover:()=>send('recover',{}),
  retire:()=>send('retire',{ids:[any(tasks()).id],summary:'Retired '+random(99)}),
  models:()=>send('models',{ids:[any(tasks().filter(t=>t.item)).id],models:any([['opus','astra'],['astra','opus']])}),
  depends:()=>{const rows=tasks();return send('depends',{id:any(rows.filter(t=>t.stage==='Pending'))?.id,deps:random(3)?[any(rows).id]:[]})},
  grant:()=>send('grant',{id:11}),revoke:()=>send('revoke',{id:11}),
  board:()=>get('/board.json'),
  restart:async()=>restart()
 }
 const often=[...Object.keys(actions),'claim','claim','claim','demo','demo','submit','submit','submit','heartbeat']
 const steps=250
 let tag,text,reports,turn=0,unchanged=0,remembered=0
 for(let i=0;i<steps;i++){
  // Mostly short waits, with some that cross a claim's expiry or the last hour.
  clock+=random(12)?random(15000):random(40*60000)
  await roster()
  if(random(3)){
   const name=often[turn++*11%often.length]
   if(!['heartbeat','release','demo','submit'].includes(name)||jobs.length){
    const reply=await actions[name](i)
    if(!(reply?.status>=400))done[name]=(done[name]??0)+1
   }
  }
  await get('/page.json')
  clock+=random(15)?random(9000):random(3600000)
  const before=reads(),page=await get('/page.json',tag)
  if(reads()===before)remembered++
  const id=any(tasks()).id,report=await (await get('/task/'+id+'.json')).text()
  if(page.status===304)unchanged++
  else{tag=page.headers.get('etag');text=await page.text()}
  const copy=state(),fresh=listing(),read=path=>new TextDecoder().decode(fresh.read(path,change=>change(copy),clock).body)
  assert.equal(text,read('/page.json'),'list at step '+i)
  assert.equal(report,read('/task/'+id+'.json'),'report at step '+i)
  // The page checks an open report again only when the list changes.
  const now=JSON.stringify(apply(copy,'board',{},false,clock).tasks.map(t=>[t.id,t.notes,t.comparison,t.refs]))
  assert.ok(page.status!==304||now===reports,'a report changed without the list at step '+i)
  reports=now
 }
 assert.deepEqual(Object.keys(actions).filter(name=>!done[name]),[],'every action succeeded at least once')
 assert.ok(unchanged>steps/10&&remembered>steps/2&&remembered<steps,unchanged+' unchanged, '+remembered+' remembered')
})

test('a browser can keep a published photo but not one awaiting review',async t=>{
 const {get,send,open}=await worker(),{signer,key}=member(t)
 await send('roster',{keys:[{id:11,key}]})
 await send('add',{tasks:[task('one',{role:'build',place:{name:'Hall',x:1,z:2}})]})
 const {id,token}=(await send('claim',{worker:'w'},signer))[0]
 const {demo}=await send('demo',{id,token,image:picture('before/approach')},signer)
 const {context}=await send('demo',{id,token,image:picture('before/bench'),view:'context'},signer)
 const comparison='The hall matches https://example.org/photo from both of the views.'
 await send('submit',{id,token,stage:'In review',summary:comparison},signer)
 for(const path of [demo,context]){
  assert.equal((await get(path)).status,403)
  const hidden=await open(path,{headers:{authorization:'Bearer '+secret}})
  assert.equal(hidden.status,200)
  assert.equal(hidden.headers.get('cache-control'),'no-store')
 }
 assert.equal((await send('review',{id,stage:'Done',summary:'Accepted',comparison})).stage,'Done')
 for(const path of [demo,context]){
  const shown=await get(path)
  assert.equal(shown.status,200)
  assert.equal(shown.headers.get('cache-control'),'private,max-age=31536000,immutable')
 }
})

async function local(t,env){
 const probe=createServer().listen(0,'127.0.0.1');await once(probe,'listening')
 const {port}=probe.address();probe.close()
 const child=spawn(process.execPath,[file('tools/world/local.mjs')],{stdio:['ignore','ignore','inherit'],env:{PATH:process.env.PATH,PORT:String(port),...env}})
 t.after(async()=>{child.kill();if(child.exitCode===null&&child.signalCode===null)await once(child,'exit')})
 const url='http://127.0.0.1:'+port
 for(let i=0;;i++)try{await fetch(url+'/style.css');return url}catch(e){if(i>200)throw e;await sleep(50)}
}
test('the local board forgets its list when a task is added',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'world-listing-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 writeFileSync(join(dir,'key'),secret)
 const url=await local(t,{WORLD_KEY_FILE:join(dir,'key')})
 const page=tag=>fetch(url+'/page.json',{headers:tag?{'if-none-match':tag}:{}})
 const tag=(await page()).headers.get('etag')
 assert.equal((await page(tag)).status,304)
 await fetch(url+'/v1/add',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+secret},body:JSON.stringify({tasks:[task('added')]})})
 const next=await page(tag)
 assert.equal(next.status,200)
 assert.ok((await next.json()).tasks.some(t=>t.id==='added'))
})
test('a mirror passes tags, empty replies and reports through, and an older board says so',async t=>{
 const seen=[]
 let old=false
 const upstream=createServer((req,res)=>{
  seen.push([req.url,req.headers['if-none-match']])
  if(old&&req.url!=='/board.json')return res.writeHead(404).end()
  if(req.headers['if-none-match']==='W/"a"')return res.writeHead(304,{etag:'W/"a"'}).end()
  res.writeHead(200,{'content-type':'application/json',etag:'W/"a"','cache-control':'no-store'}).end('{"path":"'+req.url+'"}')
 }).listen(0,'127.0.0.1')
 await once(upstream,'listening')
 t.after(()=>{upstream.close();upstream.closeAllConnections()})
 const url=await local(t,{WORLD_UPSTREAM:'http://127.0.0.1:'+upstream.address().port})
 for(const path of ['/page.json','/task/one.json']){
  const first=await fetch(url+path)
  assert.equal(first.headers.get('etag'),'W/"a"')
  assert.deepEqual(await first.json(),{path})
  const again=await fetch(url+path,{headers:{'if-none-match':'W/"a"'}})
  assert.equal(again.status,304)
  assert.equal(await again.text(),'')
 }
 assert.deepEqual(seen,['/page.json','/task/one.json'].flatMap(path=>[[path,undefined],[path,'W/"a"']]))
 old=true
 assert.equal((await fetch(url+'/page.json')).status,404)
 assert.equal((await fetch(url+'/board.json')).status,200)
})
test('the DNS fallback accepts a reply without a body',async t=>{
 const {EventEmitter}=await import('node:events'),https=await import('node:https'),{syncBuiltinESMExports}=await import('node:module')
 t.mock.method(https.default,'request',(url,options,reply)=>{
  const request=new EventEmitter(),response=Object.assign(new EventEmitter(),{statusCode:304,headers:{etag:'"a"'}})
  request.end=()=>{reply(response);response.emit('end')}
  return request
 })
 syncBuiltinESMExports()
 const missing=async()=>{throw Object.assign(Error(),{cause:{code:'ENOTFOUND'}})}
 const response=await fetchBoard('https://board.test/page.json',{},missing,async()=>['192.0.2.1'])
 t.mock.restoreAll();syncBuiltinESMExports()
 assert.equal(response.status,304)
 assert.equal(response.headers.get('etag'),'"a"')
})
