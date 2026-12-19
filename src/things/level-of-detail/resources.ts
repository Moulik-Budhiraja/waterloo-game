// A content key owns the decode. A lease belongs to one revision of one part.
export type Resource={release():void}
type Entry<T>={owners:Set<string>,controller:AbortController,ready:Promise<T>,value?:T,
  unused?:number,deadline:number,reject:(reason:Error)=>void}
export class Resources<T extends Resource>{
  private entries=new Map<string,Entry<T>>()
  private failed=new Map<string,{required:boolean,error:Error}>()
  private clock=0
  private hidden=false
  pause(value:boolean){this.hidden=value}
  advance(seconds:number,pressure=false){
    if(this.hidden)return
    this.clock+=seconds
    for(const [key,e] of this.entries){
      if(!e.value&&this.clock>=e.deadline)this.drop(key,e,Error('Timeout '+key))
      else if(e.unused!==undefined&&(pressure||this.clock-e.unused>=2))this.drop(key,e)
    }
  }
  private drop(key:string,e:Entry<T>,error?:Error){
    if(this.entries.get(key)!==e)return
    this.entries.delete(key)
    e.controller.abort()
    if(error)e.reject(error)
    else e.reject(new DOMException('Released '+key,'AbortError'))
    e.value?.release()
  }
  acquire(key:string,owner:string,load:(signal:AbortSignal)=>Promise<T>,required=false,retry=false){
    const failure=this.failed.get(key)
    if(failure&&!retry&&(!required||failure.required))throw failure.error
    let e=this.entries.get(key)
    if(!e){
      this.failed.delete(key)
      const controller=new AbortController()
      let reject!:(reason:Error)=>void
      const cancelled=new Promise<never>((_,no)=>{reject=no})
      const entry:Entry<T>={controller,owners:new Set(),deadline:this.clock+45,reject,
        ready:Promise.race([cancelled,Promise.resolve().then(()=>load(controller.signal)).then(value=>{
          if(controller.signal.aborted){value.release();throw new DOMException('Obsolete','AbortError')}
          entry.value=value
          return value
        })]).catch(error=>{
          if(this.entries.get(key)===entry)this.entries.delete(key)
          if(error.name!=='AbortError'&&!this.entries.has(key))this.failed.set(key,{required,error})
          throw error
        })}
      e=entry;this.entries.set(key,e)
    }
    if(e.owners.has(owner))throw Error('Duplicate lease '+owner)
    e.owners.add(owner);e.unused=undefined
    let active=true
    return {ready:e.ready.then(value=>{
      if(!active||e.controller.signal.aborted)throw new DOMException('Obsolete owner','AbortError')
      return value
    }),release:(retire=false)=>{
      if(!active)return
      active=false;e.owners.delete(owner)
      if(e.owners.size)return
      if(retire||!e.value)this.drop(key,e)
      else e.unused=this.clock
    }}
  }
  owners(key:string){return this.entries.get(key)?.owners.size??0}
  restart(){
    for(const [key,e] of this.entries)this.drop(key,e)
    this.failed.clear()
  }
}
