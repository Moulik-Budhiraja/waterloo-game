import {bounds,distSq,inRing,type Ring} from '../../geo.ts'
import {silverLevel} from '../../park-lake-plan.ts'
import {point,rgb,type Point,type RGB} from '../sky-and-atmosphere/optics.ts'
import {smooth,type Medium} from '../sky-and-atmosphere/transport.ts'
import type {Pair} from '../weather-system/index.ts'
import {shore} from './shore.ts'

export const k=Math.log(20)/150
export function weights({natural,effective:e}:Pick<Pair,'natural'|'effective'>){
  const {wind,celsius:t,snowDepthM:s,origins}=e
  const manual=e.sky==='Fog'&&e.precipitation==='none'&&!e.rateMmH
  const wet=origins.rateMmH==='pin'&&e.rateMmH>0||origins.precipitation==='pin'&&e.precipitation!=='none'
  const B=wet?0:origins.sky==='provider'?(natural.fog??0)*(1-natural.front):Number(manual)
  const A=1-smooth(1.5,3,Math.hypot(...wind))
  const D=smooth(0,.02,s??0)*smooth(0,2,t)*(1-smooth(4,8,t))
  return [B,A,D].every(v=>v>=0&&v<=1)?{B,A,D}:{B:0,A:0,D:0}
}
export const feather=(d:number)=>1-smooth(0,48,d)
export const vertical=(h:number)=>1-smooth(2,8,h)
export function basin([outer,...holes]:Ring[],stage:number){
  const [x0,z0,x1,z1]=bounds(outer)
  const box=[x0-48,stage,z0-48,x1+48,stage+8,z1+48]
  function mask(x:number,z:number){
    if(x<box[0]||x>box[3]||z<box[2]||z>box[5])return 0
    const ring=inRing(x,z,outer)?holes.find(r=>inRing(x,z,r)):outer
    if(!ring)return 1
    let d=48*48
    for(let i=0,j=ring.length-1;i<ring.length;j=i++)d=Math.min(d,distSq(x,z,ring[j],ring[i]))
    return feather(Math.sqrt(d))
  }
  function clip(p:Point,dir:RGB,length:number){
    let a=0,b=length
    for(const [i,v] of [p.x,p.y,p.z].entries()){
      if(!dir[i]){
        if(v<box[i]||v>box[i+3])return
        continue
      }
      const u=(box[i]-v)/dir[i],w=(box[i+3]-v)/dir[i]
      a=Math.max(a,Math.min(u,w));b=Math.min(b,Math.max(u,w))
      if(b<=a)return
    }
    return [a,b]
  }
  return {stage,box,mask,clip}
}
export const lake=basin(shore,silverLevel)
export const uniform=(start:number,end:number,E:number):Medium=>({
  start,end,extinction:rgb(()=>E),scattering:rgb(()=>.98*E),emission:[0,0,0],total:false
})
export function layers(p:Point,dir:RGB,length:number,strength:number,ground:(x:number,z:number)=>number,source=lake){
  if(!strength)return
  const span=source.clip(p,dir,length)
  if(!span)return
  const [a,b]=span,n=Math.ceil(b-a),list:Medium[]=[]
  for(let i=0;i<n;i++){
    const start=a+(b-a)*i/n,end=i===n-1?b:a+(b-a)*(i+1)/n,d=(start+end)/2
    const x=p.x+d*dir[0],y=p.y+d*dir[1],z=p.z+d*dir[2]
    const E=strength*vertical(y-source.stage)*source.mask(x,z)
    if(!E||y<ground(x,z))continue
    const last=list.at(-1)
    if(last?.end===start&&Math.abs(E-last.extinction[0])<1e-9)last.end=end
    else list.push(uniform(start,end,E))
  }
  return list.length?list:undefined
}
export function path(a:Point,b:Point,B:number,strength:number,open:(p:Point)=>boolean,ground:(x:number,z:number)=>number,read?:(p:Point,dir:RGB,length:number)=>Medium[]|undefined){
  point(a);point(b)
  const delta:RGB=[b.x-a.x,b.y-a.y,b.z-a.z],length=Math.hypot(...delta)
  if(!Number.isFinite(length))throw RangeError('Invalid fog path')
  const intervals:{start:number,end:number}[]=[]
  let depth=0,exterior=0
  if(length){
    const dir=rgb(i=>delta[i]/length)
    const n=Math.ceil(length)
    for(let i=0;i<n;i++){
      const start=length*i/n,end=length*(i+1)/n,d=(start+end)/2
      const p={x:a.x+d*dir[0],y:a.y+d*dir[1],z:a.z+d*dir[2]}
      if(!open(p))continue
      const last=intervals.at(-1)
      if(last?.end===start)last.end=end
      else intervals.push({start,end})
      exterior+=end-start
    }
    for(const l of (read?read(a,dir,length):layers(a,dir,length,strength,ground))??[])for(const span of intervals)
      depth+=l.extinction[0]*Math.max(0,Math.min(l.end,span.end)-Math.max(l.start,span.start))
  }
  return {intervals,depth,H:-Math.expm1(-Math.min(80,depth+B*k*exterior))}
}
