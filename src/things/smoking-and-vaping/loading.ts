// One clock for the whole batch. Aborting the attempt disposes even partially
// acquired assets. The backoff is interruptible by the next generation.
export class Batch {
  generation=0
  attempt=0
  pending=false
  controller?:AbortController
  private reject?:(error:Error)=>void
  private wake?:()=>void
  private deadline=0
  time=0
  stop(){
    this.generation++
    this.controller?.abort()
    this.controller=undefined
    this.reject?.(Error('stopped'))
    this.pending=false
    this.reject=this.wake=undefined
  }
  advance(t:number){
    if(t<this.time)throw Error('load clock')
    this.time=t
    if(this.pending&&t>=this.deadline)this.wake?.()
  }
  async start<T>(acquire:(signal:AbortSignal)=>Promise<T>){
    this.stop()
    const generation=this.generation
    this.pending=true
    const wait=(seconds:number,timeout=false)=>new Promise<void>((resolve,reject)=>{
      this.deadline=this.time+seconds
      this.reject=reject
      this.wake=()=>timeout?reject(Error('timeout')):resolve()
    })
    try{
      for(this.attempt=1;;this.attempt++){
        const ctrl=this.controller=new AbortController()
        try{
          const result=await Promise.race([acquire(ctrl.signal),wait(8,true).then(()=>{throw Error('timeout')})])
          ctrl.signal.throwIfAborted()
          return result
        }catch(error){
          ctrl.abort()
          if(generation!==this.generation||this.attempt===2)throw error
          await wait(2)
          if(generation!==this.generation)throw Error('stopped')
        }
      }
    }finally{
      if(generation===this.generation){this.pending=false;this.wake=this.reject=undefined}
    }
  }
}
