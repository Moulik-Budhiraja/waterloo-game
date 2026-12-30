import {outlook,waterlooSun,type Sky} from '../../weather.ts'
import {resolve,type Environment,type EnvironmentState,type Pins} from '../environment-state/index.ts'
import {merge,slots} from '../environment-state/local.ts'
import {freeze,integer,max} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {boundaries} from './boundaries.ts'
import {integrate} from './flow.ts'
import {hour,plans,type Draw,type Plan} from './plan.ts'
import {active,sample} from './sample.ts'

export type {Plan,Phase} from './plan.ts'
export type Reading=Readonly<ReturnType<typeof sample>&{nextBoundary:number|null}>
export type Pair=Readonly<{natural:Reading,effective:Environment,revision:number,source:string,overridden:boolean}>
type City=Pick<EnvironmentState,'current'|'subscribe'|'trace'>
export function physical({sky,celsius,humidityPct,wind,precipitation,rateMmH,cloud,visibilityM,storm}:Reading){
  return {sky,celsius,humidityPct,wind,precipitation,rateMmH,cloud,visibilityM,storm}
}
type Options={fixture?:Draw,reset?: (fn:(seed?:number,fixture?:Draw)=>void)=>void,manual?:()=>Sky|undefined,durability?:()=>string}
const amounts=(waterMm=0,snow=false,ice=false)=>({
  waterMm,liquidMm:snow?0:waterMm,freezingLiquidMm:ice?waterMm:0,newSnowCm:snow?waterMm:0
})
export function createWeather(clock:GameClock,env:City,seed:number,options:Options={}){
  let dates=plans(clock,seed,options.fixture)
  const schedules=new WeakMap<Plan,readonly number[]>()
  let selection:ReturnType<typeof overrides>|undefined
  const listeners=new Map<string,(pair:Pair)=>void>()
  let stopped=false,cached:Pair|undefined,notifications=0
  function live(){
    if(stopped)throw new DOMException('Weather stopped','AbortError')
  }
  options.reset?.((testSeed=seed,fixture=options.fixture)=>{
    live()
    dates=plans(clock,testSeed,fixture)
    cached=selection=undefined
  })
  function plan(date:string){live();return dates.plan(date)}
  function schedule(d:Plan){
    let keys=schedules.get(d)
    if(!keys){keys=boundaries(d);schedules.set(d,keys)}
    return keys
  }
  function at(t:number):Reading{
    live()
    const d=dates.forKey(clock.at(integer(t)).dayKey)
    const nextBoundary=schedule(d).find(b=>b>t&&b<=max)??null
    return freeze({...sample(d,t),nextBoundary})
  }
  function interval(from:number,through:number){
    live()
    integer(through,integer(from),max)
  }
  function between(from:number,through:number){
    interval(from,through)
    return scan(from,through)
  }
  function* scan(from:number,through:number){
    let t=from
    while(t<through){
      live()
      const d=dates.forKey(clock.at(t).dayKey)
      for(const key of schedule(d)){
        if(key<=t)continue
        const end=Math.min(key,through),p=active(d,t)
        if(p){
          const totals=amounts(integrate(p,t,end),p.family==='snow',p.kind==='freezing rain')
          yield freeze({type:'segment' as const,from:t,through:end,phase:p,...sample(d,t),...totals})
          live()
        }
        if(end===key){
          const before=sample(d,end-1),after=at(end)
          yield freeze({type:'boundary' as const,...after,changed:before.state!==after.state,previousState:before.state})
          live()
        }
        t=end
        if(t===through)return
      }
    }
  }
  function totals(from:number,through:number){
    const sum=amounts()
    for(const part of between(from,through))if(part.type==='segment'){
      sum.waterMm+=part.waterMm
      sum.liquidMm+=part.liquidMm
      sum.freezingLiquidMm+=part.freezingLiquidMm
      sum.newSnowCm+=part.newSnowCm
    }
    return freeze(sum)
  }
  function current():Pair{
    live()
    const effective=env.current(),{revision,instant,origins}=effective
    if(cached&&cached.revision===revision&&cached.natural.instant===instant)return cached
    const pinned=Object.values(origins).includes('pin')
    const source=pinned?'pin':origins.precipitation==='provider'?'provider':effective.source
    return cached=freeze({natural:at(instant),effective,revision,source,overridden:pinned||effective.source==='manual'})
  }
  // The environment still owns the sky. Snapshot its input selection, never
  // the simulated label hidden by a manual choice or a capture pin.
  function overrides(){
    const {current:s,input,pins,simulated}=env.trace()
    const manual=s.source==='manual'?options.manual?.()??s.sky:undefined
    const fields=slots['weather-system'].filter(k=>s.origins[k]==='provider')
    const provider:Pins=Object.fromEntries(fields.map(k=>[k,s[k as keyof Environment]]))
    return freeze({manual,input,pins,simulated,cached:s.source==='cached',revision:s.revision,provider})
  }
  function snapshotOverrides(){
    live()
    if(!selection||selection.revision!==env.current().revision)selection=overrides()
    return selection
  }
  type Snapshot=ReturnType<typeof snapshotOverrides>
  function effectiveAt(t:number,s:Snapshot){
    live()
    const time=clock.at(integer(t))
    const raw=outlook(waterlooSun(t),s.input,s.manual)
    const r=s.simulated?at(t):undefined
    const provider=r?physical(r):s.provider
    const {reading}=resolve(raw,time,s.input,!!s.manual,s.cached,merge(provider,s.pins),
      !s.pins.precipitation&&s.pins.rateMmH===undefined?r:undefined,s.pins.sky!==undefined)
    for(const k of Object.keys(provider))if(!Object.hasOwn(s.pins,k))reading.origins[k]='provider'
    if(provider.precipitation!==undefined&&!s.pins.precipitation&&s.pins.rateMmH===undefined){
      reading.origins.rain=reading.origins.snow=reading.origins.mist='provider'
    }
    return freeze({...reading,revision:s.revision})
  }
  function effectiveTotals(from:number,through:number,s:Snapshot){
    interval(from,through)
    const {precipitation:kind,rateMmH:rate}=s.pins
    if(s.simulated&&rate===undefined){
      if(!kind)return totals(from,through)
      return freeze(amounts(kind==='none'?0:totals(from,through).waterMm,kind==='snow',kind==='freezingRain'))
    }
    const r=effectiveAt(from,s)
    const water=r.rateMmH*((through-from)/hour)
    if(!s.simulated||kind||!water)return freeze(amounts(water,r.precipitation==='snow',r.precipitation==='freezingRain'))
    // Rate alone replaces the curve but preserves the instantaneous family.
    let snow=0,ice=0
    for(const part of between(from,through))if(part.type==='segment'){
      const mm=r.rateMmH*(part.through-part.from)/hour
      if(part.precipitation==='snow')snow+=mm
      if(part.precipitation==='freezingRain')ice+=mm
    }
    return freeze({waterMm:water,liquidMm:water-snow,freezingLiquidMm:ice,newSnowCm:snow})
  }
  function forecast(){
    const {simulated,pins}=snapshotOverrides()
    const fixed=simulated?pins.storm:env.current().storm
    return freeze({
      at(t:number){live();return fixed??at(t).storm},
      next(after:number,through:number){
        live()
        if(fixed!==undefined)return null
        // The city participant is polled again at every Toronto midnight.
        for(const p of plan(clock.at(after).date).phases)if(p.kind==='thunderstorm'){
          for(const edge of [p.peakStart,p.peakEnd])if(edge>after&&edge<=through)return edge
        }
        return null
      }
    })
  }
  function subscribe(owner:string,fn:(pair:Pair)=>void){
    live()
    if(typeof owner!=='string'||!owner.trim()||listeners.has(owner)||typeof fn!=='function')throw RangeError('Invalid weather subscriber')
    const deliver=(pair:Pair)=>fn(pair)
    listeners.set(owner,deliver)
    return ()=>{if(listeners.get(owner)===deliver)listeners.delete(owner)}
  }
  const off=env.subscribe('weather-system',()=>{
    if(stopped)return
    cached=selection=undefined
    // Most publications have no readers yet. Do no generation work in that case.
    if(!listeners.size)return
    const pair=current()
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn){
      notifications++
      try{fn(pair)}catch{/* A failed observer cannot suppress other deliveries. */}
    }
  })
  let unclock:()=>void
  try{
    unclock=clock.subscribe('weather-system',event=>{
      if(!('kind' in event))selection=undefined
    })
  }catch(error){off();throw error}
  function stop(){
    if(stopped)return
    stopped=true
    unclock();off();listeners.clear();dates.clear();cached=selection=undefined
  }
  return {plan,at,between,totals,current,subscribe,effectiveAt,effectiveTotals,snapshotOverrides,forecast,stop,
    durability(){live();return options.durability?.()??'session'},
    stats(){live();return {...dates.stats(),notifications,listeners:listeners.size}},
    save(){live();return {seed,model:1 as const}}}
}
export type WeatherSystem=ReturnType<typeof createWeather>
