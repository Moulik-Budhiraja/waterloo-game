import {freeze,integer} from '../game-clock/calendar.ts'
import {clamp,dot,point,rgb,unit,type Point,type RGB} from '../sky-and-atmosphere/optics.ts'
import type {LightingSample} from '../time-of-day-lighting/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'

type Input=Pick<LightingSample,'point'|'instant'|'sun'|'moonDirection'|'moonPhase'|'cloud'|'environmentRevision'|'skyGeneration'>
const cross=(a:RGB,b:RGB):RGB=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function direction(v:RGB){
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite)||Math.abs(Math.hypot(...v)-1)>1e-6)
    throw RangeError('Invalid lunar direction')
  return unit(v)
}
function fraction(v:number){
  if(!Number.isFinite(v)||v<0||v>1)throw RangeError('Invalid lunar fraction')
  return v
}
export function face(m:RGB,s:RGB,distance:number,latitude:number,transmission=1){
  const moonDirection=direction(m),sun=direction(s)
  if(!Number.isFinite(distance)||distance<=.2723993||!Number.isFinite(latitude)||Math.abs(latitude)>90)
    throw RangeError('Invalid lunar geometry')
  const phi=latitude*Math.PI/180
  function project(axis:RGB){
    const d=dot(axis,moonDirection)
    return rgb(i=>axis[i]-d*moonDirection[i])
  }
  const pole=project([0,Math.sin(phi),-Math.cos(phi)])
  const north=unit(Math.hypot(...pole)<1e-6?project([1,0,0]):pole)
  const right=unit(cross(moonDirection,north))
  const t=clamp((Math.asin(clamp(sun[1],-1,1))*180/Math.PI+6)/12)
  const tint=rgb(i=>[.68,.74,.82][i]+t*t*(3-2*t)*([.22,.225,.215][i]-[.68,.74,.82][i]))
  return freeze({moonDirection,sun,right,north,tint,transmission:fraction(transmission),
    illuminated:(1-clamp(dot(moonDirection,sun),-1,1))/2,moonDistanceEarthRadii:distance,
    moonDiameterDeg:Math.asin(.2723993/distance)*360/Math.PI})
}
export function readMoon(ephemeris:Pick<Ephemeris,'at'>,input:Input,replacement=false){
  const p=point(input.point),instant=integer(input.instant),moonPhase=fraction(input.moonPhase)
  if(moonPhase===1)throw RangeError('Invalid lunar phase')
  const cloud=fraction(input.cloud)
  const {latitude,moonDistanceEarthRadii,moonDiameterDeg}=ephemeris.at(p,instant)
  if(!Number.isFinite(moonDiameterDeg)||moonDiameterDeg<=0||moonDiameterDeg>=180)throw RangeError('Invalid lunar diameter')
  return freeze({...face(input.moonDirection,input.sun,moonDistanceEarthRadii,latitude,replacement?1-cloud*cloud:1),
    moonDiameterDeg,moonPhase,cloud,point:p,instant,revision:input.environmentRevision,generation:input.skyGeneration,
    transmissionSource:replacement?'cloud² approximation':'procedural'})
}
export type MoonSample=ReturnType<typeof readMoon>
export type MoonAndMoonlight=Readonly<{current():MoonSample,at(point:Point):MoonSample}>

// A failed installation must unwind even if registration succeeded before refresh failed.
export function lifetime(){
  let generation=0,release:(()=>void)|undefined
  function stop(){
    if(!release)return
    const remove=release
    generation++
    release=undefined
    remove()
  }
  function start(install:(valid:()=>boolean)=>()=>void,refresh:()=>void){
    if(release)throw Error('Duplicate lunar binding')
    const token=++generation
    try{
      release=install(()=>token===generation)
      refresh()
    }catch(error){stop();generation++;throw error}
  }
  return {start,stop,get generation(){return generation}}
}
