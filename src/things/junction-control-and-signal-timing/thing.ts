import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {navigationTraffic} from '../navigation/thing.ts'
import type {Navigation} from '../navigation/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {bridge} from '../game-clock/thing.ts'
import {compile,owner,site,west} from './plan.ts'
import {Controller} from './index.ts'
import {network} from './network.ts'
import {contacts,gates,road} from './adapters.ts'
import {controls} from './qa.ts'
import {accepts,type Save} from './storage.ts'
import {advance} from './fixed.ts'

type Interval=ReturnType<NonNullable<ReturnType<typeof bridge>>['begin']>
type Binding={begin(interval:Interval,elapsed:number):void,contact:()=>void,qa?:ReturnType<typeof controls>}
const bindings=new WeakMap<object,Binding>()
export const junction=(city:object)=>bindings.get(city)
let generation=0
export default {
 id:'junction-control-and-signal-timing',requires:['navigation','game-clock'],version:1,accepts,
 setup(ctx){
  const local=typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  if(local&&new URLSearchParams(location.search).has('legacySignals'))return {}
  const nav=ctx.get<Navigation>('navigation'),clock=ctx.get<GameClock>('game-clock')
  const traffic=navigationTraffic.get(ctx.people),now=clock.now()
  const saved=ctx.saved as Save|undefined
  const sites=[site,west].map((id,i)=>{
   const plan=compile(ctx.plan.data,id)
   const c=new Controller(plan,now.instant,0,ctx.gfx.junctionLens.value,++generation,()=>nav.invalidateForecasts())
   ctx.onCleanup(()=>c.stop())
   const previous=saved?.sites[i]
   const resume=!!(saved&&previous&&previous.revision===plan.revision&&saved.cursor<=now.instant)
   if(resume)c.restore(previous)
   ctx.onCleanup(c.bind(clock,!resume,()=>ctx.checkpoint()))
   if(resume&&saved.cursor<now.instant){
    let t=saved.cursor
    for(const e of clock.between('junctions.'+id+'/peak',t,now.instant)){
     advance(c.phase,c.phase.instant+(e.instant-t),c.locks(),e.kind==='start');t=e.instant
    }
    c.step((now.instant-t)/1000)
   }
   const adapter=road(c,traffic),contact=contacts(ctx,c,traffic)
   gates(nav,c,adapter,fn=>ctx.onCleanup(fn))
   const qa=local?controls(ctx,c,nav,adapter):undefined
   if(qa)ctx.onCleanup(qa.stop)
   return {c,adapter,contact,qa,previous:structuredClone(c.phase)}
  })
  const [primary,secondary]=sites
  if(traffic){
   if(traffic.signals)throw Error('Duplicate signal authority')
   const signals:Pick<ReturnType<typeof road>,'permit'|'observe'>={
    permit:(...args)=>primary.adapter.permit(...args)??secondary.adapter.permit(...args),
    observe(drivers){for(const s of sites)s.adapter.observe(drivers)}
   }
   traffic.signals=signals
   ctx.onCleanup(()=>{if(traffic.signals===signals)traffic.signals=undefined})
  }
  const qa=primary.qa&&Object.assign(primary.qa,{west:secondary.qa})
  if(qa&&'__take' in window)ctx.onCleanup(registerCapture(owner,{
   prepare(){for(const s of sites){s.qa!.freezeActors();s.qa!.reset()}return qa.inspect()},
   async ready(){if(sites.some(s=>!s.c.ready))throw Error('Signal service unavailable')},
   observe:qa.inspect
  }))
  const binding:Binding={qa,contact(){for(const s of sites)if(!s.qa?.frozen)s.contact()},begin(interval,elapsed){
   if(!interval)return
   const {mode,dt,from,to}=interval
   for(const s of sites){
    if(s.qa?.frozen)continue
    s.c.projection(mode==='exercise'?{from,to}:undefined)
    if(mode==='pinned'&&dt)s.c.step(dt)
    s.c.activeTime(dt*1000)
    s.adapter.frame(dt?s.previous:undefined,elapsed)
    s.previous=structuredClone(s.c.phase)
   }
  }}
  bindings.set(ctx.city,binding)
  ctx.onCleanup(()=>bindings.delete(ctx.city))
  return {service:network(primary.c,secondary.c),save:():Save=>({version:1,cursor:clock.now().instant,transaction:clock.save().transaction,
   sites:sites.map(s=>s.c.save())}),teardown(){for(const s of sites)s.c.stop()}}
 }
} satisfies Thing
