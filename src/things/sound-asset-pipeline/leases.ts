import type {Delivery} from './index.ts'
import {AssetError,ChunkStore} from './store.ts'
import {ScopeIndex,chunkFrames} from './scopes.ts'

export type Area=Readonly<{owner:string,generation:number,scope:string,revision:number,
  offset?:number,priority?:number,timing?:Readonly<{digest:string,frames:number}>}>
export type Notice=Readonly<{event:'queued'|'ready'|'failed'|'released'|'revoked',assetId:string,
  token:Area,revision:number,chunk:number,reason:string}>
export type Chunk=Readonly<{index:number,first:number,buffer:AudioBuffer,digest:string,lufs:number,release:()=>void}>
export type Lease=Readonly<{assetId:string,revision:number,digest:string,lufs:number,sampleRate:48000,
  frames:number,loop:readonly number[]|null,buffer?:AudioBuffer,first:Chunk,count:number,
  chunk:(index:number,signal?:AbortSignal)=>Promise<Chunk>,check:()=>void,dispose:()=>void}>
type Request={id:string,close:(reason?:string)=>void,promise:Promise<Lease>}
type Listener=(notice:Notice)=>void

export class Leases {
  readonly index:ScopeIndex
  readonly store:ChunkStore
  private signal:AbortSignal
  private check:(d:Delivery)=>void
  private requests=new Map<Area,Request>()
  private retired=new WeakSet<Area>()
  private fades=new Map<ReturnType<typeof setTimeout>,()=>void>()
  private listeners=new Set<Listener>()
  constructor(signal:AbortSignal,index:ScopeIndex,check:(d:Delivery)=>void,withdraw:(d:Delivery,reason:string)=>void){
    this.signal=signal
    this.index=index
    this.check=check
    this.store=new ChunkStore(check,withdraw)
    signal.addEventListener('abort',()=>{
      this.reset()
      this.listeners.clear()
    },{once:true})
  }
  reset(){
    for(const request of this.requests.values())request.close()
    for(const [timer,end] of this.fades){clearTimeout(timer);end()}
    this.fades.clear()
  }
  fade(end:()=>void){
    if(this.signal.aborted){end();return}
    const timer=setTimeout(()=>{this.fades.delete(timer);end()},20)
    this.fades.set(timer,end)
  }
  subscribe(listener:Listener){
    if(!this.signal.aborted)this.listeners.add(listener)
    return ()=>this.listeners.delete(listener)
  }
  withdraw(id:string,reason:string,revision?:number){
    for(const [token,request] of this.requests)if(request.id===id&&(revision===undefined||revision===token.revision))
      request.close(reason)
  }
  release(id:string,token:Area){
    const request=this.requests.get(token)
    if(request?.id===id)request.close()
  }
  get active(){return this.requests.size}
  prepare(id:string,token:Area,signal?:AbortSignal,prefetch?:(n:number)=>void){
    const existing=this.requests.get(token)
    if(existing?.id===id)return existing.promise
    const track=this.index.tracks.get(id+'@'+token.revision)
    if(existing||this.retired.has(token)||this.signal.aborted||!token.owner||!Number.isSafeInteger(token.generation)||
      !Number.isSafeInteger(token.priority??0)||!track||!track[0][0].areas.includes(token.scope))
      return Promise.reject(new AssetError('unavailable',id))
    const first=track[0][0],frames=track.at(-1)![0].chunk[1],offset=token.offset??0
    if(!Number.isSafeInteger(offset)||offset<0||offset>=frames||
      first.timing&&(first.timing.digest!==token.timing?.digest||frames!==token.timing?.frames))
      return Promise.reject(new AssetError('timeline',id))
    const start=Math.floor(offset/chunkFrames),revision=token.revision
    const pins=new Set<AbortController>(),waiting=new Set<AbortController>()
    let closed=false
    const emit=(event:Notice['event'],chunk:number,reason='')=>{
      const notice={event,assetId:id,token,revision,chunk,reason}
      for(const fn of this.listeners)try{fn(notice)}catch{}
    }
    const close=(reason?:string)=>{
      if(closed)return
      closed=true
      this.requests.delete(token);this.retired.add(token)
      signal?.removeEventListener('abort',abort)
      if(reason)emit('revoked',start,reason)
      // A producer disposes the handle on revocation. Retain the PCM through
      // the mixer ramp. Host teardown disconnects the graph immediately.
      const finish=()=>{for(const pin of pins)pin.abort()}
      for(const pin of waiting)pin.abort()
      if(reason&&pins.size)this.fade(finish)
      else finish()
      emit('released',start,reason)
    }
    const abort=()=>close()
    const check=()=>{
      if(closed||this.signal.aborted)throw new AssetError('released',id)
      signal?.throwIfAborted()
      this.check(first)
    }
    const chunk=async(index:number,cancel?:AbortSignal):Promise<Chunk>=>{
      check()
      cancel?.throwIfAborted()
      if(!Number.isSafeInteger(index)||!track[index])throw new AssetError('chunk',String(index))
      if(pins.size>=2)throw new AssetError('window',id)
      const pin=new AbortController()
      pins.add(pin);waiting.add(pin)
      let retained:AudioBuffer|undefined
      const release=()=>{
        retained=undefined;waiting.delete(pin)
        cancel?.removeEventListener('abort',release)
        if(pins.delete(pin))pin.abort()
      }
      pin.signal.addEventListener('abort',release,{once:true})
      cancel?.addEventListener('abort',release,{once:true})
      emit('queued',index)
      try{
        const decoded=await this.store.acquire(track[index],{
          tier:prefetch?3:index===start?2:1,priority:token.priority??0,owner:token.owner,asset:id,chunk:index
        },pin.signal,prefetch??(()=>{}),()=>{if(prefetch)close()})
        const {delivery}=decoded
        retained=decoded.buffer;waiting.delete(pin)
        check();pin.signal.throwIfAborted()
        emit('ready',index)
        check();pin.signal.throwIfAborted()
        return {index,first:delivery.chunk[0],get buffer(){
          if(!retained)throw new AssetError('released',id)
          return retained
        },digest:delivery.digest,lufs:delivery.lufs,release}
      }catch(error){
        release()
        if(!closed)emit('failed',index,String(error))
        throw error
      }
    }
    const promise=Promise.resolve().then(async():Promise<Lease>=>{
      const initial=await chunk(start)
      check()
      return {assetId:id,revision,digest:initial.digest,lufs:initial.lufs,sampleRate:48000,
        frames,count:track.length,loop:first.loop&&[...first.loop],get buffer(){return track.length===1?initial.buffer:undefined},
        first:initial,chunk,check,dispose:abort}
    }).catch(error=>{close();throw error})
    this.requests.set(token,{id,close,promise})
    signal?.addEventListener('abort',abort,{once:true})
    if(signal?.aborted)close()
    return promise
  }
}
