import {chunkFrames,type Chunk,type Lease} from '../sound-asset-pipeline/index.ts'
import {cursor,rate,type Score} from './timing.ts'
import {filter,type Route} from './routes.ts'

// Keep the owner's pins, including across a route change. A one-use asset
// instrument releases its current chunk on end and cannot seek in place.
export class Transport {
  readonly lease:Lease
  private score:Score
  private window=new Map<number,Chunk>()
  private nodes=new Map<number,AudioBufferSourceNode>()
  private pending?:AbortController
  private context?:AudioContext
  private dry?:GainNode
  private outputs=new Set<(failed?:boolean)=>void>()
  private closed=false
  private origin=0
  private running=false
  private through=0
  onEnd?:(reason:'complete'|'underrun',missingChunk?:number)=>void
  constructor(lease:Lease,score:Score){
    this.lease=lease
    this.score=score
    this.window.set(lease.first.index,lease.first)
  }
  ready(sample:number){
    const i=Math.floor(sample/chunkFrames)
    return this.window.has(i)&&(i+1===this.lease.count||this.window.has(i+1))
  }
  async prime(sample:number){
    const i=Math.floor(sample/chunkFrames)
    this.pending?.abort()
    for(const [j,c] of this.window)if(j<i||j>i+1){c.release();this.window.delete(j)}
    for(let j=i;j<=i+1&&j<this.lease.count;j++){
      if(this.window.has(j))continue
      const job=this.pending=new AbortController()
      const c=await this.lease.chunk(j,job.signal)
      if(job.signal.aborted||this.closed){c.release();return}
      this.pending=undefined
      this.window.set(j,c)
    }
  }
  get now(){return this.context?.currentTime??0}
  // onended is delivered on the main thread. A caption tick can get there
  // first. Never publish marks from an unscheduled successor in that gap.
  stalled(sample:number){return this.running&&this.through<this.score.frames&&sample>=this.through}
  get boundary(){return this.through}
  sample(time=this.now){return cursor(time,this.origin,0,this.score.frames)}
  cut(){
    this.pending?.abort()
    for(const node of this.nodes.values()){
      node.onended=null
      try{node.stop()}catch{}
      node.disconnect()
    }
    this.nodes.clear()
    this.running=false
  }
  private end(reason:'complete'|'underrun'){
    this.cut()
    this.onEnd?.(reason,reason==='underrun'?this.through/chunkFrames:undefined)
    for(const stop of this.outputs)stop(reason==='underrun')
  }
  // Silence gaps in the reviewed track even if the recording has room tone.
  // Skipping a phrase never re-times the following attack.
  silence(id?:string){
    const gain=this.dry!.gain,now=this.now
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(0,now)
    for(const p of this.score.phrases){
      const start=this.origin+p.start/rate,end=this.origin+p.end/rate
      if(p.id===id||end<=now)continue
      gain.setValueAtTime(1,Math.max(now,start))
      gain.setValueAtTime(0,end)
    }
  }
  private schedule(part:Chunk,sample:number){
    const ctx=this.context!,node=ctx.createBufferSource()
    const i=part.index,end=part.first+part.buffer.length
    this.nodes.set(i,node)
    node.buffer=part.buffer
    node.connect(this.dry!)
    node.onended=()=>{
      if(this.nodes.get(i)!==node)return
      this.nodes.delete(i);node.disconnect()
      if(i+1===this.lease.count)return this.end('complete')
      if(!this.nodes.has(i+1))return this.end('underrun')
      if(i+2===this.lease.count)return
      const deadline=this.origin+(end+this.window.get(i+1)!.buffer.length)/rate
      const next=this.nodes.get(i+1)
      void this.prime(end).then(()=>{
        if(next===this.nodes.get(i+1)&&ctx.currentTime<deadline&&this.window.has(i+2))
          this.schedule(this.window.get(i+2)!,end)
      }).catch(()=>{/* The last contiguous node reports the underrun. */})
    }
    const offset=Math.max(0,sample-part.first)
    node.start(this.origin+(part.first+offset)/rate,offset/rate)
    this.through=end
  }
  seek(sample:number,time=this.now,skip?:string){
    this.lease.check()
    this.cut()
    if(!this.ready(sample))throw RangeError('Voice window unavailable')
    this.origin=time-sample/rate
    this.silence(skip)
    const i=Math.floor(sample/chunkFrames)
    this.schedule(this.window.get(i)!,sample)
    if(this.window.has(i+1))this.schedule(this.window.get(i+1)!,sample)
    this.running=true
  }
  connect(ctx:AudioContext,input:AudioNode,route:Route,time:number,sample:number,restart:boolean,skipped?:string){
    this.lease.check()
    if(this.closed||this.context&&this.context!==ctx)throw Error('Stale voice context')
    this.context=ctx
    this.dry??=ctx.createGain()
    const path=filter(ctx,input,route)
    try{
      if(!this.running||restart)this.seek(sample,time,skipped)
      this.dry.connect(path.input)
    }catch(e){path.dispose();throw e}
    let resolve!:()=>void,reject!:(reason:Error)=>void
    const ended=new Promise<void>((done,fail)=>{resolve=done;reject=fail})
    const stop=(failed=false)=>{
      if(!this.outputs.delete(stop))return
      this.dry!.disconnect(path.input)
      path.dispose()
      if(failed)reject(Error('Voice underrun'))
      else resolve()
      if(!this.outputs.size){
        if(this.running||this.closed)this.cut()
        if(this.closed)this.lease.dispose()
      }
    }
    this.outputs.add(stop)
    return {stop,ended}
  }
  dispose(){
    this.closed=true
    if(!this.outputs.size){this.cut();this.lease.dispose()}
  }
}
