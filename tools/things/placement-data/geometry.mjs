import proj4 from 'proj4'
import {point,east,south} from '../../elevation.mjs'
import {turn,on,ring,filled} from '../../../src/things/placement-data/spatial.ts'
export function requireValue(ok,field){if(!ok)throw Error(field)}
export const pair=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
const utm='+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs'
export function project(p,crs,correction){
  requireValue(pair(p),'coordinates')
  let [x,z]=p
  if(crs!=='game'){
    requireValue(['EPSG:4326','EPSG:3857','EPSG:26917'].includes(crs),'coordinate system')
    const [lon,lat]=crs==='EPSG:4326'?p:proj4(crs==='EPSG:26917'?utm:crs,'EPSG:4326',p)
    requireValue(Math.abs(lon)<=180&&Math.abs(lat)<=90,'geographic range')
    if(!correction)return point(lon,lat).map(v=>Math.round(100*v)||0)
    x=(lon+80.542)*east;z=(43.47-lat)*south
  }
  if(correction){
    requireValue(pair(correction.offset)&&correction.reason?.trim(),'registration reason')
    x+=correction.offset[0];z+=correction.offset[1]
  }
  const result=[x,z].map(n=>Math.round(n*100)||0)
  requireValue(result.every(Number.isSafeInteger),'coordinate precision')
  return result
}
const same=(a,b)=>String(a)===String(b)
const edges=(l,f)=>l.some((b,i)=>i&&f(l[i-1],b,i))
function cross(a,b,c,d){
  return on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)||
    (turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0)
}
function line(l,closed=false){
  requireValue(l.length>1&&!edges(l,same),'collapsed line')
  if(!closed)return
  requireValue(l.length>=4&&same(l[0],l.at(-1)),'ring closure')
  for(let i=1;i<l.length;i++){
    const a=l[i-1],b=l[i],next=l[i+1]??l[1]
    requireValue(!on(a,b,next)&&!on(b,next,a),'ring overlap')
    for(let j=i+2;j<l.length;j++)if(i!==1||j!==l.length-1)
      requireValue(!cross(a,b,l[j-1],l[j]),'ring crossing')
  }
}
function polygon(rings){
  requireValue(rings.length,'empty polygon')
  rings.forEach((r,i)=>{
    line(r,true)
    if(i)requireValue(ring(rings[0],r[0])===1,'hole outside shell')
    for(let j=0;j<i;j++){
      const s=rings[j]
      requireValue(!edges(s,(a,b)=>edges(r,(c,d)=>cross(a,b,c,d))),'intersecting rings')
      if(j)requireValue(ring(r,s[0])<0&&ring(s,r[0])<0,'nested holes')
    }
  })
}
export function shape(raw,crs,correction,anchor){
  const {type,coordinates}=raw
  const depth={Point:0,MultiPoint:1,LineString:1,MultiLineString:2,Polygon:2,MultiPolygon:3}[type]
  requireValue(Number.isInteger(depth),'geometry type')
  function map(v,d){
    if(!d)return project(v,crs,correction)
    requireValue(Array.isArray(v)&&v.length,'empty geometry')
    return v.map(q=>map(q,d-1))
  }
  const c=map(coordinates,depth)
  const p=anchor?project(anchor,crs,correction):type==='Point'?c:null
  requireValue(p,'missing anchor')
  let valid
  if(type.endsWith('Point'))valid=(depth?c:[c]).some(q=>same(q,p))
  else if(type.endsWith('LineString')){
    const lines=depth===1?[c]:c
    lines.forEach(l=>line(l))
    valid=lines.some(l=>edges(l,(a,b)=>on(a,b,p)))
  }else{
    const parts=depth===2?[c]:c
    parts.forEach(polygon)
    valid=parts.some(q=>filled(q,p))
  }
  requireValue(valid,'anchor outside geometry')
  return {geometry:{type,coordinates:c},anchor:p}
}
