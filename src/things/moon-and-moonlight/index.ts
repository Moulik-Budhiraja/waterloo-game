import {freeze,integer} from '../game-clock/calendar.ts'
import {clamp,dot,point,rgb,unit,type Point,type RGB} from '../sky-and-atmosphere/optics.ts'
import type {LightingSample,MoonReader,TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import type {Frame} from '../sky-and-atmosphere/service.ts'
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
// Direct normal radiance. Lighting owns the one twilight gate and receiver cosine.
const tint:RGB=[.32777810,.49693300,.82278575]
export function beam(illuminated:number,distance:number,up:number,cloud:number){
  if(!Number.isFinite(distance)||distance<=.2723993||!Number.isFinite(up)||Math.abs(up)>1.000001)
    throw RangeError('Invalid lunar beam')
  const t=clamp(up/.41)
  return .266*fraction(illuminated)**Math.log2(10)*Math.min(1,(55/distance)**2)*t*t*(3-2*t)*(1-fraction(cloud)**2)
}
export function reader(orbit:Pick<Ephemeris,'at'>):MoonReader{
  return input=>{
    const {moonDistanceEarthRadii:r,moonDiameterDeg:d,latitude}=orbit.at(input.point,input.instant)
    if(!Number.isFinite(d)||d<=0||d>=180||!Number.isFinite(latitude)||Math.abs(latitude)>90)
      throw RangeError('Invalid lunar orbit')
    const power=beam(input.illuminated,r,input.moonDirection[1],input.cloud)
    return rgb(i=>power*tint[i])
  }
}
// Flight lighting is applied to the scene without replacing the player's
// publication. Match the disc to that beam before borrowing another view.
export function viewLight(lighting:TimeOfDayLighting,flight:LightingSample|undefined,
  frame:Pick<Frame,'instant'|'revision'|'generation'>,p:Point,instant:number){
  const applied=flight??lighting.current()
  if(frame.instant!==instant||frame.revision!==applied.environmentRevision)throw Error('Stale lunar frame')
  if(applied.providers.lunar==='invalid')return
  const here=applied.point
  const light=p.x===here.x&&p.y===here.y&&p.z===here.z?applied:lighting.at(p)
  if(light.instant!==frame.instant||light.environmentRevision!==frame.revision||light.skyGeneration!==frame.generation)
    throw Error('Stale lunar lighting')
  return light
}
export function publication(orbit:Pick<Ephemeris,'at'>,s:LightingSample,replacement:boolean){
  if(s.providers.lunar==='invalid')throw RangeError('Invalid lunar provider')
  return freeze({...readMoon(orbit,s,replacement),moonRGB:s.moonRGB,incomingRay:s.incomingRay})
}
export type MoonSample=ReturnType<typeof publication>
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
