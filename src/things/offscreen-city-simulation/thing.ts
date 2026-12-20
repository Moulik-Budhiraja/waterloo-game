import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {Navigation} from '../navigation/index.ts'
import type {SaveState} from '../save-state/thing.ts'
import {accepts,type Saved} from './save.ts'
import {CitySimulation,id} from './index.ts'
import {controls,cityServicesQA} from './qa.ts'

const worlds=new WeakMap<object,CitySimulation>()
export function beforeServicePhysics(city:object){worlds.get(city)?.beforePhysics()}

export default {
 id:'offscreen-city-simulation',version:1,accepts,requires:['world-streaming','game-clock','navigation','save-state'],
 setup(ctx){
  const clock=ctx.get<GameClock>('game-clock'),nav=ctx.get<Navigation>('navigation')
  const world=ctx.get<WorldStreaming>('world-streaming'),saved=ctx.get<SaveState>('save-state')
  const simulation=new CitySimulation(clock,nav,world,{signal:ctx.signal,checkpoint:ctx.checkpoint,
   saved:ctx.saved as Saved|undefined,local:ctx.clock.current()})
  ctx.onCleanup(()=>simulation.stop())
  worlds.set(ctx.city,simulation)
  ctx.onCleanup(()=>worlds.delete(ctx.city))
  simulation.storage=saved.snapshot(id).status
  ctx.onCleanup(saved.watch(id,s=>{simulation.storage=s.status}))
  if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=controls(ctx,simulation)
   cityServicesQA.set(ctx.city,qa)
   ctx.onCleanup(()=>{qa.stop();cityServicesQA.delete(ctx.city)})
  }
  return {service:simulation,update:frame=>simulation.update(frame),save:()=>simulation.hostSave(),teardown:()=>simulation.stop()}
 }
} satisfies Thing
