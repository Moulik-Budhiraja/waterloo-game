import {mkdirSync,readFileSync,writeFileSync,unlinkSync,existsSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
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
const print=data=>console.log(JSON.stringify(data,null,2))
const models=(process.env.WORLD_MODELS||'astra').split(',')
const worker=crypto.randomUUID()
const device=async()=>({worker,machine:await machine(url),slots:process.env.WORLD_SLOTS?Number(process.env.WORLD_SLOTS):undefined})
async function main(){
 switch(op){
 case 'list':{
  const state=await call('board')
  return print(state.tasks.map(({id,title,stage,waiting,ready,model,pool})=>({id,title,stage,waiting,ready,model,pool})))
 }
 case 'claim':{
  if(!existsSync(file)){
   const [job]=await call('claim',{id:args[0],...await device(),models:process.env.WORLD_MODELS?models:undefined})
   if(!job)return print({available:false})
   try{mkdirSync(dir,{recursive:true,mode:0o700});save(job)}catch(e){await call('release',{id:job.id,token:job.token});throw e}
  }
  const {token,...job}=read()
  const {expires}=await call('heartbeat',{id:job.id,token})
  if(process.env.WORLD_OUTPUT){
   mkdirSync(process.env.WORLD_OUTPUT,{recursive:true})
   console.log('Output directory:',process.env.WORLD_OUTPUT,'\nPrevious runs:',join(process.env.WORLD_OUTPUT,'../..'))
  }
  return print({...job,expires})
 }
 case 'context':case 'demo':{
  const {demo}=await import('./demo.mjs')
  const claim=args[1]?{id:args[1]}:read()
  return print(await call('demo',{id:claim.id,token:claim.token,view:op,image:await demo(args[0])}))
 }
 case 'submit':case 'heartbeat':case 'release':{
  const {id,token}=read()
  const result=await call(op,{id,token,stage:args[0]||'Done',summary:op==='submit'?readFileSync(0,'utf8').trim():undefined})
  if(op!=='heartbeat')unlinkSync(file)
  return print(result)
 }
 case 'work':return print(await call('offers',await device()))
 case 'add':return print(await call(op,{tasks:JSON.parse(readFileSync(0,'utf8'))}))
 case 'depends':return print(await call(op,{id:args[0],deps:args.slice(1)}))
 case 'audit':case 'inspect':return print(await call(op,{id:args[0]}))
 case 'review':return print(await call(op,{id:args[0],stage:args[1],comparison:args[2],summary:readFileSync(0,'utf8').trim()}))
 default:throw Error('Use list, claim [id], demo file [id], context file [id], heartbeat, submit [stage], release, work, add, depends, inspect, audit or review')
 }
}
main().catch(e=>{
 if(e.status===409&&/expired claim/.test(e.message)&&existsSync(file))unlinkSync(file)
 console.error(e.message);process.exitCode=1
})
