import {compare} from './probe.ts'
import {hosts} from '../exposure-and-tonemapping/binding.ts'
import {flight} from './flight.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {skyQA} from '../sky-and-atmosphere/thing.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {fog} from './service.ts'
import {section} from './section.ts'
import {graphics} from '../material-library/bridge.ts'
import {fallback} from './basins.ts'

type Handle=ReturnType<typeof fog>
type Recorder=NonNullable<ReturnType<typeof skyQA>>
function controls(ctx:Context,qa:Recorder,current:()=>Handle,restart:()=>void){
  const read=(p?:Parameters<Handle['service']['at']>[0])=>p?current().service.at(p):current().service.current()
  async function ready(){
    await qa.settled()
    if(!read().ready)throw Error('Fog unavailable')
  }
  return {path:(...args:Parameters<Handle['service']['path']>)=>current().service.path(...args),flight:(mix:number)=>flight(ctx,mix),reset:qa.reset,pin:qa.pin,pose:qa.pose,read,section,ready,
    compare:(length:number,pool=true)=>compare(hosts.get(ctx.city)!.renderer,qa.stats().sun,length,pool),fault:qa.fault,stop:()=>current().stop(),restart,dispose:qa.dispose,
    adapter:{prepare:qa.adapter.prepare,ready,target:qa.adapter.target,observe:()=>read(),dispose:qa.dispose}}
}
const recordings=new WeakMap<object,ReturnType<typeof controls>>()
export const fogQA=(gfx:object)=>recordings.get(gfx)
export default {
  id:'fog-and-mist',requires:['environment-state','weather-system','sky-and-atmosphere'],
  setup(ctx){
    const weather=ctx.get<WeatherSystem>('weather-system'),env=ctx.get<EnvironmentState>('environment-state')
    const sky=ctx.get<Parameters<typeof fog>[2]>('sky-and-atmosphere')
    if(!sky?.registerLayer)return {}
    const ground=(x:number,z:number)=>Math.max(Math.abs(x),Math.abs(z))<1824&&ctx.ground.known(x,z)?
      ctx.ground.at(x,z):fallback(x,z)
    let generation=0
    const start=()=>fog(weather,env,sky,ground,++generation,graphics.get(ctx.gfx)?.renderer,ctx.gfx.air.snowpack)
    let handle=start()
    ctx.onCleanup(()=>handle.stop())
    const qa=skyQA(ctx.gfx)
    if(qa){
      const recorder=controls(ctx,qa,()=>handle,()=>{ctx.signal.throwIfAborted();handle.stop();handle=start()})
      recordings.set(ctx.gfx,recorder)
      ctx.onCleanup(()=>recordings.delete(ctx.gfx))
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,recorder.adapter))
    }
    const terrain=ctx.ground as typeof ctx.ground&{pages?:ReadonlyMap<string,unknown>}
    return {service:handle.service,update:()=>handle.refresh(terrain.pages)}
  }
} satisfies Thing
