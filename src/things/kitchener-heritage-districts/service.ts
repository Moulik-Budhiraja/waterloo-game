import {readDistricts,revision,type Read} from './index.ts'
type Data=Awaited<ReturnType<typeof readDistricts>>
export function createService(read:Read){
  let current:Data|undefined,request:AbortController|undefined,pending:Promise<Data>|undefined
  const listeners=new Set<(value:string)=>void>()
  const unavailable=Object.freeze({available:false as const})
  function stop(){
    request?.abort()
    request=undefined
    current=undefined
    pending=undefined
    listeners.clear()
  }
  function refresh(){
    request?.abort()
    const next=request=new AbortController()
    return pending=readDistricts(read,next.signal).then(data=>{
      next.signal.throwIfAborted()
      current=data
      for(const listener of listeners)listener(data.revision)
      return data
    })
  }
  async function ready(want=revision,signal?:AbortSignal){
    signal?.throwIfAborted()
    if(want!==revision)throw Error('Stale heritage revision')
    if(current)return current
    if(!pending)throw Error('Heritage unavailable')
    const load=pending
    if(!signal)return load
    let rejectAbort!:()=>void
    const aborted=new Promise<never>((_,reject)=>{
      rejectAbort=()=>reject(signal.reason)
      signal.addEventListener('abort',rejectAbort,{once:true})
    })
    try{return await Promise.race([load,aborted])}finally{signal.removeEventListener('abort',rejectAbort)}
  }
  return Object.freeze({ready,refresh,stop,revision,
    subscribe(listener:(value:string)=>void){listeners.add(listener);return ()=>listeners.delete(listener)},
    inspect:()=>current??unavailable,
    districtsAt:(x:number,z:number)=>current?.districtsAt(x,z)??unavailable,
    property:(id:number)=>current?current.property(id):unavailable,
    byAddress:(city:string,a:string)=>current?.byAddress(city,a)??unavailable,
    forBuilding:(n:number)=>current?.forBuilding(n)??unavailable,
    frontages:(n:number)=>current?.frontages(n)??unavailable,
    trees:(n:number)=>current?.trees(n)??unavailable,
    blades:(n:number)=>current?.blades(n)??unavailable,
    corner:(n:number,end:string)=>current?.corner(n,end)??unavailable})
}
