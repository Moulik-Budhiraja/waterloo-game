import {freeze,iso,key,max} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {background,classify,draw,liquidKind,multiplier,rows,snowKind,unsigned,validateClimate,type Kind,type Row} from './climate.ts'

export const hour=3600000
export const first=key('2000-01-01'),last=key('9999-12-31')
export type Draw=(dayKey:number,stream:number)=>number
export type Phase=Readonly<{
  id:string,kind:Kind,family:'snow'|'liquid',amountMm:number,start:number,peakStart:number,peakEnd:number,end:number,
  retreatEnd:number,firstRow:Row,lastRow:Row,midnight:number|null,firstMm:number,lastMm:number
}>
function phase(seed:number,date:string,row:Row,family:Phase['family'],kind:Kind,amountMm:number,start:number):Phase{
  return {id:[1,seed,date,family].join('/'),kind,family,amountMm,start,peakStart:start+hour,
    peakEnd:start+3*hour,end:start+4*hour,retreatEnd:start+5*hour,firstRow:row,lastRow:row,
    midnight:null,firstMm:amountMm,lastMm:0}
}
function join(a:Phase,b:Phase,midnight:number):Phase{
  return {...a,start:midnight-4*hour,peakStart:midnight-3*hour,peakEnd:midnight+3*hour,
    end:midnight+4*hour,retreatEnd:midnight+5*hour,midnight,lastMm:b.amountMm,lastRow:b.firstRow}
}
function mass(day:number,get:Draw){
  let winner=day-1
  for(const k of [day,day+1])if(get(k,0)<get(winner,0))winner=k
  return winner
}
function sky(dayKey:number,get:Draw){
  const date=iso(dayKey),month=Number(date.slice(5,7)),row=rows[month-1]
  const days=new Date(Date.UTC(Number(date.slice(0,4)),month,0)).getUTCDate()
  const airMassId=mass(dayKey,get)
  return {date,dayKey,airMassId,days,row,background:background(row,days,get(airMassId,2))} as const
}
type Calendar=Pick<GameClock,'at'|'boundary'>
function original(clock:Calendar,seed:number,k:number,get:Draw){
  const base=sky(k,get),{date,days,row,airMassId}=base
  const start=clock.boundary(date,0),end=k===last?max+1:clock.boundary(iso(k+1),0)
  const length=(end-start)/hour
  if(![23,24,25].includes(length))throw RangeError('Invalid Toronto date length')
  const u=get(airMassId,1),{snow,liquid}=classify(row,days,u)
  const phases:Phase[]=[]
  const both=snow&&liquid,earlySnow=both&&get(k,10)<.5
  const early=start+(1+Math.floor(get(k,8)*(both?6:length-5)))*hour
  const late=end-(10-Math.floor(get(k,9)*6))*hour
  if(snow){
    const m=multiplier(get(k,3))
    phases.push(phase(seed,date,row,'snow',snowKind(row,m,get(k,5)),row.snowCm/row.snowDays*m,both&&!earlySnow?late:early))
  }
  if(liquid){
    const m=multiplier(get(k,4))
    phases.push(phase(seed,date,row,'liquid',liquidKind(row,m,get(k,6),get(k,7)),
      (row.waterMm-row.snowCm)/row.liquidDays*m,earlySnow?late:early))
  }
  phases.sort((a,b)=>a.start-b.start)
  const fogStart=base.background==='fog'?clock.boundary(date,240):null
  return {...base,start,end,phases,fogStart,u}
}
function joins(k:number,get:Draw){
  if(k<first||k>=last)return false
  const u=get(k,11)
  return u<.35&&u<get(k-1,11)&&u<get(k+1,11)
}
export function makePlan(clock:Calendar,seed:number,k:number,get:Draw){
  const day=original(clock,seed,k,get),p=day.phases[0]
  if(day.phases.length===1&&['rain','drizzle','flurries','steady snow'].includes(p.kind)){
    const next=joins(k,get)?k+1:joins(k-1,get)?k-1:null
    if(next!==null){
      const other=original(clock,seed,next,get),q=other.phases[0]
      if(other.phases.length===1&&q.kind===p.kind){
        const shared=k<next?join(p,q,day.end):join(q,p,day.start)
        day.phases[0]={...shared,amountMm:p.amountMm}
      }
    }
  }
  // Only dry targets are needed for the adjacent dates. Never recursively join plans.
  return freeze({...day,previous:sky(Math.max(first,k-1),get),next:sky(Math.min(last,k+1),get)})
}
export type Plan=ReturnType<typeof makePlan>
export type Dry=Plan['previous']

export function plans(clock:Calendar,seed:number,fixture?:Draw){
  unsigned(seed)
  validateClimate()
  const get:Draw=fixture??((k,i)=>draw(seed,k,i))
  const cache=new Map<number,Plan>()
  let builds=0
  function forKey(k:number){
    const old=cache.get(k)
    const plan=old??makePlan(clock,seed,k,get)
    if(!old)builds++
    cache.delete(k)
    cache.set(k,plan)
    if(cache.size>10)cache.delete(cache.keys().next().value!)
    return plan
  }
  return {forKey,plan:(date:string)=>forKey(key(date)),clear:()=>cache.clear(),
    stats:()=>({builds,cached:cache.size})}
}
