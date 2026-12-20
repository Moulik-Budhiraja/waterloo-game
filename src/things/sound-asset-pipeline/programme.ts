import type {Instrument} from '../audio-system/index.ts'
import type {Chunk,Lease} from './leases.ts'
import {AssetError} from './store.ts'

export type StreamEnd='complete'|'underrun'|'interrupted'
type Scheduled={node:AudioBufferSourceNode,chunk:Chunk,end:number}
type Options=Readonly<{wrap?:boolean,onEnd?:(reason:StreamEnd,absoluteFrame:number)=>void}>

// One logical instrument per admission. All dates are integer samples relative
// to a single origin, including across wraps. Only the audio owner can seek:
// dispose the old handle and prepare a new window at the current playhead.
export async function programme(lease:Lease,options:Options={}){
  lease.check()
  const next=(index:number)=>index+1<lease.count?index+1:options.wrap?0:undefined
  const first=lease.first,second=next(first.index)
  const ready=second===undefined?undefined:await lease.chunk(second)
  let used=false
  const instrument:Instrument=(ctx,input,time,offset)=>{
    lease.check()
    const start=Math.round(offset*48000),skip=start-first.first
    if(used||!Number.isSafeInteger(start)||skip<0||skip>=first.buffer.length)
      throw new AssetError('offset',lease.assetId)
    used=true
    const origin=time-start/48000
    const queue:Scheduled[]=[]
    const pending=new AbortController()
    let stopped=false,done!:()=>void
    const ended=new Promise<void>(resolve=>{done=resolve})
    const finish=(reason:StreamEnd,frame:number)=>{
      if(stopped)return
      stopped=true
      pending.abort()
      for(const {node,chunk} of queue){
        node.onended=null
        try{node.stop()}catch{}
        node.disconnect()
        chunk.release()
      }
      queue.length=0
      done()
      options.onEnd?.(reason,frame)
    }
    const stop=()=>finish('interrupted',Math.max(start,Math.round((ctx.currentTime-origin)*48000)))
    const schedule=(chunk:Chunk,absolute:number,offset:number)=>{
      lease.check()
      const node=ctx.createBufferSource()
      const end=absolute+chunk.buffer.length
      queue.push({node,chunk,end})
      node.buffer=chunk.buffer
      node.connect(input)
      node.onended=()=>{
        if(stopped||queue[0]?.node!==node)return
        node.disconnect()
        queue.shift()
        chunk.release()
        const current=queue[0]
        if(!current){
          finish(next(chunk.index)===undefined?'complete':'underrun',end)
          return
        }
        const successor=next(current.chunk.index)
        if(successor===undefined)return
        // If the request misses the exclusive end, the current node ends
        // naturally at that sample. Never schedule a past-due attack.
        void lease.chunk(successor,pending.signal).then(part=>{
          if(stopped||ctx.currentTime>=origin+current.end/48000){part.release();return}
          schedule(part,current.end,0)
        }).catch(()=>{/* report underrun at the last contiguous sample */})
      }
      node.start(origin+(absolute+offset)/48000,offset/48000)
      return end
    }
    try{
      const end=schedule(first,first.first,skip)
      if(ready)schedule(ready,end,0)
    }catch(error){stop();throw error}
    return {stop,ended}
  }
  return {instrument}
}
