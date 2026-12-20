import type {Group,LiveAdapter,Prepared} from './types.ts'

type Ticket={
 adapter:LiveAdapter,revision:number,controller:AbortController,
 ready?:Prepared,pending?:Promise<void>,published:boolean
}
function clean(f:()=>void){
 try{f()}catch{console.warn('Service vehicle cleanup failed')}
}

// One ticket per stable unit, even if several incoming pages reference its
// reach. Prepared resources have no collision, drawing or sound registration.
export class Handoffs{
 private tickets=new Map<string,Ticket>()
 private failed=new Set<string>()
 readonly active=new Set<string>()
 readonly counts={failed:0,cancelled:0,discarded:0}
 get pending(){return [...this.tickets.values()].filter(t=>t.pending).length}
 get staged(){return this.tickets.size-this.active.size}
 async drain(){
  await Promise.all([...this.tickets.values()].map(t=>t.pending))
 }
 prepare(adapter:LiveAdapter,g:Group){
  const {id,revision}=g.state
  const old=this.tickets.get(id)
  if(old?.published||old?.revision===revision||this.failed.has(id))return
  this.cancel(id)
  const ticket:Ticket={adapter,revision,controller:new AbortController(),published:false}
  this.tickets.set(id,ticket)
  const receive=(body:Prepared)=>{
   if(this.tickets.get(id)!==ticket){
    this.counts.discarded++
    clean(()=>body.dispose())
   }else{
    ticket.ready=body
    ticket.pending=undefined
   }
  }
  const fail=()=>{
   if(this.tickets.get(id)!==ticket)return
   this.counts.failed++;this.failed.add(id)
   this.tickets.delete(id)
   ticket.controller.abort()
  }
  try{
   const body=adapter.stageLive(g,ticket.controller.signal)
   if('then' in body)ticket.pending=Promise.resolve(body).then(receive,fail)
   else receive(body)
  }catch{fail()}
 }
 ready(id:string,revision:number){
  const t=this.tickets.get(id)
  return t?.revision===revision&&!!t.ready
 }
 async stagedFor(ids:string[],signal:AbortSignal){
  let abort!:()=>void
  const aborted=new Promise<never>((_,reject)=>{
   abort=()=>reject(signal.reason)
   signal.addEventListener('abort',abort,{once:true})
  })
  try{
   signal.throwIfAborted()
   await Promise.race([aborted,Promise.all(ids.map(id=>this.tickets.get(id)?.pending))])
   for(const id of ids)if(this.failed.has(id))throw Error('Live preparation failed: '+id)
  }finally{signal.removeEventListener('abort',abort)}
 }
 retry(id:string){this.failed.delete(id)}
 cancel(id:string){
  const t=this.tickets.get(id)
  this.failed.delete(id)
  if(!t||t.published)return
  this.tickets.delete(id);this.counts.cancelled++
  t.controller.abort()
  if(t.ready)clean(()=>t.ready!.dispose())
 }
 enter(g:Group){
  const {id,revision}=g.state,t=this.tickets.get(id)
  if(!t?.ready||t.published||t.revision!==revision||t.adapter.clear?.(g)===false)return false
  try{t.ready.publish(g)}
  catch{
   this.counts.failed++
   this.cancel(id);this.failed.add(id)
   return false
  }
  t.published=true;this.active.add(id)
  return true
 }
 refresh(g:Group){
  const t=this.tickets.get(g.state.id)
  if(t?.published)t.ready!.refresh(g)
 }
 leave(g:Group){
  const id=g.state.id,t=this.tickets.get(id)
  if(!t?.published){this.cancel(id);return}
  this.tickets.delete(id);this.active.delete(id)
  clean(()=>t.adapter.releaseLive(g))
  t.controller.abort()
  clean(()=>t.ready!.dispose())
 }
 stop(){
  for(const id of this.tickets.keys())this.cancel(id)
  this.failed.clear()
 }
}
