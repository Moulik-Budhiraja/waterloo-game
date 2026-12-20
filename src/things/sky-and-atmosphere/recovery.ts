export type Status=Readonly<{generation:number,event:'skyBuilding'|'skyReady'|'skyFailed',mode:'analytic'|'table'|'original',reason:string|null}>
type Resource={dispose():void}
export type Timer={after(ms:number,fn:()=>void):()=>void}
export const wall:Timer={after(ms,fn){
  const handle=setTimeout(fn,ms)
  return ()=>clearTimeout(handle)
}}

// Each attempt owns its pending resources from the moment of allocation.
// No completion callback can release the resources of a later generation.
export function recovery<T extends Resource>(build:(signal:AbortSignal)=>Promise<T|null>,clock:Timer=wall){
  let generation=0,stopped=false,resource:T|null=null,attempt:AbortController|undefined
  let retryAvailable=true
  let timer:(()=>void)|undefined
  let status:Status=Object.freeze({generation,event:'skyBuilding',mode:'analytic',reason:null})
  const watchers=new Set<(s:Status)=>void>()
  function publish(event:Status['event'],mode:Status['mode'],reason:string|null=null){
    const s=status=Object.freeze({generation,event,mode,reason})
    for(const watcher of watchers){
      if(s!==status)break
      try{watcher(s)}catch(e){console.warn('Sky status listener failed',e)}
    }
  }
  function cancel(){
    generation++
    timer?.();timer=undefined
    attempt?.abort();attempt=undefined
    resource?.dispose();resource=null
  }
  function start(retry=true){
    if(stopped)return
    cancel()
    retryAvailable=retry
    const ticket=generation,ctrl=attempt=new AbortController()
    const active=()=>ticket===generation&&attempt===ctrl&&!ctrl.signal.aborted
    function fail(reason:string){
      if(!active())return
      timer?.();timer=undefined
      attempt=undefined;ctrl.abort()
      if(retry)timer=clock.after(2000,()=>{if(generation===ticket)start(false)})
      publish('skyFailed','analytic',reason)
    }
    timer=clock.after(5000,()=>fail('timeout'))
    publish('skyBuilding','analytic')
    if(!active())return
    try{
      build(ctrl.signal).then(value=>{
        if(!active()){value?.dispose();return}
        timer?.();timer=undefined;attempt=undefined
        resource=value
        publish('skyReady',value?'table':'analytic')
      },error=>fail(String(error)))
    }catch(e){fail(String(e))}
  }
  return {
    retry:()=>start(),
    get status(){return status},
    get resource(){return resource},
    stats:()=>({pending:!!timer,callbacks:watchers.size,targets:resource?1:0}),
    subscribe(fn:(s:Status)=>void){
      if(stopped)throw Error('Released atmosphere')
      watchers.add(fn);fn(status)
      return ()=>watchers.delete(fn)
    },
    invalid(reason:string){
      if(stopped||!resource)return
      cancel()
      const ticket=generation
      if(retryAvailable)timer=clock.after(2000,()=>{if(generation===ticket)start(false)})
      publish('skyFailed','analytic',reason)
    },
    lost(reason='context lost'){
      if(!stopped){cancel();publish('skyFailed','original',reason)}
    },
    stop(){if(!stopped){stopped=true;cancel();watchers.clear()}}
  }
}
