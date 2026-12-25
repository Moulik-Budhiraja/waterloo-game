const encoder=new TextEncoder()
export const size=(text:string)=>encoder.encode(text).length
export async function digest(text:string){
  const hash=await crypto.subtle.digest('SHA-256',encoder.encode(text))
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
export function frozen<T>(value:T):T{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const v of Object.values(value))frozen(v)
    Object.freeze(value)
  }
  return value
}
export type Loader=(hash:string,signal:AbortSignal)=>Promise<string>
type Job={abort:AbortController,users:number,result:Promise<string>}
export class Pages{
  private cache=new Map<string,string>()
  private jobs=new Map<string,Job>()
  private load:Loader
  constructor(load:Loader){this.load=load}
  clear(){
    for(const j of this.jobs.values())j.abort.abort()
    this.jobs.clear()
    this.cache.clear()
  }
  stats(){return {pages:this.cache.size,bytes:[...this.cache.values()].reduce((s,p)=>s+size(p),0),jobs:this.jobs.size}}
  async read(hash:string,signal:AbortSignal){
    signal.throwIfAborted()
    const hit=this.cache.get(hash)
    if(hit!==undefined){
      this.cache.delete(hash)
      this.cache.set(hash,hit)
      return hit
    }
    let job=this.jobs.get(hash)
    if(!job){
      const abort=new AbortController()
      const result=Promise.resolve().then(async()=>{
        abort.signal.throwIfAborted()
        const raw=await this.load(hash,abort.signal)
        if(size(raw)>65536||await digest(raw)!==hash)throw Error('page digest')
        abort.signal.throwIfAborted()
        this.cache.set(hash,raw)
        if(this.cache.size>4)this.cache.delete(this.cache.keys().next().value!)
        return raw
      }).finally(()=>{if(this.jobs.get(hash)?.abort===abort)this.jobs.delete(hash)})
      job={abort,result,users:0}
      this.jobs.set(hash,job)
    }
    job.users++
    let cancel!:()=>void
    try{
      return await Promise.race([job.result,new Promise<never>((_,reject)=>{
        cancel=()=>reject(signal.reason)
        signal.addEventListener('abort',cancel,{once:true})
      })])
    }finally{
      signal.removeEventListener('abort',cancel)
      if(!--job.users&&this.jobs.get(hash)===job){this.jobs.delete(hash);job.abort.abort()}
    }
  }
}

export async function unpack(index:{sound:string,release:string,summaries:readonly {hash:string,raw:string}[]}){
  const {sound,release,summaries}=index
  if(await digest(JSON.stringify([sound,summaries.map(p=>p.hash)]))!==release)throw Error('summary release')
  const rows=[]
  for(const {hash,raw} of summaries){
    if(size(raw)>65536||await digest(raw)!==hash)throw Error('summary digest')
    rows.push(...JSON.parse(raw))
  }
  return {sound,release,rows}
}
