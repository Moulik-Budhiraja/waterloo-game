// A newer request owns the slot immediately, but the installed model stays
// playable until the new ticket passes registration preflight.
export function stream(){
  type Load={generation:number,controller:AbortController,age:number}
  let sequence=0
  const loads=new Map<string,Load>()
  function stop(id:string){
    const pending=loads.get(id)
    loads.delete(id)
    pending?.controller.abort()
  }
  function begin(id:string,signal:AbortSignal){
    stop(id)
    signal.throwIfAborted()
    const load={generation:++sequence,controller:new AbortController(),age:0}
    loads.set(id,load)
    const finish=()=>{if(loads.get(id)===load)loads.delete(id)}
    const combined=AbortSignal.any([signal,load.controller.signal])
    combined.addEventListener('abort',finish,{once:true})
    return {generation:load.generation,signal:combined,finish(){
      combined.removeEventListener('abort',finish)
      finish()
    }}
  }
  return {begin,stop,count:()=>loads.size,clear(){for(const id of loads.keys())stop(id)},
    tick(ms:number){for(const [id,load] of loads)if((load.age+=ms)>=45000)stop(id)}}
}
