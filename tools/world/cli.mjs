import {linkSync,renameSync,mkdirSync,readFileSync,writeFileSync,unlinkSync,existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {repository} from './repository.mjs'
import {connect} from './client.mjs'
import {machine} from './machine.mjs'
import {digest} from './api.mjs'

const [op,...args]=process.argv.slice(2)
const url=process.env.WORLD_URL||'https://world.moulik.dev'
const key=process.env.WORLD_KEY_FILE
const call=connect(url,key)
const dir=join(process.env.WORLD_HOME||join(homedir(),'.waterloo-walk'),(await digest(new URL(url).origin)).slice(0,16))
const file=join(dir,'claim.json')
const read=()=>JSON.parse(readFileSync(file,'utf8'))
const expired=e=>e.status===409&&e.message==='Invalid or expired claim'

// All writers share one OS-backed lock per slot. Keep the empty database
// in place so waiters always lock the same inode, even after a process dies.
function acquire(timeout){
 const {DatabaseSync}=process.getBuiltinModule('node:sqlite')
 const lock=new DatabaseSync(dir+'.sqlite',{timeout})
 try{
  lock.exec('BEGIN IMMEDIATE')
  return lock
 }catch(e){lock.close();throw e}
}
// A resumed setup holds this same slot through its first heartbeat and
// publication. Its own save or expiry cleanup already owns the transaction.
let setupLock
function mutate(change){
 if(setupLock)return change()
 const lock=acquire(5000)
 try{return change()}finally{lock.close()}
}
const owns=(owner,job)=>owner.id===job.id&&owner.token===job.token
function remove(job){
 mutate(()=>{
  if(existsSync(file)&&owns(read(),job))unlinkSync(file)
 })
}
function save(job,initial=false){
 const tmp=file+'.'+worker
 try{
  writeFileSync(tmp,JSON.stringify(job),{flag:'wx',mode:0o600})
  mutate(()=>{
   if(initial)return linkSync(tmp,file)
   const owner=read()
   if(!owns(owner,job)||(owner.source&&owner.source!==job.source))
    throw Error('Claim changed during setup. Retry claim.')
   renameSync(tmp,file)
  })
 }finally{
  if(existsSync(tmp))unlinkSync(tmp)
 }
}
const update=job=>save(job)
function current(){
 const job=read()
 if(job.setupPid){
  try{
   process.kill(job.setupPid,0)
   throw Error('Claim setup is still running')
  }catch(e){if(e.code!=='ESRCH')throw e}
 }
 if(job.base&&!job.source){
  // The saved PID may have exited, or be absent from a legacy record.
  // Contend before any board request, including an explicit release.
  try{setupLock=acquire(0)}
  catch(e){
   if(e.errcode===5)throw Error('Claim setup is still running') // SQLITE_BUSY
   throw e
  }
  const owner=read()
  if(!owns(owner,job)||owner.source)throw Error('Claim changed during setup. Retry claim.')
 }
 return job
}
async function leased(op,payload){
 try{return await call(op,payload)}
 catch(e){if(payload?.token&&expired(e))remove(payload);throw e}
}
async function rollback(job,saved){
 const {id,token}=job
 for(let attempt=0;attempt<2;attempt++){
  try{await call('release',{id,token})}
  catch(e){
   if(!expired(e)){
    if(!attempt)continue
    console.error('Release unconfirmed. '+(saved?'Retry claim or release.':'Wait for lease expiry.'))
    return
   }
  }
  if(saved)remove(job)
  return
 }
}
const print=data=>console.log(JSON.stringify(data,null,2))
const models=(process.env.WORLD_MODELS||'astra').split(',')
const worker=crypto.randomUUID()
const device=async()=>({worker,machine:await machine(url),slots:process.env.WORLD_SLOTS?Number(process.env.WORLD_SLOTS):undefined})
async function main(){
 switch(op){
 case 'sync':return print({revision:(await repository().pull(call)).head,ref:'refs/world/shared'})
 case 'list':{
  const state=await call('board')
  return print(state.tasks.map(({id,title,stage,waiting,ready,model,pool})=>({id,title,stage,waiting,ready,model,pool})))
 }
 case 'claim':{
  const fresh=!existsSync(file)
  const claim=fresh?(await call('claim',{protocol:1,id:args[0],...await device(),models:process.env.WORLD_MODELS?models:undefined}))[0]:current()
  if(!claim)return print({available:false})
  if(!fresh&&args[0]&&claim.id!==args[0])throw Error('Another task already owns this claim directory')
  let saved=false,expires
  try{
   if(claim.base)claim.output??=process.env.WORLD_OUTPUT||join(dir,'runs',claim.id)
   if(fresh){
    mkdirSync(dir,{recursive:true,mode:0o700})
    if(claim.base)claim.setupPid=process.pid
    save(claim,true)
    saved=true
   }
   expires=(await leased('heartbeat',{id:claim.id,token:claim.token})).expires
   if(process.env.WORLD_OUTPUT)mkdirSync(process.env.WORLD_OUTPUT,{recursive:true})
   delete claim.setupPid
   if(claim.base)await repository().refresh(call,claim,update)
  }catch(e){
   if(fresh)await rollback(claim,saved)
   throw e
  }
  const {token:secret,...job}=claim
  if(process.env.WORLD_OUTPUT){
   console.log('Output directory:',process.env.WORLD_OUTPUT,'\nPrevious runs:',join(process.env.WORLD_OUTPUT,'../..'))
  }
  if(job.source&&process.env.WORLD_TEST_PREFIX){
   job.tests=`From source, run ${process.env.WORLD_TEST_PREFIX} test tests/NAME.test.mjs. To cancel, use the exact stop-test command printed at startup in that same source folder.`
  }
  if(job.source&&['build','place','review'].includes(job.role)&&existsSync(join(job.source,'tools/world/views.mjs'))){
   job.capture='From source, node tools/world/views.mjs ../views [--phone] X Z YAW PITCH [X Z YAW PITCH ...] builds and captures multiple player views, angles in radians. Inspect numbered JPEGs. Replay with node tools/world/views.mjs ../replay ../views/views.json. For gameplay also test the actions.'
  }
  return print({...job,expires})
 }
 case 'context':case 'demo':{
  const {demo}=await import('./demo.mjs')
  const claim=args[1]?{id:args[1]}:current()
  return print(await leased('demo',{id:claim.id,token:claim.token,view:op,image:await demo(args[0])}))
 }
 case 'submit':case 'heartbeat':case 'resolve':case 'release':{
  const job=current(),{id,token}=job
  if(job.base&&!job.source&&op!=='release'&&!(op==='submit'&&args[0]==='Blocked'))
   throw Error('Source setup incomplete. Retry claim or release.')
  if(op==='heartbeat'||op==='resolve'){
   const result=await leased('heartbeat',{id,token})
   if(job.base)await repository().refresh(call,job,update,op==='resolve')
   return print({...result,base:job.base,source:job.source})
  }
  const report={stage:args[0]||'Done',summary:op==='submit'?readFileSync(0,'utf8').trim():undefined}
  if(op==='submit'&&job.step==='spec'&&report.stage==='Done'&&job.source){
   const {lint}=await import('./spec.mjs')
   const path=join(job.source,'design/specs',job.item+'.md')
   if(!existsSync(path))throw Error('Write design/specs/'+job.item+'.md in the source folder first')
   const kind=job.instructions?.match(/"kind":"(\w+)"/)?.[1]
   const errors=lint(readFileSync(path,'utf8'),{visible:!['system','tech'].includes(kind)})
   if(errors.length)throw Error('Fix the spec before submitting:\n'+errors.map(e=>'- '+e).join('\n'))
  }
  const result=job.base&&op==='submit'&&report.stage!=='Blocked'
   ?await repository().submit(leased,job,update,report):await leased(op,{id,token,...report})
  remove(job)
  return print(result)
 }
 case 'work':{
  const astraProvider=process.env.WORLD_ASTRA_PROVIDER
  if(astraProvider!==undefined&&!['codex','pi'].includes(astraProvider))throw Error('WORLD_ASTRA_PROVIDER must be codex or pi')
  const jobs=await call('offers',{...await device(),models:process.env.WORLD_MODELS?models:undefined,astraProvider})
  // Older boards ignore the preference. Never silently launch the other provider.
  if(astraProvider==='pi'&&jobs.some(job=>job.target.providerInstanceId==='codex'))throw Error('Board returned Codex instead of the requested Pi Astra target. Update the board before dispatching.')
  return print(jobs)
 }
 case 'access':case 'grant':case 'revoke':
  return print(await call(op,{id:args[0]?Number(args[0]):undefined}))
 case 'evidence':{
  if(!args[1])throw Error('Expected a board demo path and an output filename')
  const bytes=await call(op,{path:args[0]})
  writeFileSync(args[1],bytes,{flag:'wx',mode:0o600})
  return print({file:args[1]})
 }
 case 'add':return print(await call(op,{tasks:JSON.parse(readFileSync(0,'utf8'))}))
 case 'depends':return print(await call(op,{id:args[0],deps:args.slice(1)}))
 case 'audit':case 'inspect':return print(await call(op,{id:args[0]}))
 case 'review':return print(await call(op,{id:args[0],stage:args[1],comparison:args[2],summary:readFileSync(0,'utf8').trim()}))
 default:throw Error('Use sync, resolve, list, claim [id], demo file [id], context file [id], heartbeat, submit [stage], release, work, access, grant, revoke, evidence, add, depends, inspect, audit or review')
 }
}
main().finally(()=>{setupLock?.close()}).catch(e=>{
 console.error(e.message);process.exitCode=1
})
