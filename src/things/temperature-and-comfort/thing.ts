import type {Thing} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {links} from '../game-clock/live.ts'
import {install} from './index.ts'

function controls(instance:ReturnType<typeof install>,signal:AbortSignal){
  const {service,setDraw,setFront}=instance
  const children=new Map<EnvironmentState,()=>void>()
  function attach(sandbox:EnvironmentState){
    signal.throwIfAborted()
    // sandbox.restart() replaces its environment. Retire stopped generations
    // here, outside readers, so even their pure QA methods reject stale calls.
    for(const [prior,stop] of children){
      try{prior.current()}catch(error){
        if(!(error instanceof DOMException&&error.name==='AbortError'))throw error
        stop()
      }
    }
    const child=install(sandbox)
    function stop(){
      if(children.get(sandbox)!==stop)return
      children.delete(sandbox)
      child.stop()
    }
    children.set(sandbox,stop)
    return Object.freeze({...child.service,...child,stop})
  }
  const qa=Object.freeze({...service,service,setDraw,setFront,attach})
  return {qa,dispose(){for(const stop of [...children.values()].reverse())stop()}}
}

const probes=new WeakMap<object,ReturnType<typeof controls>['qa']>()
export const comfortQA=(city:object)=>probes.get(city)
export default {
  id:'temperature-and-comfort',requires:['feature-modules','game-clock','environment-state'],
  setup(ctx){
    // The current weather service publishes one resolved type in the earlier
    // slot. No optional transition record is available in this catalogue.
    const instance=install(ctx.get<EnvironmentState>('environment-state'))
    ctx.onCleanup(instance.stop)
    if(links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      const {qa,dispose}=controls(instance,ctx.signal)
      ctx.onCleanup(dispose)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>probes.delete(ctx.city))
    }
    return {service:instance.service}
  }
} satisfies Thing
