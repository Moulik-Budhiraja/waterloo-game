import {Color} from 'three'
import {freeze} from '../environment-state/index.ts'
import {clamp,dot,rgb,type Point,type RGB} from '../sky-and-atmosphere/optics.ts'
import {smooth} from '../sky-and-atmosphere/transport.ts'

// Airless solar elevation, direct normal, upper and lower hemisphere
// strengths, then their peak-normalised linear sRGB tints.
type Row=readonly [number,number,number,number,RGB,RGB,RGB]
const rows:readonly Row[]=[
  [-12,0,.18,.07,[1,.30,.09],[.31,.48,1],[.56,.62,1]],
  [-6, 0,.38,.14,[1,.30,.09],[.32,.53,1],[.65,.68,1]],
  [ 0, 0,.68,.31,[1,.30,.09],[.53,.65,1],[1,.70,.61]],
  [ 6,1.5,.95,.55,[1,.46,.17],[.50,.68,1],[1,.66,.47]],
  // Ring Road under the current sky and lens was too blue in both
  // dated patches. Lift red in daylight shade and trim midday beam blue.
  [23,3,1.35,.93,[1,.79,.58],[.72,.72,1],[1,.78,.65]],
  [70,3.44,1.57,1.16,[1,.86,.63],[.69,.69,1],[1,.81,.73]]
]
const moonColor=new Color(0x9bbbea)
const lunarTint:RGB=[moonColor.r,moonColor.g,moonColor.b]
const lerp=(a:number,b:number,t:number)=>t===1?b:a+t*(b-a)
const mix=(a:RGB,b:RGB,t:number)=>rgb(i=>lerp(a[i],b[i],t))
const scale=(a:RGB,k:number)=>rgb(i=>a[i]*k)

export type Inputs=Readonly<{
  point:Point,instant:number,sun:RGB,moonDirection:RGB,moonPhase:number,cloud:number,snowDepthM:number,
  zenithRGB:RGB,horizonRGB:RGB,flash:number,environmentRevision:number,skyGeneration:number
}>
export type MoonReader=(input:Inputs&{altitudeDeg:number,illuminated:number})=>RGB
function triple(v:RGB,direction=false):RGB{
  if(!Array.isArray(v)||v.length!==3||![0,1,2].every(i=>Number.isFinite(v[i])&&(direction||v[i]>=0))
    ||direction&&Math.abs(Math.hypot(...v)-1)>1e-6)throw RangeError('Invalid lighting vector')
  return [v[0],v[1],v[2]]
}
export function locationOf(p:Point):Point{
  if(!p||![p.x,p.y,p.z].every(Number.isFinite))throw RangeError('Invalid lighting point')
  return {x:p.x,y:p.y,z:p.z}
}

// Resolve a whole sample before changing either light. The shader applies
// the receiver cosine, so even a low beam retains its full normal energy.
export function resolveLighting(input:Inputs,revision=0,reader?:MoonReader){
  const {instant,moonPhase,cloud,snowDepthM,flash,environmentRevision,skyGeneration}=input
  if(!Number.isSafeInteger(instant)||![moonPhase,cloud,snowDepthM,flash,environmentRevision,skyGeneration].every(Number.isFinite)
    ||moonPhase<0||moonPhase>=1||cloud<0||cloud>1||snowDepthM<0||flash<0||flash>.132)throw RangeError('Invalid lighting input')
  const point=locationOf(input.point),sun=triple(input.sun,true),moonDirection=triple(input.moonDirection,true)
  const zenithRGB=triple(input.zenithRGB),horizonRGB=triple(input.horizonRGB)
  const altitudeDeg=Math.asin(clamp(sun[1],-1,1))*180/Math.PI
  const illuminated=(1-clamp(dot(sun,moonDirection),-1,1))/2
  const base=freeze({point,instant,moonPhase,cloud,snowDepthM,flash,environmentRevision,skyGeneration,
    sun,moonDirection,altitudeDeg,illuminated,zenithRGB,horizonRGB})
  let j=1
  while(j<rows.length-1&&altitudeDeg>rows[j][0])j++
  const a=rows[j-1],b=rows[j],q=smooth(a[0],b[0],altitudeDeg)
  const c=cloud*cloud,s=clamp(snowDepthM/.05)
  const D=lerp(a[1],b[1],q)*(1-c)
  const K=lerp(a[2],b[2],q)*(1+.4*c)
  const G=lerp(a[3],b[3],q)*(1-.2*c)*(1+.5*s)
  const sunRGB=scale(mix(a[4],b[4],q),D)
  const skyRGB=scale(mix(mix(a[5],b[5],q),[.81,.88,1],c),K)
  const groundRGB=scale(mix(mix(mix(a[6],b[6],q),[.90,.91,1],c),[.83,.91,1],s),G)

  // Both beams are exactly dark while the shadow camera changes axis.
  const dark=smooth(6,12,-altitudeDeg)
  let moonStrength=.266*(1-c)*illuminated*smooth(0,.41,moonDirection[1])*dark
  let moonRGB=scale(lunarTint,moonStrength)
  let lunar='temporary'
  if(reader){
    try{
      const result=triple(reader(base))
      if(moonDirection[1]<=0&&result.some(v=>v>0))throw RangeError('Moon below horizon')
      moonRGB=scale(result,dark)
      moonStrength=Math.max(...moonRGB)
      lunar='bound'
    }catch{lunar='invalid'}
  }
  // Normalising a pinned −3° vector can move it a few ulps across the join.
  const activeDirection=altitudeDeg<=-3+1e-12?moonDirection:sun
  const incomingRay=D||moonStrength?scale(activeDirection,-1):null
  const twilight=1-smooth(-10,5,altitudeDeg)
  const providers={sky:skyGeneration<0?'air':'sky-and-atmosphere',lunar}
  return freeze({...base,revision,D,K,G,sunRGB,skyRGB,groundRGB,moonStrength,moonRGB,
    activeDirection,incomingRay,twilight,providers})
}
export type LightingSample=ReturnType<typeof resolveLighting>
export type TimeOfDayLighting=Readonly<{
  current():LightingSample
  at(point:Point):LightingSample
  subscribe(owner:string,fn:(sample:LightingSample)=>void):()=>void
  bindMoon(owner:string,reader:MoonReader):()=>void
}>
