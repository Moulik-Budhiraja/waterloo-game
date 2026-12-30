// Abort a whole generation before dropping its resources. Some decoders
// ignore AbortSignal, so a late result must still release its own geometry.
export function generations<T extends {release():void}>(resource:string,swap:(value:T|null)=>void){
 let active:AbortController|undefined,live:T|undefined,ready=0,error=''
 let settled=Promise.resolve()
 function cancel(){active?.abort();active=undefined}
 function restart(read:(signal:AbortSignal)=>Promise<T>){
  cancel()
  const controller=active=new AbortController(),{signal}=controller
  error=''
  return settled=(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    const part=new AbortController()
    const abort=()=>part.abort()
    signal.addEventListener('abort',abort)
    const timer=setTimeout(abort,8000)
    try{
     const value=await new Promise<T>((resolve,reject)=>{
      part.signal.addEventListener('abort',()=>reject(Error(resource+' timeout')),{once:true})
      read(part.signal).then(v=>part.signal.aborted?v.release():resolve(v),reject)
     })
     if(signal.aborted){value.release();return}
     const old=live
     swap(value);live=value;old?.release();ready++
     return
    }catch(e){
     if(signal.aborted)return
     if(attempt){error=resource+' '+String(e);return}
    }finally{
     clearTimeout(timer);signal.removeEventListener('abort',abort)
    }
    await new Promise<void>(done=>{
     const finish=()=>{clearTimeout(delay);signal.removeEventListener('abort',finish);done()}
     const delay=setTimeout(finish,2000)
     signal.addEventListener('abort',finish)
    })
    if(signal.aborted)return
   }
  })()
 }
 return {restart,cancel,get settled(){return settled},stats:()=>({ready,error,live:!!live}),
  stop(){cancel();if(live){swap(null);live.release();live=undefined}}}
}
