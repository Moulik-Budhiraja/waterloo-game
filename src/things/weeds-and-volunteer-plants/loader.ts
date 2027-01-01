// Abort a whole generation before dropping its resources. Some decoders
// ignore AbortSignal, so a late result must still release its own geometry.
type Timing={limits:readonly number[],gap:number,after(ms:number,fn:()=>void):()=>void}
const timing:Timing={limits:[8000,8000],gap:2000,after(ms,fn){const t=setTimeout(fn,ms);return ()=>clearTimeout(t)}}
export function generations<T extends {release():void}>(resource:string,swap:(value:T|null)=>void,{limits,gap,after}=timing){
 let active:AbortController|undefined,live:T|undefined,ready=0,error=''
 let settled=Promise.resolve()
 function cancel(){active?.abort();active=undefined}
 function restart(read:(signal:AbortSignal)=>Promise<T>){
  cancel()
  const controller=active=new AbortController(),{signal}=controller
  error=''
  return settled=(async()=>{
   for(let attempt=0;attempt<limits.length;attempt++){
    const part=new AbortController()
    const abort=()=>part.abort()
    signal.addEventListener('abort',abort)
    const cancelTimer=after(limits[attempt],abort)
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
     if(attempt===limits.length-1){error=resource+' '+String(e);return}
    }finally{
     cancelTimer();signal.removeEventListener('abort',abort)
    }
    await new Promise<void>(done=>{
     const finish=()=>{cancelGap();signal.removeEventListener('abort',finish);done()}
     const cancelGap=after(gap,finish)
     signal.addEventListener('abort',finish)
    })
    if(signal.aborted)return
   }
  })().finally(()=>{if(active===controller)active=undefined})
 }
 return {restart,cancel,get settled(){return settled},stats:()=>({ready,error,live:!!live,pending:Number(!!active)}),
  stop(){cancel();if(live){swap(null);live.release();live=undefined}}}
}
