import {mkdirSync,readFileSync,writeFileSync,unlinkSync,existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {connect,work} from './client.mjs'
import {run} from './providers.mjs'
import {digest} from './api.mjs'

const [op,...args]=process.argv.slice(2)
const url=process.env.WORLD_URL||'https://world.moulik.dev'
const key=process.env.WORLD_KEY_FILE
const call=connect(url,key)
const dir=join(process.env.WORLD_HOME||join(homedir(),'.waterloo-walk'),(await digest(new URL(url).origin)).slice(0,16))
mkdirSync(dir,{recursive:true,mode:0o700})
const file=join(dir,'claim.json')
const read=()=>JSON.parse(readFileSync(file,'utf8'))
const save=job=>writeFileSync(file,JSON.stringify(job),{flag:'wx',mode:0o600})
const print=data=>console.log(JSON.stringify(data,null,2))
const models=(process.env.WORLD_MODELS||'astra').split(',')
const worker=crypto.randomUUID()
async function main(){
 switch(op){
 case 'list':{
  const state=await call('board')
  return print(state.tasks.map(({id,title,stage,waiting,ready,model,pool})=>({id,title,stage,waiting,ready,model,pool})))
 }
 case 'claim':{
  if(!existsSync(file)){
   const [job]=await call('claim',{id:args[0],worker,models:process.env.WORLD_MODELS?models:undefined})
   if(!job)return print({available:false})
   try{save(job)}catch(e){await call('release',{id:job.id,token:job.token});throw e}
  }
  const {token,...job}=read()
  const {expires}=await call('heartbeat',{id:job.id,token})
  return print({...job,expires})
 }
 case 'submit':case 'heartbeat':case 'release':{
  const {id,token}=read()
  const result=await call(op,{id,token,stage:args[0]||'Done',summary:op==='submit'?readFileSync(0,'utf8').trim():undefined})
  if(op!=='heartbeat')unlinkSync(file)
  return print(result)
 }
 case 'work':{
  if(models.some(m=>!['astra','opus'].includes(m)))throw Error('Automatic workers currently support astra and opus')
  const controller=new AbortController()
  for(const event of ['SIGTERM','SIGINT'])process.once(event,()=>controller.abort())
  return work({call,run,worker,models,concurrency:Number(process.env.WORLD_SLOTS||1),signal:controller.signal,once:args.includes('--once')})
 }
 case 'add':return print(await call(op,{tasks:JSON.parse(readFileSync(0,'utf8'))}))
 case 'depends':return print(await call(op,{id:args[0],deps:args.slice(1)}))
 case 'inspect':return print(await call(op,{id:args[0]}))
 case 'review':return print(await call(op,{id:args[0],stage:args[1],summary:readFileSync(0,'utf8').trim()}))
 default:throw Error('Use list, claim [id], heartbeat, submit [stage], release, work [--once], add, depends, inspect or review')
 }
}
main().catch(e=>{
 if(e.status===409&&['claim','submit','heartbeat','release'].includes(op)&&existsSync(file))unlinkSync(file)
 console.error(e.message);process.exitCode=1
})
