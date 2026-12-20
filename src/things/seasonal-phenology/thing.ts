import {registerCapture} from '../capture-harness/thing.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {catalogue} from '../feature-modules/catalog.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {install,type AnchorReader} from './index.ts'

const temperature='temperature-and-comfort'
// The generated catalogue imports every descriptor, so inspect it only once
// modules have initialized and the host is resolving its dependency graph.
function hasTemperature(){
  return catalogue().some(item=>item.id===temperature)
}

function controls(instance:ReturnType<typeof install>,signal:AbortSignal){
  const {service,setDepartures,clearOverrides}=instance
  const children=new Set<()=>void>()
  function attach(clock:GameClock){
    signal.throwIfAborted()
    // Detached clocks exercise the production inference path. No city pins,
    // provider overrides or saved state leak into a different generation.
    const child=install(clock,{signal})
    let notifications=0
    child.service.subscribe('recorder',()=>notifications++)
    function stop(){
      if(children.delete(stop))child.stop()
    }
    let restarted=false
    function restart(){
      signal.throwIfAborted()
      if(restarted)throw new DOMException('Detached handle retired','AbortError')
      stop()
      restarted=true
      return attach(clock)
    }
    children.add(stop)
    return Object.freeze({...child,stop,restart,get notifications(){return notifications}})
  }
  return {qa:Object.freeze({service,setDepartures,clearOverrides,attach}),
    dispose(){for(const stop of [...children].reverse())stop()}}
}

const probes=new WeakMap<object,ReturnType<typeof controls>['qa']>()
export const phenologyQA=(city:object)=>probes.get(city)
export default {
  id:'seasonal-phenology',
  get requires(){
    const required=['feature-modules','game-clock','environment-state']
    if(hasTemperature())required.push(temperature)
    return required
  },
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),environment=ctx.get<EnvironmentState>('environment-state')
    const anchors=hasTemperature()?ctx.get<{anchors:AnchorReader}>(temperature).anchors:undefined
    const instance=install(clock,{environment,anchors,signal:ctx.signal})
    ctx.onCleanup(instance.stop)
    if(links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      const {qa,dispose}=controls(instance,ctx.signal)
      ctx.onCleanup(dispose)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>probes.delete(ctx.city))
      if('__take' in window){
        const {service}=qa
        let prepared=false
        ctx.onCleanup(registerCapture('seasonal-phenology',{
          prepare(params){
            const {march,september}=params as {march:number,september:number}
            qa.setDepartures(march,september)
            prepared=true
            return {march,september}
          },
          observe(){
            if(!prepared)return null
            const {instant,position,spring,autumn}=service.current()
            return {instant,position,spring,autumn,maple:service.plant('sugar-maple'),serviceberry:service.plant('serviceberry')}
          },
          dispose(){if(prepared&&!ctx.signal.aborted)qa.clearOverrides()}
        }))
      }
    }
    return {service:instance.service}
  }
} satisfies Thing
