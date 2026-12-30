import {skies,type Conditions,type Presentation,type Report,type Sky} from '../../weather.ts'
import type {GameClock} from '../game-clock/index.ts'

const limits={celsius:[-70,70],humidityPct:[0,100],cloud:[0,1],visibilityM:[0,200000],wetness:[0,1],
  snowDepthM:[0,20],ice:[0,1],light:[0,1],rateMmH:[0,1000],moonPhase:[0,1],windEast:[-25,25],windSouth:[-25,25]}
const types=['none','drizzle','rain','freezingRain','snow','icePellets','hail','mixed'] as const
type Kind=typeof types[number]
type Direction=readonly [number,number,number]
type Wind=readonly [number,number]
export type Pins=Partial<Record<keyof typeof limits,number>&{precipitation:Kind,wind:Wind,sun:Direction,moonDirection:Direction,storm:boolean,sky:Sky}>
export function requireValid(ok:unknown):asserts ok{if(!ok)throw RangeError('Invalid environment input')}
export function freeze<T>(x:T):Readonly<T>{
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){
    for(const child of Object.values(x))freeze(child)
    Object.freeze(x)
  }
  return x
}
export function validate(input:unknown):Pins{
  requireValid(input&&typeof input==='object'&&!Array.isArray(input)&&Object.getPrototypeOf(input)===Object.prototype)
  const out:Record<string,unknown>={}
  for(const [key,v] of Object.entries(input).sort(([a],[b])=>a.localeCompare(b))){
    if(Object.hasOwn(limits,key)){
      const [min,max]=limits[key as keyof typeof limits]
      requireValid(Number.isFinite(v)&&v>=min&&v<=max&&!(key==='moonPhase'&&v===1))
    }else if(key==='wind'||key==='sun'||key==='moonDirection'){
      requireValid(Array.isArray(v)&&v.length===(key==='wind'?2:3)&&Array.from(v).every(Number.isFinite))
      const n=Math.hypot(...v)
      requireValid(key==='wind'?n<=25:Math.abs(n-1)<=1e-6)
      out[key]=v.map(x=>key==='wind'?x:x/n)
      continue
    }else if(key==='storm')requireValid(typeof v==='boolean')
    else if(key==='sky')requireValid(skies.includes(v))
    else if(key==='precipitation')requireValid(types.includes(v))
    else throw RangeError('Unknown environment field '+key)
    out[key]=v
  }
  requireValid(!(out.wind&&('windEast' in out||'windSouth' in out)))
  requireValid(!(out.precipitation==='none'&&out.rateMmH))
  return freeze(out)
}
function kind(code:number,rate:number):Kind{
  if([51,53,55].includes(code))return 'drizzle'
  if([56,57,66,67].includes(code))return 'freezingRain'
  if([71,73,75,77,85,86].includes(code))return 'snow'
  if([96,99].includes(code))return 'hail'
  return code>=51||rate>0?'rain':'none'
}
export function resolve(raw:Conditions,time:ReturnType<GameClock['at']>,report:Report|null|undefined,manual:boolean,cached:boolean,p:Pins,presentation?:Presentation,pinnedSky=false,pins=p){
  const r=manual?null:report
  const source=manual?'manual':r?cached?'cached':'report':'offline'
  const i=skies.indexOf(raw.sky)
  const rateMmH=p.rateMmH??(p.precipitation==='none'?0:r?.rate??(i>=4?3.6792175370199374:0))
  const precipitation=p.precipitation??(r?kind(r.code,rateMmH):i===5?'snow':i===4||rateMmH?'rain':'none')
  const strength=precipitation==='none'?0:Math.min(1,Math.max(.27,.204+.342*Math.sqrt(rateMmH)))
  const gain=presentation?.gain??1,flakes=precipitation==='snow'||precipitation==='icePellets'
  const snow=flakes?strength*gain:0,rain=flakes?0:strength*gain
  const selection=p.sky??raw.sky
  const sky=flakes?'Snow':strength?'Rain':selection==='Rain'||selection==='Snow'?'Overcast':selection
  const dry=presentation&&!pinnedSky?presentation.dryMist:sky==='Fog'?1:0
  const mist=Math.max(dry,snow*.42+rain*.26)
  const wind:Wind=p.wind??[p.windEast??raw.windX,p.windSouth??raw.windZ]
  requireValid(Math.hypot(...wind)<=25+1e-12)
  const sun:Direction=p.sun??[raw.east,raw.up,raw.south]
  const altitude=Math.asin(Math.max(-1,Math.min(1,sun[1])))*180/Math.PI
  const moonDirection:Direction=p.moonDirection??[raw.lunar.x,raw.lunar.y,raw.lunar.z]
  const moonPhase=p.moonPhase??raw.moon
  const origins:Record<string,string>={},estimates:string[]=[]
  function optional(key:'humidityPct'|'visibilityM'|'snowDepthM',fallback:number){
    const measured=r?.[key]
    if(p[key]!==undefined)return p[key]
    if(measured!==undefined&&Number.isFinite(measured)&&measured>=0&&measured<=limits[key][1])return measured
    estimates.push(key)
    return fallback
  }
  const physical={sky:sky as Sky,precipitation,rateMmH,wind,sun,moonDirection,moonPhase,
    cloud:p.cloud??(sky==='Fog'?1:Math.max(strength?.83:0,r?r.cloud/100:raw.cloud)),
    storm:p.storm??raw.storm,celsius:p.celsius??raw.celsius,
    humidityPct:optional('humidityPct',[45,55,75,100,95,85][i]),
    visibilityM:optional('visibilityM',[30000,25000,15000,150,4000,1200][i]),
    wetness:p.wetness??(rain&&precipitation!=='hail'?gain*Math.min(1,.24+strength):0),
    snowDepthM:optional('snowDepthM',snow?.05*gain*Math.min(1,.14+strength):0),
    ice:p.ice??(precipitation==='freezingRain'?1:0),light:p.light??Math.max(0,Math.min(1,(altitude+6)/16))}
  for(const key of Object.keys(physical)){
    const pinned=Object.hasOwn(p,key)||key==='wind'&&(p.windEast!==undefined||p.windSouth!==undefined)
    if(pinned)origins[key]='pin'
    else if(key==='sun'||key==='moonDirection'||key==='moonPhase')origins[key]='clock'
    // Only the optional readings can already be in the estimates list.
    else if((key==='humidityPct'||key==='visibilityM'||key==='snowDepthM')&&estimates.includes(key))
      origins[key]=r?'preset':source
    else{
      origins[key]=source
      if(!r||key==='wetness'||key==='ice'||key==='light')estimates.push(key)
    }
  }
  for(const key of ['instant','date','season','offset'])origins[key]='clock'
  origins.altitude=origins.sun
  origins.rain=origins.snow=origins.mist=origins.precipitation==='pin'||origins.rateMmH==='pin'?'pin':source
  const {date,season,instant,offset}=time
  const reading={...physical,instant,date,season,offset,altitude,mist,rain,snow,source,origins,estimates,
    reportTime:r?.time??null,saturated:r?.saturated===true,exposure:'open',surface:null as string|null}
  const conditions:Conditions={...raw,...(presentation?{presentation}:{}),sky,cloud:physical.cloud,storm:physical.storm,celsius:physical.celsius,
    rain,snow,mist,wetness:physical.wetness,snowDepthM:physical.snowDepthM,windX:wind[0],windZ:wind[1],
    altitude,east:sun[0],up:sun[1],south:sun[2],moon:moonPhase,
    lunar:{...raw.lunar,x:moonDirection[0],y:moonDirection[1],z:moonDirection[2],phase:moonPhase},reported:!!r&&!presentation&&!Object.keys(pins).length}
  return {reading,conditions}
}
export type Environment=Readonly<ReturnType<typeof resolve>['reading']&{revision:number}>
export type GroundAir=Pick<Environment,'sun'|'altitude'|'wind'>
export type EnvironmentState=ReturnType<typeof import('./service.ts').createEnvironment>
