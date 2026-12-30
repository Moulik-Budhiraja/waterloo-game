import type {Delivery} from './index.ts'
import {CoreLoads,IntegrityError,order,rendition,type Rank} from './core.ts'

export class AssetError extends Error {
  readonly code:string
  constructor(code:string,detail:string){super(code+': '+detail);this.code=code}
}
type Pool='voice'|'local'
type Entry={
  key:string, pool:Pool, rank:Rank, controller:AbortController, cost:number, stamp:number,
  users:Map<AbortSignal,Rank>, ready:Promise<Decoded>, settled:boolean, buffer?:AudioBuffer
}
type Decoded={delivery:Delivery,buffer:AudioBuffer}
const limits={voice:16000000,local:32000000}
const bytes=(d:Delivery)=>(d.decoded+(d.decoded===d.trimmed?0:d.trimmed))*d.channels*4

// Waiter lifetime and decoder lifetime differ. A cancelled owner is detached
// immediately. Its job still occupies the pool until Web Audio returns.
export class ChunkStore {
  readonly loads=new CoreLoads()
  private entries=new Map<string,Entry>()
  private jobs=new Set<Entry>()
  private clock=0
  private used={voice:0,local:0}
  private peak={voice:0,local:0}
  private check:(d:Delivery)=>void
  private quarantine:(d:Delivery,reason:string)=>void
  constructor(check:(d:Delivery)=>void,quarantine:(d:Delivery,reason:string)=>void){
    this.check=check;this.quarantine=quarantine
  }
  private forget(e:Entry){
    if(this.entries.get(e.key)!==e)return
    this.entries.delete(e.key)
    e.controller.abort()
    if(e.settled)this.used[e.pool]-=e.cost
  }
  private reserve(pool:Pool,cost:number,rank:Rank){
    if(this.used[pool]+cost<=limits[pool])return
    const candidates=[...this.entries.values()].filter(e=>e.pool===pool&&e.rank.tier===3)
    candidates.sort((a,b)=>Number(a.settled)-Number(b.settled)||a.stamp-b.stamp||(a.key<b.key?-1:1))
    for(const e of candidates){
      if(rank.tier===3&&!e.settled)continue
      this.forget(e)
      if(this.used[pool]+cost<=limits[pool])return
    }
    throw new AssetError('budget',pool+' PCM')
  }
  private async fetch(e:Entry,rows:Delivery[],charge:(n:number)=>void){
    const signal=e.controller.signal
    const timer=setTimeout(()=>e.controller.abort(new AssetError('timeout',e.key)),15000)
    this.jobs.add(e)
    try{
      const decoded=await rendition(rows,signal,async delivery=>{
        const validate=()=>{signal.throwIfAborted();this.check(delivery)}
        if(e.rank.tier===3)charge(delivery.bytes)
        try{
          const buffer=await this.loads.load(delivery,signal,validate,e.rank)
          validate()
          return {delivery,buffer}
        }catch(error){
          if(error instanceof IntegrityError&&!signal.aborted)this.quarantine(delivery,error.message)
          throw error
        }
      })
      signal.throwIfAborted()
      this.check(decoded.delivery)
      e.buffer=decoded.buffer
      const actual=e.buffer.length*e.buffer.numberOfChannels*4
      this.used[e.pool]-=e.cost-actual
      e.cost=actual
      return decoded
    }catch(error){
      if(this.entries.get(e.key)===e)this.entries.delete(e.key)
      this.used[e.pool]-=e.cost
      throw error
    }finally{
      e.settled=true
      clearTimeout(timer)
      this.jobs.delete(e)
    }
  }
  private rerank(e:Entry){
    const best=[...e.users.values()].sort(order)[0]
    if(best)Object.assign(e.rank,best)
    else this.forget(e)
  }
  acquire(rows:Delivery[],rank:Rank,signal:AbortSignal,charge:(n:number)=>void,evicted:()=>void){
    signal.throwIfAborted()
    const d=rows[0],pool=d.bus==='speech'?'voice':'local'
    this.check(d)
    const key=pool+':'+rows.map(r=>r.digest+'@'+r.trim.join('-')).sort().join(',')
    let e=this.entries.get(key)
    if(!e){
      const cost=Math.max(...rows.map(bytes))
      this.reserve(pool,cost,rank)
      this.used[pool]+=cost
      this.peak[pool]=Math.max(this.peak[pool],this.used[pool])
      const entry:Entry={key,pool,cost,rank:{...rank},users:new Map(),stamp:0,controller:new AbortController(),
        ready:undefined!,settled:false}
      this.entries.set(key,entry)
      entry.ready=this.fetch(entry,rows,charge)
      e=entry
    }
    const item=e
    e.stamp=++this.clock
    e.users.set(signal,rank)
    this.rerank(e)
    return new Promise<Decoded>((resolve,reject)=>{
      const remove=()=>{
        signal.removeEventListener('abort',abort)
        item.controller.signal.removeEventListener('abort',evict)
        if(item.users.delete(signal))this.rerank(item)
      }
      const abort=()=>{remove();reject(signal.reason)}
      const evict=()=>{remove();reject(item.controller.signal.reason);if(item.settled)evicted()}
      signal.addEventListener('abort',abort,{once:true})
      item.controller.signal.addEventListener('abort',evict,{once:true})
      item.ready.then(({delivery,buffer})=>{
        if(signal.aborted||item.controller.signal.aborted)return
        // A shared digest may belong to another credited asset.
        const own=rows.find(row=>row.digest===delivery.digest)!
        try{this.check(own);resolve({buffer,delivery:own})}
        catch(error){remove();reject(error)}
      },error=>{remove();reject(error)})
    })
  }
  has(d:Delivery){
    return [...this.entries.values()].some(e=>!!e.buffer&&e.key.includes(d.digest+'@'+d.trim.join('-')))
  }
  stats(){
    let pins=0,resident=0
    for(const e of this.entries.values()){
      if(e.buffer)resident+=e.cost
      for(const rank of e.users.values())if(rank.tier!==3)pins++
    }
    const base=this.loads.stats()
    return {...base,resident:base.resident+resident,reserved:base.reserved+this.used.local+this.used.voice-resident,
      jobs:this.jobs.size,pins,local:this.used.local,voice:this.used.voice,maxLocal:this.peak.local,maxVoice:this.peak.voice}
  }
}
