import {registerCapture} from '../capture-harness/thing.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {catalogue} from '../feature-modules/catalog.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {amount} from './ground.ts'
import {inventory} from './inventory.ts'
import {install,type AnchorReader,type Totals} from './index.ts'

const temperature='temperature-and-comfort',weather='weather-system'
// The generated catalogue imports every descriptor, so inspect it only once
// modules have initialized and the host is resolving its dependency graph.
function installed(id:string){
  return catalogue().some(item=>item.id===id)
}

function controls(instance:ReturnType<typeof install>,signal:AbortSignal,anchorReads:()=>number){
  const {service,setDepartures,setWater,clearOverrides}=instance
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
  return {qa:Object.freeze({service,setDepartures,setWater,clearOverrides,attach,anchorReads,
    inventory:(input:Parameters<typeof inventory>[1])=>inventory(service,input)}),
    dispose(){for(const stop of [...children].reverse())stop()}}
}

const probes=new WeakMap<object,ReturnType<typeof controls>['qa']>()
export const phenologyQA=(city:object)=>probes.get(city)
export default {
  id:'seasonal-phenology',
  get requires(){
    const required=['feature-modules','game-clock','environment-state']
    if(installed(temperature))required.push(temperature)
    if(installed(weather))required.push(weather)
    return required
  },
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),environment=ctx.get<EnvironmentState>('environment-state')
    const reader=installed(temperature)?ctx.get<{anchors:AnchorReader}>(temperature).anchors:undefined
    let reads=0
    const anchors=reader?(date:string)=>{reads++;return reader(date)}:undefined
    const instance=install(clock,{environment,anchors,signal:ctx.signal})
    ctx.onCleanup(instance.stop)
    if(installed(weather))instance.service.supplyHistory(weather,ctx.get<{totals:Totals}>(weather).totals)
    if(links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      const {qa,dispose}=controls(instance,ctx.signal,()=>reads)
      ctx.onCleanup(dispose)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>probes.delete(ctx.city))
      if('__take' in window){
        const {service}=qa
        let prepared=false
        ctx.onCleanup(registerCapture('seasonal-phenology',{
          prepare(params){
            const {march,september,liquidMm}=params as {march:number,september:number,liquidMm?:number}
            if(liquidMm!==undefined&&!amount(liquidMm))throw RangeError('Invalid capture water')
            qa.setDepartures(march,september)
            if(liquidMm!==undefined)qa.setWater(liquidMm)
            prepared=true
            return liquidMm===undefined?{march,september}:{march,september,liquidMm}
          },
          observe(){
            if(!prepared)return null
            const {instant,position,spring,autumn}=service.current()
            return {instant,position,spring,autumn,maple:service.plant('sugar-maple'),
              serviceberry:service.plant('serviceberry'),turf:service.ground('turf')}
          },
          dispose(){if(prepared&&!ctx.signal.aborted)qa.clearOverrides()}
        }))
      }
    }
    return {service:instance.service}
  }
} satisfies Thing
