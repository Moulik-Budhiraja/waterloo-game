import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {navigationTraffic} from '../navigation/thing.ts'
import type {Navigation} from '../navigation/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {bridge} from '../game-clock/thing.ts'
import {compile,owner} from './plan.ts'
import {Controller} from './index.ts'
import {contacts,gates,road} from './adapters.ts'
import {controls} from './qa.ts'

type Interval=ReturnType<NonNullable<ReturnType<typeof bridge>>['begin']>
type Binding={begin(interval:Interval,elapsed:number):void,contact:()=>void,qa?:ReturnType<typeof controls>}
const bindings=new WeakMap<object,Binding>()
export const junction=(city:object)=>bindings.get(city)
let generation=0
export default {
 id:'junction-control-and-signal-timing',requires:['navigation','game-clock'],
 setup(ctx){
  const local=typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  if(local&&new URLSearchParams(location.search).has('legacySignals'))return {}
  const nav=ctx.get<Navigation>('navigation'),clock=ctx.get<GameClock>('game-clock')
  const traffic=navigationTraffic.get(ctx.people),plan=compile(ctx.plan.data)
  const now=clock.now(),midnight=clock.resolve(now.date,0)[0]
  const c=new Controller(plan,now.instant,now.instant-midnight+plan.offset,ctx.gfx.junctionLens.value,++generation,()=>nav.invalidateForecasts())
  const adapter=road(c,traffic),contact=contacts(ctx,c,traffic)
  ctx.onCleanup(()=>c.stop())
  ctx.onCleanup(c.bind(clock))
  gates(nav,c,adapter,fn=>ctx.onCleanup(fn))
  if(traffic){
   if(traffic.signals)throw Error('Duplicate signal authority')
   traffic.signals=adapter
   ctx.onCleanup(()=>{if(traffic.signals===adapter)traffic.signals=undefined})
  }
  const qa=local?controls(ctx,c,nav,adapter):undefined
  if(qa){
   ctx.onCleanup(qa.stop)
   if('__take' in window)ctx.onCleanup(registerCapture(owner,{
    prepare(){qa.freezeActors();qa.reset();return qa.inspect()},
    async ready(){if(!c.ready)throw Error('Signal service unavailable')},
    observe:qa.inspect
   }))
  }
  let previous={...c.phase}
  const binding:Binding={qa,contact(){if(!qa?.frozen)contact()},begin(interval,elapsed){
   if(!interval||qa?.frozen)return
   const {mode,dt,from,to}=interval
   c.projection(mode==='exercise'?{from,to}:undefined)
   if(mode==='pinned'&&dt)c.step(dt)
   adapter.frame(dt?previous:undefined,elapsed)
   previous={...c.phase}
  }}
  bindings.set(ctx.city,binding)
  ctx.onCleanup(()=>bindings.delete(ctx.city))
  return {service:c,teardown:()=>c.stop()}
 }
} satisfies Thing
