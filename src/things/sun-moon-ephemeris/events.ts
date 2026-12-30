import type {GameClock} from '../game-clock/index.ts'
import {day,iso,key,max} from '../game-clock/calendar.ts'
import {altitude,azimuth,lunarRadius,moonPosition,rad,solarEstimate,sunDirection} from './orbits.ts'

type Residual=(t:number)=>number
export type Crossing=Readonly<{instant:number,date:string,minute:number,offset:number,fold:number,azimuth:number|null}>
type Root={instant:number,rising:boolean}

// At exact equality assign the sample to the outgoing side. A touch then
// has the same sign on both sides and produces no event.
function above(residual:Residual,t:number){
  const value=residual(t)
  return value===0?residual(t+1)>0:value>0
}
function refine(residual:Residual,lo:number,hi:number,rising:boolean){
  while(hi-lo>1){
    const mid=lo+Math.floor((hi-lo)/2)
    if(above(residual,mid)===rising)hi=mid
    else lo=mid
  }
  return hi
}

// Evaluate the continuous model (never the civil clock) outside the day.
// The one-ms initial bracket also catches a root rounded up to midnight.
export function crossings(start:number,end:number,residual:Residual){
  const roots:Root[]=[]
  let lo=start-1,positive=above(residual,lo),since=start,aboveMs=0
  for(let hi=start;;hi=Math.min(end,hi+1800000)){
    const next=above(residual,hi)
    if(next!==positive){
      const instant=refine(residual,lo,hi,next)
      if(instant===end)break
      if(positive)aboveMs+=instant-since
      since=instant
      roots.push({instant,rising:next})
    }
    positive=next
    if(hi===end)break
    lo=hi
  }
  if(positive)aboveMs+=end-since
  return {roots,aboveMs}
}

// The moving observer needs just two solar roots. Check the sides of
// the estimated millisecond before falling back to a full solar scan.
export function solarMinutes(clock:GameClock,date:string,latitude:number,longitude:number){
  const midnight=key(date)*day,lat=latitude*rad
  const residual=(t:number)=>altitude(sunDirection(t,lat,longitude)[1])+50/60
  function minute(side:-1|1){
    const estimate=midnight+solarEstimate(midnight,lat,longitude,side,-50/60)*60000
    const lo=Math.floor(estimate)-1,hi=lo+3,rising=side<0
    if(above(residual,lo)!==rising&&above(residual,hi)===rising){
      const result=clock.at(refine(residual,lo,hi,rising))
      if(result.date===date)return result.minute
    }
    const start=clock.resolve(date,0,0,0)[0]
    const end=date==='9999-12-31'?max+1:clock.resolve(iso(key(date)+1),0,0,0)[0]
    return clock.at(crossings(start,end,residual).roots.find(r=>r.rising===rising)!.instant).minute
  }
  return {sunrise:minute(-1),sunset:minute(1)}
}

export function events(clock:GameClock,date:string,latitude:number,longitude:number){
  const start=clock.resolve(date,0,0,0)[0]
  const end=date==='9999-12-31'?max+1:clock.resolve(iso(key(date)+1),0,0,0)[0]
  const lat=latitude*rad
  const sun=(t:number)=>sunDirection(t,lat,longitude)
  const moon=(t:number)=>moonPosition(t,lat,longitude)
  const solar=crossings(start,end,t=>altitude(sun(t)[1])+50/60)
  const civil=crossings(start,end,t=>altitude(sun(t)[1])+6)
  const lunar=crossings(start,end,t=>{
    const {direction,distance}=moon(t)
    return altitude(direction[1])+34/60+lunarRadius(distance)
  })
  function entries(roots:Root[],direction:typeof sun):{rise:readonly Crossing[],set:readonly Crossing[]}{
    const rise:Crossing[]=[],set:Crossing[]=[]
    for(const {instant,rising} of roots){
      const {date,minute,offset,fold}=clock.at(instant)
      const entry={instant,date,minute,offset,fold,azimuth:azimuth(direction(instant))}
      if(rising)rise.push(entry)
      else set.push(entry)
    }
    return {rise,set}
  }
  const {rise:sunrise,set:sunset}=entries(solar.roots,sun)
  const {rise:civilDawn,set:civilDusk}=entries(civil.roots,sun)
  const {rise:moonrise,set:moonset}=entries(lunar.roots,t=>moon(t).direction)
  return {start,end,daylightMs:solar.aboveMs,sunrise,sunset,civilDawn,civilDusk,moonrise,moonset}
}
