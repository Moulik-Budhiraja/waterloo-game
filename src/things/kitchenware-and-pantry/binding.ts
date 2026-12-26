// Loading a replacement never takes the current display out of service.
export function binding<T extends {release():void}>(){
 let sequence=0,current:T|undefined,pending:AbortController|undefined
 function cancel(){pending?.abort();pending=undefined}
 async function load(acquire:(signal:AbortSignal)=>Promise<T>){
  cancel()
  const token=pending=new AbortController()
  try{
   const next=await acquire(token.signal)
   if(token.signal.aborted){next.release();return}
   const old=current
   current=next;pending=undefined;old?.release()
   return ++sequence
  }catch(e){
   if(token.signal.aborted)return
   pending=undefined
   throw e
  }
 }
 function release(){cancel();current?.release();current=undefined}
 return {load,release,cancel,get current(){return current}}
}
export async function recovery(reject:boolean,advance=(ms:number)=>{void ms}){
 let leases=0
 const events:number[]=[]
 const acquire=()=>{
  leases++
  return {release(){leases--}}
 }
 const slot=binding<ReturnType<typeof acquire>>()
 let resolve!:(v:ReturnType<typeof acquire>)=>void,fail!:(e:Error)=>void
 const old=slot.load(()=>new Promise((yes,no)=>{resolve=yes;fail=no}))
 advance(300)
 slot.cancel()
 advance(400)
 const next=await slot.load(async()=>acquire())
 if(next)events.push(next)
 advance(500)
 if(reject)fail(Error('Late rejection'))
 else resolve(acquire())
 const stale=await old
 if(stale)events.push(stale)
 const live=leases
 slot.release()
 return {events,live,leases}
}
