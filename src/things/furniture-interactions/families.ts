import {stations,type Station} from './fronts.ts'
import type {operations} from './operate.ts'
import {available,sanitary} from './water.ts'
type Work=ReturnType<typeof operations>
type Receipt=Parameters<Parameters<Work['subscribe']>[0]>[0]
export type Family={
  station:Station,allowed:(actor:string,verb:string)=>boolean,receipt:(event:Receipt)=>void
}
// Family owners keep their geometry, inventory and specialist effects.
// Only a published room part may receive a command or an outcome.
export function families(work:Work){
  const releases=new Set<()=>void>()
  const entries=new Map<string,Family>()
  const unsubscribe=work.subscribe(event=>{
    entries.get(event.target)?.receipt(event)
  })
  function register(f:Family){
    const s=f.station
    if(s.disposed||entries.has(s.key)||!stations.get(s.room)?.includes(s))throw Error('Unpublished or duplicate part')
    const previous=s.allowed
    s.allowed=(actor,verb)=>(previous?.(actor,verb)??true)&&f.allowed(actor,verb)
    entries.set(s.key,f)
    const off=()=>{
      if(entries.get(s.key)!==f)return
      if(work.player.busy()===s)work.player.cancel()
      releases.delete(off)
      s.allowed=previous
      entries.delete(s.key)
    }
    releases.add(off)
    s.room.cleanup.push(off)
    return off
  }
  function read(key:string){
    const s=entries.get(key)?.station
    if(!s||s.disposed)return
    return Object.freeze({...s.state,key,kind:s.kind,busy:work.busy.has(s),ready:!sanitary(s)||available(s)})
  }
  function request(key:string,revision:number,verb:string){
    const f=entries.get(key)
    if(!f||revision!==f.station.state.revision)return false
    return work.player.begin(f.station,verb)
  }
  return {read,register,request,dispose(){unsubscribe();for(const off of releases)off()}}
}
