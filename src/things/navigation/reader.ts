import type {AreaKey,WorldStreaming,Ticket} from '../world-streaming/index.ts'
import type {Slice} from './paged.ts'

type Job={promise:Promise<Slice>,abort:AbortController,users:number}
export class Reader {
 private pending=new Map<AreaKey,Job>()
 private tail=Promise.resolve()
 private world:WorldStreaming
 constructor(world:WorldStreaming){this.world=world}
 get count(){return this.pending.size}
 private async preview(k:AreaKey,signal:AbortSignal){
  const version=this.world.current()?.version
  for(;;){
   signal.throwIfAborted()
   let ticket:Ticket
   try{ticket=this.world.previewPage(k)}
   catch(e){
    if(!(e instanceof Error)||e.message!=='Busy')throw e
    await new Promise(resolve=>setTimeout(resolve,20));continue
   }
   let reject!:(e:unknown)=>void
   const interrupted=new Promise<never>((_,fail)=>{reject=fail})
   const timer=setTimeout(()=>reject(Error('Timeout '+k)),45000)
   const cancel=()=>{reject(signal.reason);ticket.cancel()}
   signal.addEventListener('abort',cancel,{once:true})
   try{
    await Promise.race([ticket.staged,interrupted])
    signal.throwIfAborted()
    const page=ticket.sample(k,'navigation') as Slice
    if(!page||version!==this.world.current()?.version)throw Error('Invalid navigation preview '+k)
    return structuredClone(page)
   }catch(e){
    if(!signal.aborted&&e instanceof Error&&e.name==='AbortError')continue
    throw Error('Preview '+k+' '+e)
   }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel);if(!signal.aborted)ticket.cancel()}
  }
 }
 read(k:AreaKey,signal:AbortSignal){
  signal.throwIfAborted()
  let job=this.pending.get(k)
  if(!job){
   const abort=new AbortController()
   const promise=this.tail.then(()=>this.preview(k,abort.signal))
   this.tail=promise.then(()=>{},()=>{})
   job={promise,abort,users:0};this.pending.set(k,job)
  }
  const j=job;j.users++
  return new Promise<Slice>((resolve,reject)=>{
   let active=true
   const done=()=>{
    if(!active)return
    active=false;signal.removeEventListener('abort',cancel)
    if(!--j.users){j.abort.abort();if(this.pending.get(k)===j)this.pending.delete(k)}
   }
   const cancel=()=>{done();reject(signal.reason)}
   signal.addEventListener('abort',cancel,{once:true})
   j.promise.then(v=>{done();resolve(v)},e=>{done();reject(e)})
  })
 }
 stop(){for(const j of this.pending.values())j.abort.abort();this.pending.clear()}
}
