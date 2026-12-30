import {random} from '../../geo.ts'
import {day,freeze,iso,max} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'

export type AnchorReader=(standardDate:string)=>{
  low:{date:string,deltaC:number},high:{date:string,deltaC:number}
}
export type Departures=readonly [march:number,september:number]
export type DatePair=readonly [month:number,date:number]
export const knot=(year:number,[m,d]:DatePair,shift:number)=>Date.UTC(year,m-1,d)/day+.5+shift

const windows:Partial<Record<3|9,{year:number,dates:string[]}>>={}
function mean(year:number,month:3|9,reader?:AnchorReader,override?:number){
  if(override!==undefined)return {mean:override,source:'fixture' as const}
  if(reader){
    // Only a complete set of standard dates can replace the inferred window.
    try{
      let period=windows[month]
      if(!period||period.year!==year)windows[month]=period={year,dates:[]}
      let sum=0
      for(let d=1;d<=14;d++){
        const date=period.dates[d-1]??=iso(Date.UTC(year,month-1,d)/day)
        const {low,high}=reader(date)
        if(low.date!==date||high.date!==date||![low.deltaC,high.deltaC].every(Number.isFinite))
          throw RangeError('Invalid temperature anchor')
        sum+=low.deltaC+high.deltaC
      }
      if(Number.isFinite(sum))return {mean:sum/28,source:'temperature-and-comfort' as const}
    }catch{/* Use all seven local spells even if only one station date failed. */}
  }
  let sum=0
  for(let block=0;block<7;block++){
    const r=random(10000*year+100*month+block)()
    sum+=r<.25?-2:r<.75?0:2
  }
  return {mean:sum/7,source:'inferred' as const}
}

function offset(m:number){
  return Math.sign(m)*Math.min(4,Math.floor(2*Math.abs(m)+.5))||0
}

export function annual(year:number,reader?:AnchorReader,override?:Departures){
  const march=mean(year,3,reader,override?.[0]),september=mean(year,9,reader,override?.[1])
  return freeze({march,september,spring:offset(-march.mean),autumn:offset(september.mean),
    inferred:march.source==='inferred'||september.source==='inferred'})
}

export type Annual=ReturnType<typeof annual>
export type Snapshot=ReturnType<ReturnType<typeof projection>>

// Cache the two local midnights, not a fixed number of seconds per date.
// Historical probes use the same coordinate system without moving the clock.
export function projection(clock:Pick<GameClock,'at'|'resolve'>,shifts:(year:number)=>Annual){
  let lastKey:number|undefined,start=0,end=0
  return (instant:number,revision:number)=>{
    const {year,month,day,date,dayKey,dayOfYear,season,offset,fold}=clock.at(instant)
    if(dayKey!==lastKey){
      start=clock.resolve(date,0)[0]
      end=date==='9999-12-31'?max+1:clock.resolve(iso(dayKey+1),0)[0]
      lastKey=dayKey
    }
    const position=dayKey+(instant-start)/(end-start)
    return Object.freeze({instant,revision,year,month,day,date,dayKey,dayOfYear,season,offset,fold,
      position,dayMs:end-start,...shifts(year)})
  }
}
