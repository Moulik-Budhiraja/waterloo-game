import type {Scene} from '../perception/senses.ts'
import {freeze,requireValid,validate,type Pins,type Environment} from './index.ts'

export type Enclosure={exposure:'open'|'covered'|'inside',clearSky?:boolean}
export type Point={x:number,y:number,z:number,surface?:string,enclosure?:Enclosure}
export type Site={surface?:string,exposure:Enclosure['exposure']|'unknown',clearSky?:boolean,light?:number,shadow?:boolean}
export type Correction={surface:string,values:Pick<Pins,'wetness'|'ice'|'snowDepthM'>|null}
export type Row=Correction&{owner:string,values:NonNullable<Correction['values']>}
export const validId=(id:unknown):id is string=>typeof id==='string'&&!!id.trim()
export function ground(x:number,z:number){
  const i=Math.floor(2*x),j=Math.floor(2*z)
  requireValid(Number.isSafeInteger(i)&&Number.isSafeInteger(j))
  return 'ground/'+i+'/'+j
}
export function point(p:Point){
  requireValid(p&&[p.x,p.y,p.z].every(Number.isFinite)&&(p.surface===undefined||validId(p.surface)))
  const e=p.enclosure
  if(e!==undefined)requireValid(e&&Object.keys(e).every(k=>k==='exposure'||k==='clearSky')&&['open','covered','inside'].includes(e.exposure)&&(e.clearSky===undefined||typeof e.clearSky==='boolean'))
  return freeze({x:p.x,y:p.y,z:p.z,...(p.surface?{surface:p.surface}:{}),...(e?{enclosure:{...e}}:{})})
}
export function compare(a:Row,b:Row){
  const cmp=(a:string,b:string)=>a===b?0:a<b?-1:1
  return cmp(a.surface,b.surface)||cmp(a.owner,b.owner)
}
export function accepts(data:unknown){
  try{
    const d=data as {changes:Row[]}
    requireValid(d&&Object.keys(d).length===1&&Array.isArray(d.changes))
    let prior:Row|undefined,fields=new Set<string>()
    for(const r of d.changes){
      requireValid(Object.keys(r).length===3&&validId(r.surface)&&validId(r.owner)&&(!prior||compare(prior,r)<0))
      if(prior?.surface!==r.surface)fields=new Set()
      const keys=Object.keys(validate(r.values))
      requireValid(keys.length&&keys.every(k=>['wetness','ice','snowDepthM'].includes(k)&&!fields.has(k)))
      keys.forEach(k=>fields.add(k))
      prior=r
    }
    return true
  }catch{return false}
}
export function merge(...layers:Pins[]){
  const pins:Pins={}
  for(const p of layers){
    if(p.precipitation==='none')delete pins.rateMmH
    if(p.rateMmH&&pins.precipitation==='none')delete pins.precipitation
    Object.assign(pins,p)
  }
  return Object.fromEntries(Object.entries(pins).sort(([a],[b])=>a.localeCompare(b))) as Pins
}
export const slots={
  'weather-system':['sky','celsius','humidityPct','wind','precipitation','rateMmH','cloud','visibilityM','storm'],
  'temperature-and-comfort':['celsius','humidityPct'],
  'sun-moon-ephemeris':['sun','moonDirection','moonPhase'],
  'wind-field':['wind'],'surface-weather-layer':['wetness','snowDepthM','ice'],light:['light']
}
export type Slot=keyof typeof slots
export type Lamps=NonNullable<Scene['lamps']>
export type Reader=((input:Readonly<Environment>,point?:Point)=>Pins|{lamps:Lamps}|undefined)&{
  // Can sample outdoor wind from the city reading and position alone.
  outdoorWind?:boolean
  // A planned reading answers for any instant, not only the present one.
  // List those in (from,through] where it turns sharply.
  edges?:(from:number,through:number)=>number[]
}
export type Kind='yard'|'driver'|'foot'|'listener'|'trail'
export function receipt(kind:Kind,p:Point,s:Environment,city:Environment){
  requireValid(['yard','driver','foot','listener','trail'].includes(kind))
  const {revision,wetness,ice,snowDepthM,rain,snow,mist,storm,celsius,altitude,sky,wind,exposure,sun}=s
  const indoor=exposure==='inside'
  return freeze({kind,point:p,revision,wetness,ice,snowDepthM,wind,exposure,surface:s.surface,
    rain:kind==='listener'&&indoor?city.rain:rain,indoor,snow,mist,storm,celsius,altitude,sky,
    east:sun[0],up:sun[1],south:sun[2]})
}
export type Sample=(kind:Kind,p:Point)=>ReturnType<typeof receipt>
