import {network,type Pack,type GRT} from './index.ts'
import type {GameClock} from '../game-clock/index.ts'

export function owner(clock:Pick<GameClock,'serviceInstant'>){
  let current:GRT|undefined,revision='',elapsed=0,closed=false
  let pending:{id:string,abort:AbortController,deadline:number,done:Promise<void>}|undefined
  const events:{at:number,id:string,state:string,reason:string}[]=[]
  const listeners=new Set<(state:string)=>void>()
  function publish(id:string,state:string,reason=''){
    events.push({at:elapsed,id,state,reason})
    if(events.length>100)events.shift()
    for(const fn of [...listeners])fn(state)
  }
  function cancel(){
    const job=pending
    pending=undefined
    job?.abort.abort()
  }
  function refresh(id:string,load:(signal:AbortSignal)=>Promise<Pack[]>){
    if(closed)throw Error('Stopped timetable')
    if(pending?.id===id)return pending.done
    cancel()
    const abort=new AbortController()
    const done=Promise.resolve().then(async()=>{
      if(abort.signal.aborted)return
      try{
        const data=await load(abort.signal)
        if(abort.signal.aborted)return
        const next=network(data,clock.serviceInstant)
        revision=data[0].meta.revision
        current=next
      }catch(e){
        if(!abort.signal.aborted){pending=undefined;publish(id,'failed',String(e))}
        return
      }
      pending=undefined
      publish(id,'ready')
    })
    pending={id,abort,deadline:elapsed+45000,done}
    return done
  }
  return {refresh,get current(){return current},get revision(){return revision},
    advance(ms:number){
      if(!Number.isFinite(ms)||ms<0)throw Error('Invalid elapsed time')
      elapsed+=ms
      if(pending&&elapsed>=pending.deadline){
        const {id}=pending
        cancel()
        publish(id,'failed','timeout')
      }
    },
    on(fn:(state:string)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    trace:()=>structuredClone(events),
    stats:()=>({owners:Number(!closed),ready:!!current,reads:Number(!!pending),subscriptions:listeners.size,revision}),
    stop(){closed=true;cancel();listeners.clear();current=undefined}
  }
}
const root='/assets/things/grt-network-and-timetables/'
export async function read(signal:AbortSignal){
  const response=await fetch(root+'index.json',{signal,cache:'no-cache'})
  if(!response.ok)throw Error('Timetable index '+response.status)
  const list:{digest:string,revision:string}[]=await response.json()
  return Promise.all(list.map(async m=>{
    if(!/^[a-f0-9]{64}$/.test(m.digest))throw Error('Invalid digest')
    const file=await fetch(root+m.digest+'.bin',{signal})
    if(!file.ok)throw Error('Timetable file '+file.status)
    const bytes=await file.arrayBuffer()
    const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
    if(actual!==m.digest)throw Error('Bad digest')
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    const pack:Pack=await new Response(stream).json()
    if(pack.meta.revision!==m.revision)throw Error('Revision mismatch')
    return pack
  }))
}
