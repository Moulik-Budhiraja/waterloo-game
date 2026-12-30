// A reader owns its wait, a generation owns its transport and publication.
type Job={level:number,key:string,controller:AbortController,readers:number,
  promise:Promise<void>,release?:()=>void,error?:string}
export class Loads {
  private jobs=new Map<string,Job>()
  private stopped=false
  missing(level:number){
    return [...this.jobs.values()].filter(j=>j.level===level&&!j.release).map(j=>j.error??j.key)
  }
  get pending(){return [...this.jobs.values()].filter(j=>!j.release&&!j.error).map(j=>j.key)}
  async ready(level:number){
    const jobs=[...this.jobs.values()].filter(j=>j.level===level)
    if(!jobs.length||this.stopped)throw Error('unavailable level '+level)
    await Promise.all(jobs.map(j=>j.promise))
    if(jobs.some(j=>j.controller.signal.aborted))throw Error('lost level '+level)
  }
  async read<T>(level:number,key:string,signal:AbortSignal,load:(s:AbortSignal)=>Promise<T>,publish:(v:T)=>()=>void){
    signal.throwIfAborted()
    if(this.stopped)throw Error('stopped '+key)
    const id=JSON.stringify([level,key])
    let job=this.jobs.get(id)
    if(!job||job.error){
      const controller=new AbortController()
      const j:Job={level,key,controller,readers:0,promise:Promise.resolve()}
      this.jobs.set(id,j)
      const interrupted=new Promise<never>((_,reject)=>{
        controller.signal.addEventListener('abort',()=>reject(Error('lost level '+level)),{once:true})
      })
      const transport=Promise.resolve().then(()=>{
        controller.signal.throwIfAborted()
        return load(controller.signal)
      })
      j.promise=Promise.race([transport,interrupted]).then(v=>{
        controller.signal.throwIfAborted()
        j.release=publish(v)
        if(controller.signal.aborted){j.release();controller.signal.throwIfAborted()}
      }).catch(e=>{
        j.error=key+' level '+level+': '+String(e)
        throw Error(j.error)
      })
      job=j
    }
    const j=job
    j.readers++
    let cancel!:()=>void
    try{
      await Promise.race([j.promise,new Promise<never>((_,reject)=>{
        cancel=()=>reject(signal.reason)
        signal.addEventListener('abort',cancel,{once:true})
      })])
      j.controller.signal.throwIfAborted()
    }finally{
      signal.removeEventListener('abort',cancel)
      if(!--j.readers&&!j.release&&!j.error&&this.jobs.get(id)===j){
        this.jobs.delete(id);j.controller.abort()
      }
    }
  }
  unload(level:number){
    for(const [id,j] of this.jobs)if(j.level===level){
      this.jobs.delete(id);j.controller.abort();j.release?.()
    }
  }
  stop(){
    this.stopped=true
    for(const j of this.jobs.values())this.unload(j.level)
  }
}
