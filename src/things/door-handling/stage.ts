// A staging lease owns its own disposers, never those of the running set.
// Loader promises may resolve after timeout, shutdown or a second request.
type Stage<T>={value:T,release:()=>void}
type Load<T>=(signal:AbortSignal)=>Promise<Stage<T>>
export class Stager<T> {
  private next=0
  private loading?:AbortController
  private live?:Stage<T>
  get current(){return this.live?.value}
  get generation(){return this.next}
  invalidate(){
    this.next++
    this.loading?.abort();this.loading=undefined
  }
  clear(){
    this.invalidate()
    const old=this.live
    this.live=undefined;old?.release()
  }
  async replace(load:Load<T>,publish:(value:T)=>void,timeout=8000,pause=2000){
    this.invalidate()
    const serial=this.next
    for(let i=0;i<2;i++){
      if(serial!==this.next)return 'stale'
      const attempt=this.loading=new AbortController()
      const {signal}=attempt
      const timer=setTimeout(()=>attempt.abort(),timeout)
      let stage:Stage<T>|undefined
      try{
        stage=await new Promise<Stage<T>>((resolve,reject)=>{
          signal.addEventListener('abort',()=>reject(Error('expired')),{once:true})
          load(signal).then(item=>{
            if(signal.aborted||serial!==this.next)item.release()
            else resolve(item)
          },reject)
        })
        if(signal.aborted||serial!==this.next){stage.release();return 'stale'}
        publish(stage.value)
      }catch{
        stage?.release()
        attempt.abort()
        if(serial!==this.next)return 'stale'
        if(i===1)return 'failed'
        if(pause>0){
          const backoff=this.loading=new AbortController()
          await new Promise<void>(resolve=>{
            const wake=setTimeout(resolve,pause)
            backoff.signal.addEventListener('abort',()=>{clearTimeout(wake);resolve()},{once:true})
          })
        }
        continue
      }finally{clearTimeout(timer)}
      const old=this.live
      this.live=stage;this.loading=undefined;old?.release()
      return 'live'
    }
    return 'failed'
  }
}
