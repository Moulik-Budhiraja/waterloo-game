function wait(ms:number,signal:AbortSignal){
 return new Promise<void>((resolve,reject)=>{
  signal.throwIfAborted()
  function stop(){clearTimeout(timer);reject(signal.reason)}
  const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve()},ms)
  signal.addEventListener('abort',stop,{once:true})
 })
}
export async function retry<T>(signal:AbortSignal,load:(s:AbortSignal)=>Promise<T>,timeout=8000,delay=2000,discard?:(t:T)=>void){
 for(let i=0;;i++){
  signal.throwIfAborted()
  const attempt=new AbortController()
  const abort=()=>attempt.abort(signal.reason)
  signal.addEventListener('abort',abort,{once:true})
  const timer=setTimeout(()=>attempt.abort(new Error('Lab load timed out')),timeout)
  let stopped!:()=>void
  const cancelled=new Promise<never>((_,reject)=>{
   stopped=()=>reject(attempt.signal.reason)
   attempt.signal.addEventListener('abort',stopped,{once:true})
  })
  try{
   const work=load(attempt.signal).then(value=>{
    if(attempt.signal.aborted){discard?.(value);throw attempt.signal.reason}
    return value
   })
   return await Promise.race([work,cancelled])
  }catch(e){
   if(i||signal.aborted)throw e
  }finally{
   attempt.signal.removeEventListener('abort',stopped)
   clearTimeout(timer)
   signal.removeEventListener('abort',abort)
  }
  await wait(delay,signal)
 }
}
