import type {WeatherSystem} from '../weather-system/index.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import {patch} from '../temperature-and-comfort/air.ts'
import type {GameClock} from '../game-clock/index.ts'
import {min} from '../game-clock/calendar.ts'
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
export function naturalHistory(clock:GameClock,weather:WeatherSystem,comfort:Comfort){
  const {instant,month,year}=clock.now()
  const october=year-Number(month<10)
  const start=october<2000?min:clock.boundary(october+'-10-01',0)
  const b=new Budget(start)
  const source=weatherSource(weather,comfort,{manual:undefined,input:null,pins:{},simulated:true,
    cached:false,revision:0,provider:{}})
  b.advance(instant,source)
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
