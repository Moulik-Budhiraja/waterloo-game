import type {Plan} from './plan.ts'

// A single authority per signed page batch. Pages are immutable validation
// witnesses. The old plan continues to run while neighbours are outstanding.
export type Page={key:string,revision:number,dispose:()=>void}
export type Batch={
 revision:number,plan:Plan,keys:string[],load:(key:string,signal:AbortSignal)=>Promise<Page>
}
export class Staging{
 private generation=0
 private pending?:{cancel:(why?:string)=>void,elapsed:number}
 get active(){return !!this.pending}
 step(ms:number){
  if(!Number.isFinite(ms)||ms<0)throw RangeError('Invalid active time')
  if(this.pending&&(this.pending.elapsed+=ms)>=45000)this.pending.cancel('timeout')
 }
 cancel(){this.pending?.cancel()}
 stage(batch:Batch,publish:(plan:Plan)=>void,signal?:AbortSignal){
  if(!batch.keys.length||batch.keys.some(k=>!/^-?\d+_-?\d+$/.test(k))||new Set(batch.keys).size!==batch.keys.length)
   throw Error('Invalid page set')
  this.cancel()
  const generation=++this.generation,abort=new AbortController(),pages:Page[]=[]
  return new Promise<string>(resolve=>{
   let done=false
   const stop=()=>finish('cancelled')
   const finish=(status:string)=>{
    if(done)return
    done=true
    if(this.generation===generation)this.pending=undefined
    signal?.removeEventListener('abort',stop)
    abort.abort()
    for(const page of pages.reverse())try{page.dispose()}catch(error){console.error(error)}
    resolve(status)
   }
   this.pending={cancel:why=>finish(why??'cancelled'),elapsed:0}
   if(signal?.aborted)return stop()
   signal?.addEventListener('abort',stop,{once:true})
   for(const key of batch.keys){
    if(done)break
    try{
     batch.load(key,abort.signal).then(page=>{
      if(done){page.dispose();return}
      pages.push(page)
      if(key!==page.key||page.revision!==batch.revision)return finish('invalid')
      if(pages.length===batch.keys.length){publish(batch.plan);finish('committed')}
     }).catch(()=>finish('failed'))
    }catch{finish('failed')}
   }
  })
 }
}
