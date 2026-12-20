import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {navigationTraffic} from '../navigation/thing.ts'
import type {Navigation} from '../navigation/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {bridge} from '../game-clock/thing.ts'
import {links} from '../game-clock/live.ts'
import {trainBridge} from './trains.ts'
import {fleetGate,fleetGates} from './fleet.ts'
import {caroline,columbia} from './layout.ts'
import {compile,owner,installed} from './plan.ts'
import {Controller} from './index.ts'
import {network} from './network.ts'
import {contacts,gates,road} from './adapters.ts'
import {controls} from './qa.ts'
import {accepts,type Save} from './storage.ts'
import {advance} from './fixed.ts'

type Interval=ReturnType<NonNullable<ReturnType<typeof bridge>>['begin']>
type Binding={begin(interval:Interval,elapsed:number):void,contact:(mounted:boolean)=>void,qa?:ReturnType<typeof controls>}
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
  const sites=installed.map((id,i)=>{
   const plan=compile(ctx.plan.data,id)
   const c=new Controller(plan,now.instant,0,ctx.gfx.junctionLens.value,++generation,()=>nav.invalidateForecasts())
   ctx.onCleanup(()=>c.stop())
   const previous=saved?.sites[i]
   const resume=!!(saved&&previous&&(previous.revision===plan.revision||i<2&&previous.revision===2)&&saved.cursor<=now.instant)
   if(resume)c.restore({...previous,revision:plan.revision})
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
  const [primary,secondary,...others]=sites
  const find=(id:string)=>sites.find(s=>s.c.plan.site===id)!
  const transit=links.get(ctx.city)?.transit
  const service=network(primary.c,secondary.c,...others.map(s=>s.c))
  if(transit){
   const bridge=trainBridge(transit,sites.map(s=>s.c),()=>clock.now().dayKey,()=>!!find(caroline).qa?.frozen)
   transit.priority=bridge
   ctx.onCleanup(()=>{if(transit.priority===bridge)transit.priority=undefined})
   for(const s of sites){
    const crossing=s.c.plan.rail
    if(crossing===null)continue
    for(const [lane,d] of (ctx.plan.data.drives??[]).entries())for(const [index,[,group,id]] of d.stops.entries()){
     if(group===-2&&id===crossing)ctx.onCleanup(nav.registerGate(owner,'stop:'+lane+':'+index,
      ()=>({walk:!transit.closed(id),conflict:s.c.railClosed(),exit:true,denied:false,available:true})))
    }
   }
  }
  fleetGates.set(ctx.physics,fleetGate(find(columbia).c))
  ctx.onCleanup(()=>fleetGates.delete(ctx.physics))
  if(traffic){
   if(traffic.signals)throw Error('Duplicate signal authority')
   const byBar=new Map(sites.flatMap(s=>s.c.plan.stops.map(([lane,i])=>[lane+':'+i,s.adapter] as const)))
   const signals:Pick<ReturnType<typeof road>,'permit'|'observe'>={
    permit:(d,i,gap,time)=>byBar.get(d.lane.index+':'+i)?.permit(d,i,gap,time),
    observe(drivers){for(const s of sites)s.adapter.observe(drivers)}
   }
   traffic.signals=signals
   ctx.onCleanup(()=>{if(traffic.signals===signals)traffic.signals=undefined})
  }
  const qa=primary.qa&&Object.assign(primary.qa,{west:secondary.qa,caroline:find(caroline).qa,
   audit:()=>sites.map(({c})=>({site:c.plan.site,alias:c.plan.alias,heads:c.plan.heads,roads:c.plan.roads,walks:c.plan.walks})),
   all:sites.map(s=>s.qa)})
  if(qa&&'__take' in window)ctx.onCleanup(registerCapture(owner,{
   prepare(){for(const s of sites){s.qa!.freezeActors();s.qa!.reset()}return qa.inspect()},
   async ready(){if(sites.some(s=>!s.c.ready))throw Error('Signal service unavailable')},
   observe:qa.inspect
  }))
  const binding:Binding={qa,contact(mounted){for(const s of sites)if(!s.qa?.frozen)s.contact(mounted)},begin(interval,elapsed){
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
  return {service,save:():Save=>({version:1,cursor:clock.now().instant,transaction:clock.save().transaction,
   sites:sites.map(s=>s.c.save())}),teardown(){for(const s of sites)s.c.stop()}}
 }
} satisfies Thing
