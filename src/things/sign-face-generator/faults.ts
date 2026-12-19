import {loadLevel} from '../asset-pipeline/index.ts'
import type {Driver} from './index.ts'

// Clock for I/O faults only. Hold a real decoded lease outside the scene so the
// service sees the obsolete completion even after its abort signal fired.
export function simulation(){
  let mode:'normal'|'hold'|'stall'='normal',resume:(()=>void)|undefined,started:(()=>void)|undefined
  let pending=Promise.resolve(),now=0,late=0
  const alarms=new Map<()=>void,number>()
  const driver:Driver={
    async load(asset,id,level,signal){
      if(mode==='stall'){
        started?.()
        return new Promise<never>((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}))
      }
      const defer=mode==='hold',decoded=await loadLevel(asset,id,level,signal)
      if(defer){
        started?.()
        await new Promise<void>(resolve=>{resume=resolve})
        late++
      }
      return decoded
    },
    alarm(fn){
      if(mode==='normal'){
        const id=setTimeout(fn,8000)
        return ()=>clearTimeout(id)
      }
      alarms.set(fn,now+8000)
      return ()=>alarms.delete(fn)
    }
  }
  function fault(name:'normal'|'hold'|'stall'|'deliver'|'advance',ms=0){
    if(name==='advance'){
      now+=ms
      for(const [fn,time] of alarms)if(time<=now){alarms.delete(fn);fn()}
    }else if(name==='deliver'){
      resume?.();resume=undefined
    }else{
      mode=name
      pending=mode==='normal'?Promise.resolve():new Promise<void>(resolve=>{started=resolve})
    }
  }
  return {driver,fault,started:()=>pending,stats:()=>({now,late,timers:alarms.size}),
    close(){fault('deliver');fault('normal');alarms.clear()}}
}
