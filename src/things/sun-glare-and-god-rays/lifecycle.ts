import {wall,type Timer} from '../sky-and-atmosphere/recovery.ts'

type Status=Readonly<{generation:number,event:'glareReady'|'glareFailed'|null,status:'dormant'|'building'|'ready'|'degraded',reason:string|null}>
type Resource={dispose():void,attach():()=>void}
export function lifecycle<R extends Resource>(build:()=>R,clock:Timer=wall){
  let state:Status=Object.freeze({generation:0,status:'dormant',reason:null,event:null})
  let pending:R|undefined,live:R|undefined,cancel:(()=>void)|undefined,off:(()=>void)|undefined
  let stopped=false
  const listeners=new Map<string,(s:Status)=>void>()
  function deliver(fn:(s:Status)=>void){
    try{fn(state)}catch(e){console.warn('Solar listener failed',e)}
  }
  function publish(status:Status['status'],reason:string|null=null){
    const event=status==='ready'?'glareReady':status==='degraded'?'glareFailed':null
    const next=state=Object.freeze({generation:state.generation,status,reason,event})
    for(const [key,fn] of [...listeners]){
      if(next!==state)break
      if(listeners.get(key)===fn)deliver(fn)
    }
  }
  function retire(){
    state=Object.freeze({generation:state.generation+1,status:'dormant',reason:null,event:null})
    cancel?.();cancel=undefined
    off?.();off=undefined
    live?.dispose();live=undefined
    pending?.dispose();pending=undefined
  }
  function suspend(){if(!stopped){retire();publish('dormant')}}
  function start(gate?:Promise<void>){
    if(stopped)return
    retire()
    const ticket=state.generation
    const valid=()=>ticket===state.generation&&state.status==='building'
    const fail=(error:unknown)=>{
      if(!valid())return
      cancel?.();cancel=undefined
      pending?.dispose();pending=undefined
      publish('degraded',String(error))
    }
    publish('building')
    if(!valid())return
    cancel=clock.after(5000,()=>fail('timeout'))
    try{
      pending=build()
      const finish=()=>{
        if(!valid())return
        try{
          off=pending!.attach()
          live=pending;pending=undefined
          cancel?.();cancel=undefined
          publish('ready')
        }catch(e){fail(e)}
      }
      if(gate)gate.then(finish,fail)
      else finish()
    }catch(e){fail(e)}
  }
  return {start,suspend,current:()=>state,get live(){return live},
    subscribe(owner:string,fn:(s:Status)=>void){
      if(stopped||!owner.trim()||listeners.has(owner)||typeof fn!=='function')throw Error('Invalid solar subscription')
      const entry=(s:Status)=>fn(s)
      listeners.set(owner,entry);deliver(entry)
      return ()=>{if(listeners.get(owner)===entry)listeners.delete(owner)}
    },
    stop(){if(!stopped){stopped=true;retire();listeners.clear()}}}
}
