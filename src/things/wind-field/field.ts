import type {Walls,Exposure} from './walls.ts'
import {random} from '../../geo.ts'
import {point,validId,type Point} from '../environment-state/local.ts'
import {freeze,requireValid,validate,type Environment} from '../environment-state/index.ts'
import {integer} from '../game-clock/calendar.ts'
import type {Civil} from '../game-clock/index.ts'

export type Vector=Environment['wind']
export type Pulse={origin:Vector,startMs:number,amplitude:number}
export type Fixture={
  points:(Point&{id:string})[]
  source?:'offline'|'provider'|'manual'|'report'
  base?:Vector
  pulse?:Pulse
}
function validateKeys(v:unknown,keys:string[]):asserts v is Record<string,unknown>{
  requireValid(v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>keys.includes(k)))
}
export function fixture(input:unknown={}):Fixture{
  validateKeys(input,['points','source','base','pulse'])
  const {points=[],base,source,pulse}=input
  const names=new Set<string>()
  requireValid(Array.isArray(points))
  const next:Fixture={points:Array.from(points,p=>{
    validateKeys(p,['id','x','y','z','enclosure','surface'])
    requireValid(validId(p.id)&&!names.has(p.id))
    names.add(p.id)
    return {id:p.id,...point(p as Point)}
  })}
  if(source!==undefined){
    requireValid(source==='offline'||source==='provider'||source==='manual'||source==='report')
    next.source=source
  }
  if(base!==undefined)next.base=validate({wind:base}).wind
  if(pulse!==undefined){
    validateKeys(pulse,['origin','startMs','amplitude'])
    const {origin,startMs,amplitude}=pulse
    requireValid(Array.isArray(origin)&&origin.length===2&&Number.isFinite(origin[0])&&Number.isFinite(origin[1]))
    requireValid(typeof startMs==='number'&&typeof amplitude==='number'&&amplitude>=0&&amplitude<=1)
    next.pulse={origin:[origin[0],origin[1]],startMs:integer(startMs),amplitude}
  }
  return freeze(next)
}
function smooth(u:number){
  return u<=0?0:u>=1?1:u*u*(3-2*u)
}
export const envelope=(age:number)=>age<=.5?smooth(age/.5):1-smooth((age-.5)/1.7)

const sectors=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
// A stand can straddle several cycles in arbitrary draw order. Only the
// two deterministic draws depend on the cycle, independent of the season.
type Event={n:number,onset:number,draw:number}
const events:Event[]=[]
function eventAt(n:number){
  const i=n&15,event=events[i]
  if(event?.n===n)return event
  const draw=random((n>>>0)^17)
  return events[i]={n,onset:1+6*draw(),draw:draw()}
}
type Bounds=(x0:number,z0:number,x1:number,z1:number)=>boolean
// Project the two extreme corners with exactly the same arithmetic as a
// point query. A negative result merely falls back to evaluating each gust.
function quietBox(east:number,south:number,phase:(x:number,z:number)=>number,outside:(a:number,b:number)=>boolean):Bounds{
  return (x0,z0,x1,z1)=>outside(phase(east>0?x1:x0,south>0?z1:z0),phase(east>0?x0:x1,south>0?z0:z1))
}
function band([east,south]:number[],instant:number,winter:boolean){
  const phase=(x:number,z:number)=>instant/1000-(x*east+z*south)/10
  const quiet=quietBox(east,south,phase,(a,b)=>{
    const first=Math.floor(a/12),last=Math.floor(b/12)
    if(!Number.isSafeInteger(first)||last-first>1)return false
    const before=b-12*last-eventAt(last).onset<=0
    const after=a-12*first-eventAt(first).onset>=2.2
    return first===last?before||after:before&&after
  })
  const gust=(x:number,z:number)=>{
    const q=phase(x,z),n=Math.floor(q/12)
    const {onset,draw:b}=eventAt(n)
    const amplitude=winter&&b>=.8?1:.5+.5*b
    return amplitude*envelope(q-12*n-onset)
  }
  return {gust,quiet}
}
function front(time:Pick<Civil,'instant'|'month'>,east:number,south:number,pulse?:Pulse){
  if(pulse){
    const {origin:[x0,z0],amplitude,startMs}=pulse,age=(time.instant-startMs)/1000
    const phase=(x:number,z:number)=>age-((x-x0)*east+(z-z0)*south)/10
    return {gust:(x:number,z:number)=>amplitude*envelope(phase(x,z)),
      quiet:quietBox(east,south,phase,(a,b)=>b<=0||a>=2.2)}
  }
  const angle=Math.atan2(south,east)*8/Math.PI,first=Math.floor(angle),weight=smooth(angle-first)
  const winter=time.month===12||time.month<=2
  const a=band(sectors[first&15],time.instant,winter)
  if(!weight)return a
  const b=band(sectors[(first+1)&15],time.instant,winter)
  return {gust:(x:number,z:number)=>a.gust(x,z)*(1-weight)+b.gust(x,z)*weight,
    quiet:(x0:number,z0:number,x1:number,z1:number)=>a.quiet(x0,z0,x1,z1)&&b.quiet(x0,z0,x1,z1)}
}
export function schedule(time:Pick<Civil,'instant'|'month'>,east:number,south:number,pulse?:Pulse){
  return front(time,east,south,pulse).gust
}

const calm:Vector=Object.freeze([0,0])
function capped(x:number,z:number):Vector{
  const speed=Math.hypot(x,z)
  // Keep even a rounded diagonal below the environment's strict validator.
  if(speed>25){const k=(25-1e-13)/speed;return [x*k,z*k]}
  return [x,z]
}
function baseline(time:Civil,s:Environment,f:Fixture):Vector{
  if(s.origins.wind==='pin')return s.wind
  if(s.exposure==='inside')return calm
  const source=f.source??(s.origins.wind==='provider'?'provider':s.source)
  const dawn=time.month>=6&&time.month<=8?
    1-smooth((time.minute-300)/60)+smooth((time.minute-420)/60):1
  const [x,z]=f.base??(source==='offline'?[2.5,0]:s.wind)
  const factor=source==='offline'?dawn:source==='provider'?
    1-(1-dawn)*(1-smooth((s.cloud-.25)/.43))*(1-smooth((Math.hypot(x,z)-3.25)/.75)):1
  return factor?capped(x*factor,z*factor):calm
}
function outdoors(time:Civil,s:Environment,f:Fixture,walls?:Walls){
  const mean=baseline(time,s,f),m=Math.hypot(...mean),still=!m||s.origins.wind==='pin'
  const east=m?mean[0]/m:0,south=m?mean[1]/m:0
  const steady=still||f.pulse?.amplitude===0
  const {gust,quiet}=steady?{gust:()=>0,quiet:()=>true}:front(time,east,south,f.pulse)
  const headroom=Math.min(25-m,17*m/18)
  const gain=(x:number,y:number,z:number,report?:Exposure)=>still||!walls?1:walls.gain(x,y,z,east,south,report)
  const speed=(x:number,y:number,z:number)=>Math.min(25,(m+headroom*gust(x,z))*gain(x,y,z))
  const vector=(g:number,k:number):Vector=>{
    if(!m||k===1&&(!g||!headroom))return mean
    const v=Math.min(25,(m+g*headroom)*k)
    return capped(east*v,south*v)
  }
  // The sky sees the published input before the near-ground dawn adjustment.
  const sky=s.origins.wind==='pin'?s.wind:f.base??s.wind
  return Object.freeze({instant:time.instant,revision:s.revision,mean:Object.freeze(mean),m,east,south,headroom,sky,city:s.wind,
    gain,gust,quiet,vector,speed,steady,walls,still})
}
export type Outdoor=ReturnType<typeof outdoors>
export function snapshot(time:Civil,s:Environment,f:Fixture,walls?:Walls){
  const at=(instant:number)=>outdoors({...time,instant},s,f,walls)
  return Object.freeze({...outdoors(time,s,f,walls),at})
}
