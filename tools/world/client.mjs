import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import {limit} from './policy.mjs'
export function connect(url='https://world.moulik.dev',keyFile){
 const {origin,hostname,protocol}=new URL(url)
 const tailnet=/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+$/.test(hostname)
 if(protocol!=='https:'&&!(protocol==='http:'&&(['localhost','127.0.0.1'].includes(hostname)||(!keyFile&&tailnet))))throw Error('Use HTTPS, localhost or a Tailscale worker address')
 const headers={'content-type':'application/json'}
 if(keyFile)headers.authorization='Bearer '+readFileSync(keyFile,'utf8').trim()
 return async (op,payload={})=>{
  const read=op==='board'
  const response=await fetch(origin+(read?'/board.json':'/v1/'+op),{
   method:read?'GET':'POST',headers,redirect:'error',signal:AbortSignal.timeout(12000),
   body:read?undefined:JSON.stringify(payload)
  })
  if(!response.ok){
   const message=(await response.json().catch(()=>({}))).error
   throw Object.assign(Error(message||'Board returned HTTP '+response.status),{status:response.status})
  }
  return response.json()
 }
}
export async function work({call,run,worker,models,concurrency=1,signal,once=false,idle=20000}){
 if(!Number.isInteger(concurrency)||concurrency<1||concurrency>limit)throw Error('Choose 1 to 8 slots')
 const running=new Set()
 async function execute(job){
  const {id,token}=job
  const claim={id,token}
  const cancel=new AbortController()
  let expires=job.expires,busy=false
  const beat=setInterval(async()=>{
   if(Date.now()>expires-30000)return cancel.abort()
   if(busy||Date.now()<expires-600000)return
   busy=true
   try{expires=(await call('heartbeat',claim)).expires}
   catch(e){if(e.status===409)cancel.abort()}
   finally{busy=false}
  },15000)
  try{
   console.log('Started',id,job.model,job.effort)
   let result
   try{result=await run(job,AbortSignal.any([signal,cancel.signal]))}
   catch(e){console.error(id,e.message);result={stage:'Blocked',summary:'Worker could not complete this task. Check the local run.'}}
   if(signal.aborted){await call('release',claim);return}
   if(cancel.signal.aborted)return
   const payload={...claim,stage:result.stage,summary:result.summary.slice(0,4000)}
   for(let attempt=0;attempt<4;attempt++){
    try{
     const {stage}=await call('submit',payload)
     console.log(stage,id);return
    }catch(e){
     if(e.status<500||attempt===3)throw e
     await delay(1000*2**attempt)
    }
   }
  }finally{clearInterval(beat)}
 }
 while(!signal.aborted){
  if(running.size<concurrency){
   try{
    const jobs=await call('claim',{worker,models,count:concurrency-running.size})
    for(const job of jobs){
     const p=execute(job).catch(e=>console.error(job.id,e.message)).finally(()=>running.delete(p))
     running.add(p)
    }
    if(!jobs.length&&!running.size&&once)return
    if(jobs.length)continue
   }catch(e){if(once||e.status===403||e.status===400){await Promise.allSettled(running);throw e}console.error(e.message)}
  }
  const wake=new AbortController()
  await Promise.race([...running,delay(idle,null,{signal:AbortSignal.any([wake.signal,signal])}).catch(()=>{})])
  wake.abort()
 }
 await Promise.allSettled(running)
}
