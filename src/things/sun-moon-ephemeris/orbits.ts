// All vectors point to airless centres in east, up, south axes.
// Latitude arguments to the orbital series are radians, longitude is degrees east.
export const rad=Math.PI/180
const s=Math.sin,c=Math.cos
export type Direction=readonly [number,number,number]
const clamp=(v:number)=>Math.max(-1,Math.min(v,1))
export function degrees(value:number){
  const r=value%360
  return r<0?(r+360)%360:r||0
}
export const altitude=(up:number)=>Math.asin(clamp(up))/rad
export const azimuth=([east,,south]:Direction)=>east===0&&south===0?null:degrees(Math.atan2(east,-south)/rad)
export const cycles=(turns:number)=>turns-Math.floor(turns)
export function phaseState(phase:number){
  return phase===0?'new':phase===.5?'full':phase<.5?'waxing':'waning'
}
export const lit=(dot:number)=>(1-clamp(dot))/2
export const lunarRadius=(distance:number)=>Math.asin(.2723993/distance)/rad

// USNO approximate solar coordinates. UTC drives both the orbit and rotation.
function solar(epoch:number,longitude:number){
  const D=epoch/86400000-10957.5
  const g=(357.529+.98560028*D)*rad
  const mean=(280.459+.98564736*D)*rad
  const l=mean+rad*(1.915*s(g)+.020*s(2*g))
  const e=(23.439-.00000036*D)*rad
  const ra=Math.atan2(c(e)*s(l),c(l))
  const dec=Math.asin(s(e)*s(l))
  const noon=720-4*(longitude+Math.atan2(s(mean-ra),c(mean-ra))/rad)
  return {noon,dec}
}
export function sunDirection(epoch:number,lat:number,lon:number):Direction{
  const {noon,dec}=solar(epoch,lon)
  const hr=(epoch%86400000/60000-noon)*rad/4
  return [-c(dec)*s(hr),s(lat)*s(dec)+c(lat)*c(dec)*c(hr),s(lat)*c(dec)*c(hr)-c(lat)*s(dec)]
}
// The legacy campus adapter uses these three iterations with its original
// rounded threshold. Return UTC minutes relative to the supplied date.
export function solarEstimate(midnightUTC:number,lat:number,lon:number,side:-1|1,threshold:number){
  let t=720-4*lon+side*360
  for(let i=0;i<3;i++){
    const {noon,dec}=solar(midnightUTC+t*60000,lon)
    t=noon+side*4*Math.acos((s(threshold*rad)-s(lat)*s(dec))/(c(lat)*c(dec)))/rad
  }
  return t
}

// Approximate lunar elements and dominant periodic terms from Paul
// Schlyter's planetary position equations. Apply parallax at the observer
// before converting to the same east, up, south axes as the sun.
export function moonPosition(epoch:number,latitude:number,longitude:number){
  const d=epoch/86400000-10956
  const node=rad*(125.1228-.0529538083*d),i=5.1454*rad,w=rad*(318.0634+.1643573223*d)
  const e=.05490,m=rad*(115.3654+13.0649929509*d)
  const ms=rad*(356.047+.9856002585*d),solar=ms+rad*(282.9404+.0000470935*d)
  const f=m+w,D=f+node-solar
  let u=m
  for(let k=0;k<3;k++)u-=(u-e*s(u)-m)/(1-e*c(u))
  const r=60.2666*(1-e*c(u))-.58*c(m-2*D)-.46*c(2*D)
  const a=w+Math.atan2(s(u)*Math.sqrt(1-e*e),c(u)-e)
  const lon=node+Math.atan2(c(i)*s(a),c(a))+rad*(
    -1.274*s(m-2*D)+.658*s(2*D)-.186*s(ms)-.059*s(2*m-2*D)
    -.057*s(m-2*D+ms)+.053*s(m+2*D)+.046*s(2*D-ms)+.041*s(m-ms)
    -.035*s(D)-.031*s(m+ms)-.015*s(2*f-2*D)+.011*s(m-4*D))
  const lat=Math.asin(s(i)*s(a))+rad*(-.173*s(f-2*D)-.055*s(m-f-2*D)
    -.046*s(m+f-2*D)+.033*s(f+2*D)+.017*s(2*m+f))
  const obliquity=rad*(23.4393-3.563e-7*d)
  const x=r*c(lon)*c(lat),y=r*s(lon)*c(lat),z=r*s(lat)
  const Y=y*c(obliquity)-z*s(obliquity),Z=y*s(obliquity)+z*c(obliquity)
  const localSiderealDeg=degrees(280.46061837+360.98564736629*(d-1.5)+longitude)
  const a0=rad*localSiderealDeg
  const meridian=x*c(a0)+Y*s(a0),east=Y*c(a0)-x*s(a0)
  const up=meridian*c(latitude)+Z*s(latitude)-1
  const south=meridian*s(latitude)-Z*c(latitude)
  const len=Math.hypot(up,east,south)
  const sunLon=solar+rad*(1.915*s(ms)+.02*s(2*ms))
  const phase=(lon-sunLon)/(2*Math.PI)
  const direction:Direction=[east/len,up/len,south/len]
  return {direction,phase:cycles(phase),localSiderealDeg,distance:len}
}

export function position(instant:number,latitude:number,longitude:number){
  const sun=sunDirection(instant,latitude*rad,longitude)
  const {direction:moonDirection,phase:moonPhase,localSiderealDeg,distance}=moonPosition(instant,latitude*rad,longitude)
  const dot=sun[0]*moonDirection[0]+sun[1]*moonDirection[1]+sun[2]*moonDirection[2]
  return {instant,latitude,longitude,localSiderealDeg,sun,moonDirection,
    altitude:altitude(sun[1]),azimuth:azimuth(sun),moonAltitude:altitude(moonDirection[1]),moonAzimuth:azimuth(moonDirection),
    moonPhase,phaseState:phaseState(moonPhase),illuminated:lit(dot),moonDistanceEarthRadii:distance,moonDiameterDeg:2*lunarRadius(distance)}
}
