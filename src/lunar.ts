// Approximate lunar elements and dominant periodic terms from Paul
// Schlyter's planetary position equations. Apply parallax at the observer
// before converting to the same east, up, south axes as the sun.
const rad=Math.PI/180,s=Math.sin,c=Math.cos
export function lunarDirection(epoch:number,latitude:number,longitude:number){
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
  const a0=rad*(280.46061837+360.98564736629*(d-1.5)+longitude)
  const meridian=x*c(a0)+Y*s(a0),east=Y*c(a0)-x*s(a0)
  const up=meridian*c(latitude)+Z*s(latitude)-1
  const south=meridian*s(latitude)-Z*c(latitude)
  const len=Math.hypot(up,east,south)
  const sunLon=solar+rad*(1.915*s(ms)+.02*s(2*ms))
  const phase=(lon-sunLon)/(2*Math.PI)
  return {x:east/len,y:up/len,z:south/len,phase:phase-Math.floor(phase)}
}
