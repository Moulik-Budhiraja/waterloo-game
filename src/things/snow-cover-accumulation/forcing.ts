import {waterlooSun} from '../../weather.ts'
import type {Environment} from '../environment-state/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import {patch} from '../temperature-and-comfort/air.ts'
import type {GameClock} from '../game-clock/index.ts'
import {min,iso} from '../game-clock/calendar.ts'
import {Budget,hour,range,type Source} from './index.ts'

type Snapshot=ReturnType<WeatherSystem['snapshotOverrides']>
export function weatherSource(weather:WeatherSystem,comfort:Comfort,s:Snapshot):Source{
  return (from,limit)=>{
    const natural=weather.at(from)
    const to=s.simulated?Math.min(limit,natural.nextBoundary??limit):limit
    const air=weather.effectiveAt(from,s)
    const totals=weather.effectiveTotals(from,to,s)
    const fall=air.precipitation==='icePellets'?totals.waterMm:totals.newSnowCm
    const celsius=comfort.derive({...air,...patch(air,comfort.curve(from),null)}).celsius
    return {from,to,fall,celsius,date:air.date,sun:air.sun,cloud:air.cloud,revision:s.revision,
      phase:s.simulated&&!s.pins.precipitation?natural.phaseId:'override/'+s.revision}
  }
}
// The same physics for the seasons before this world existed, without
// building thousands of complete environment readings at startup.
const provided={celsius:'provider',humidityPct:'provider',precipitation:'provider',sky:'provider'}
export function naturalSource(clock:GameClock,weather:WeatherSystem,comfort:Comfort):Source{
  const source:Source=(from,limit)=>{
    const r=weather.at(from),{date,cloud,phaseId:phase,sky,precipitation}=r
    const to=Math.min(limit,r.nextBoundary??limit)
    const air={source:'offline',instant:from,sky,precipitation,origins:provided} as unknown as Environment
    const celsius=patch(air,comfort.curve(from),null).celsius!
    const sun=celsius>0?waterlooSun(from):null
    return {from,to,date,cloud,phase,celsius,revision:0,fall:phase?weather.totals(from,to).newSnowCm:0,
      sun:sun?[sun.east,sun.up,sun.south]:[0,0,0]}
  }
  // Nothing accumulates before the next planned snow. Skip there at once.
  source.quiet=(from,to)=>{
    for(let day=clock.at(from).dayKey;;day++){
      const plan=weather.plan(iso(day))
      for(const p of plan.phases)if(p.family==='snow'&&p.end>from)return Math.min(to,Math.max(from,p.start))
      if(plan.end>=to)return to
    }
  }
  return source
}
export function naturalHistory(clock:GameClock,weather:WeatherSystem,comfort:Comfort){
  const {instant,month,year}=clock.now()
  const october=year-Number(month<10)
  const b=new Budget(october<2000?min:clock.boundary(october+'-10-01',0))
  b.restore(instant,naturalSource(clock,weather,comfort))
  return b
}
export type Forcing={rateMmH:number,celsius:number,cloud:number,sun:readonly number[],precipitation:string,phase:string}
export function constant(clock:Pick<GameClock,'at'>,input:Forcing,revision:number):Source{
  const {rateMmH,celsius,cloud,sun,precipitation,phase}=input
  range(rateMmH,1000);range(celsius,70,-70);range(cloud,1)
  if(sun.length!==3||!sun.every(x=>Number.isFinite(x)&&Math.abs(x)<=1))throw RangeError('Invalid sun')
  return (from,to)=>({from,to,celsius,cloud,sun,phase,revision,date:clock.at(from).date,
    fall:['snow','icePellets'].includes(precipitation)?rateMmH*(to-from)/hour:0})
}
