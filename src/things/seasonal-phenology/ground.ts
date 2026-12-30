import {random} from '../../geo.ts'
import {day,iso} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {knot,type Snapshot} from './calendar.ts'
import type {Plant} from './curves.ts'
import {valid,type Form} from './profiles.ts'

export type Site=Readonly<{liquidMm?:number,irrigationMm?:number,inundated?:boolean}>
export type Totals=(from:number,through:number)=>{liquidMm:number}
export type Water=Readonly<{liquidMm:number,source:string,inferred:boolean}>
export const fortnight=14*day
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const amount=(n:number)=>Number.isFinite(n)&&n>=0

// The fallback starts at Toronto noon. Overlap and the weather contract
// both use elapsed milliseconds, independent of the number of frames seen.
export function inferredWater({year,instant}:Snapshot,resolve:GameClock['resolve']):Water{
  const offset=Math.floor(42*random(10000*year+800)())
  const start=resolve(iso(Date.UTC(year,6,1)/day+offset),720)[0]
  const overlap=Math.max(0,Math.min(instant,start+fortnight)-Math.max(instant-fortnight,start))
  return {liquidMm:2*(14-overlap/day),source:'inferred',inferred:true}
}

export function surface(kind:string,when:Snapshot,site:Site,form:Form|undefined,plant:Plant|undefined,city:()=>Water){
  valid(site&&typeof site==='object'&&!Array.isArray(site)&&
    Object.keys(site).every(k=>['liquidMm','irrigationMm','inundated'].includes(k)),'site')
  const {liquidMm,irrigationMm=0,inundated=false}=site
  valid((liquidMm===undefined||amount(liquidMm))&&amount(irrigationMm)&&typeof inundated==='boolean','water')
  const {year,position,month}=when
  const rise=(m:number)=>clamp((position-knot(year,[m,1],0))/14)
  const U=rise(6)-rise(9)
  const history=liquidMm!==undefined?{source:'site',liquidMm,inferred:false}:
    U?city():{source:'off-season',liquidMm:0,inferred:false}
  // Keep the observed total available even above saturation. Clamp each
  // component before addition so even two MAX_VALUE inputs stay finite.
  const flooded=form==='wetland'&&inundated
  const waterMm=Math.max(flooded?20:0,Math.min(history.liquidMm,20)+Math.min(irrigationMm,20))
  const S=U*clamp((20-waterMm)/15),dry=S>=.5
  const G=plant?.G??0,V=G*(1-(plant?.K??0))
  const woody=form==='deciduous'||form==='evergreen'
  return Object.freeze({kind,G,V,U,S,dry,...history,irrigationMm,inundated,waterMm,
    growth:woody?V:V*(1-S),state:!V?'inactive':dry?'dry':'growing',melt:month===3||month===4})
}
export type Ground=ReturnType<typeof surface>
