// A new room request invalidates only earlier work for that placement.
// Ownership of the resource passes to the caller after the final guard.
export function loader<T>(fetch:(name:string)=>Promise<T>,release:(value:T)=>void,signal:AbortSignal){
  const pending=new Map<string,number>()
  let generation=0
  async function acquire(key:string,name:string,valid:()=>boolean){
    const serial=++generation
    pending.set(key,serial)
    try{
      const resource=await fetch(name)
      if(signal.aborted||pending.get(key)!==serial||!valid()){
        release(resource)
        return
      }
      return {resource,serial}
    }finally{
      if(pending.get(key)===serial)pending.delete(key)
    }
  }
  return {acquire,clear:()=>pending.clear(),count:()=>pending.size}
}
