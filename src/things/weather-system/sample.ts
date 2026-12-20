import type {Sky} from '../../weather.ts'
import type {Kind,Row} from './climate.ts'
import {hour,type Dry,type Plan,type Phase} from './plan.ts'
import {blend,cloudWeight,envelope,rate,smooth,stateAt} from './flow.ts'

const backgrounds={
  clear:[.04,45,30000],'few clouds':[.25,55,25000],broken:[.68,68,18000],
  overcast:[1,80,15000],haze:[.35,65,5000],fog:[.68,68,18000]
}
const targets:Record<Kind,[number,number]>={
  drizzle:[8000,1.1],rain:[4000,1.5],thunderstorm:[1500,2.5],'freezing rain':[3000,1.25],
  flurries:[3000,1.25],'steady snow':[1200,1.5],'blowing snow':[350,3]
}
const scaled=(r:Row,factor:number)=>[r.wind[0]*factor,r.wind[1]*factor] as const
function dry(d:Dry){
  const [cloud,humidityPct,visibilityM]=backgrounds[d.background]
  return {cloud,humidityPct,visibilityM,wind:d.row.wind,celsius:d.row.celsius,mist:d.background==='haze'?.2:0}
}
function mix(a:ReturnType<typeof dry>,b:ReturnType<typeof dry>,w:number){
  return {cloud:blend(a.cloud,b.cloud,w),humidityPct:blend(a.humidityPct,b.humidityPct,w),
    visibilityM:blend(a.visibilityM,b.visibilityM,w),celsius:blend(a.celsius,b.celsius,w),
    wind:[blend(a.wind[0],b.wind[0],w),blend(a.wind[1],b.wind[1],w)] as const,mist:blend(a.mist,b.mist,w)}
}
function target(p:Phase,row:Row){
  const [visibilityM,factor]=targets[p.kind],snow=p.family==='snow'
  const celsius=snow?Math.min(-1,row.celsius):p.kind==='freezing rain'?-1:Math.max(p.kind==='thunderstorm'?10:2,row.celsius)
  return {cloud:1,humidityPct:snow?90:95,visibilityM,celsius,wind:scaled(row,factor),mist:0}
}
function dryState(d:Plan,cloud:number,fog:number,front:number){
  if(front>=.5)return 'overcast'
  if(fog>=.5)return 'fog'
  if(d.background==='haze')return 'haze'
  return cloud<.125?'clear':cloud<.5?'few clouds':cloud<.875?'broken':'overcast'
}
export function active(d:Plan,t:number){
  return d.phases.find(p=>t>=p.start-hour&&t<p.retreatEnd)
}
function stage(p:Phase|undefined,t:number){
  return !p?'background':t<p.start?'approach':t<p.peakStart?'rise':t<p.peakEnd?'peak':t<p.end?'fall':'retreat'
}
export function sample(d:Plan,instant:number){
  let base=dry(d)
  if(instant<d.start+hour)base=mix(dry(d.previous),base,smooth((instant-d.start+hour)/(2*hour)))
  if(instant>d.end-hour)base=mix(base,dry(d.next),smooth((instant-d.end+hour)/(2*hour)))
  const fog=d.fogStart===null?0:smooth(Math.min(instant-d.fogStart,d.fogStart+5*hour-instant)/hour)
  if(fog)base=mix(base,{...base,cloud:1,humidityPct:100,wind:scaled(d.row,.25),visibilityM:150,mist:1},fog)
  const p=active(d,instant),front=p?cloudWeight(p,instant):0,e=p?envelope(p,instant):0
  const rateMmH=p?rate(p,instant):0
  let fields=base
  if(p){
    let peak=target(p,p.firstRow)
    if(p.midnight!==null)peak=mix(peak,target(p,p.lastRow),smooth((instant-p.midnight+hour)/(2*hour)))
    fields=mix(base,peak,instant<p.start?smooth(1+2*(instant-p.start)/hour):front)
    fields.cloud=blend(base.cloud,1,front)
    fields.visibilityM=blend(base.visibilityM,peak.visibilityM,e)
  }
  const state=p&&rateMmH>0?stateAt(p,instant):dryState(d,fields.cloud,fog,front)
  const snow=p?.family==='snow'&&rateMmH>0
  const precipitation=!rateMmH?'none':snow?'snow':state==='drizzle'?'drizzle':state==='freezing rain'?'freezingRain':'rain'
  const sky:Sky=snow?'Snow':rateMmH?'Rain':state==='fog'?'Fog':state==='clear'?'Clear':state==='overcast'?'Overcast':'Partly cloudy'
  const {cloud,humidityPct,visibilityM,wind,celsius}=fields
  return {date:d.date,instant,state,sky,phaseId:p?.id??null,stage:stage(p,instant),e,front,fog,cloud,wind,humidityPct,
    celsius,visibilityM,precipitation,rateMmH,newSnowCmH:snow?rateMmH:0,storm:state==='thunderstorm',
    gain:smooth(e/.1),dryMist:base.mist*(1-front)} as const
}
