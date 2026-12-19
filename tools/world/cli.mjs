import {renameSync,mkdirSync,readFileSync,writeFileSync,unlinkSync,existsSync} from 'node:fs'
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
const save=job=>writeFileSync(file,JSON.stringify(job),{flag:'wx',mode:0o600})
const update=job=>{
 const tmp=file+'.'+worker
 writeFileSync(tmp,JSON.stringify(job),{mode:0o600})
 renameSync(tmp,file)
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
  if(!existsSync(file)){
   const [job]=await call('claim',{protocol:1,id:args[0],...await device(),models:process.env.WORLD_MODELS?models:undefined})
   if(!job)return print({available:false})
   try{mkdirSync(dir,{recursive:true,mode:0o700});save(job)}catch(e){await call('release',{id:job.id,token:job.token});throw e}
  }
  const claim=read(),{token,id}=claim
  const {expires}=await call('heartbeat',{id,token})
  if(claim.base){
   claim.output??=process.env.WORLD_OUTPUT||join(dir,'runs',id)
   await repository().refresh(call,claim,update)
  }
  const {token:secret,...job}=claim
  if(process.env.WORLD_OUTPUT){
   mkdirSync(process.env.WORLD_OUTPUT,{recursive:true})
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
  const claim=args[1]?{id:args[1]}:read()
  return print(await call('demo',{id:claim.id,token:claim.token,view:op,image:await demo(args[0])}))
 }
 case 'submit':case 'heartbeat':case 'resolve':case 'release':{
  const job=read(),{id,token}=job
  if(op==='heartbeat'||op==='resolve'){
   const result=await call('heartbeat',{id,token})
   if(job.base)await repository().refresh(call,job,update,op==='resolve')
   return print({...result,base:job.base,source:job.source})
  }
  const report={stage:args[0]||'Done',summary:op==='submit'?readFileSync(0,'utf8').trim():undefined}
  const result=job.base&&op==='submit'&&report.stage!=='Blocked'
   ?await repository().submit(call,job,update,report):await call(op,{id,token,...report})
  unlinkSync(file)
  return print(result)
 }
 case 'work':return print(await call('offers',await device()))
 case 'add':return print(await call(op,{tasks:JSON.parse(readFileSync(0,'utf8'))}))
 case 'depends':return print(await call(op,{id:args[0],deps:args.slice(1)}))
 case 'audit':case 'inspect':return print(await call(op,{id:args[0]}))
 case 'review':return print(await call(op,{id:args[0],stage:args[1],comparison:args[2],summary:readFileSync(0,'utf8').trim()}))
 default:throw Error('Use sync, resolve, list, claim [id], demo file [id], context file [id], heartbeat, submit [stage], release, work, add, depends, inspect, audit or review')
 }
}
main().catch(e=>{
 if(e.status===409&&/expired claim/.test(e.message)&&existsSync(file))unlinkSync(file)
 console.error(e.message);process.exitCode=1
})
