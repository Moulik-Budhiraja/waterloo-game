import {Worker,isMainThread,workerData} from 'node:worker_threads'
import {repository} from './repository.mjs'

if(!isMainThread){
 const {cwd,head,source}=workerData
 repository(cwd).materialize(head,source)
}

// A renewal belongs only to the live extraction. Wait for the writer to exit
// before allowing rollback to delete the unpublished directory, even on error.
export async function extractWithLease(data,renew,interval=4*60_000){
 const worker=new Worker(new URL(import.meta.url),{workerData:data})
 let error
 worker.on('error',e=>{error=e})
 const done=new Promise(resolve=>worker.once('exit',code=>{
  if(code)error??=Error('Source extraction exited with code '+code)
  resolve(true)
 }))
 try{
  for(;;){
   let timer
   const tick=new Promise(resolve=>{timer=setTimeout(()=>resolve(false),interval)})
   const finished=await Promise.race([done,tick])
   clearTimeout(timer)
   if(finished)break
   await renew()
  }
 }finally{await done}
 if(error)throw error
}
