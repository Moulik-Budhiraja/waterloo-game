import {clamp,inRing,lerp,local,smooth,type Pt,type Ring} from './geo.ts'
import type {Slide} from './actions.ts'

// The east playground survived the pool removal. Upper decks, the ramp
// and the blue roof are still identifiable in both the 2018 laser strips
// and the 2026 aerial. Survey axes follow the tall pair of chutes.
export const islandY=-4.563,islandYaw=.397
export const island=(u:number,v:number)=>local(1107.27,327.509,islandYaw,u,v)
export const islandUV=(x:number,z:number)=>local(0,0,-islandYaw,x-1107.27,z-327.509)
export const islandEdge:Ring=[
  [1102.19,320.117],[1115.06,317.944],[1120.723,323.317],[1122.53,333.198],[1102.87,333.229]
]
export const blue:Pt=[5.24,.96]
export const low=.696,mid=1.198,high=1.647
export const blueRadius=1.154
export const blueCorners:Ring=Array.from({length:6},(_,i)=>local(...blue,i*Math.PI/3,blueRadius,blueRadius/Math.sqrt(3)))
type Node=[number,number,number]
type Section={p:Ring,a:Node,b:Node,treads:number,angle:number,length:number}
const path=(stations:Node[],width:number,steps:number[]=[])=>{
  // Miter the outside railing at each change in direction. Both draws
  // and floor sampling use the same cross sections at the corners.
  const axis=stations.slice(1).map(([x,z],i)=>Math.atan2(stations[i][1]-z,x-stations[i][0]))
  const ends=stations.map(([x,z],i)=>{
    const a=axis[i-1]??axis[i],b=axis[i]??axis[i-1]
    return [-1,1].map(s=>local(x,z,(a+b)*.5,0,s*width*.5/Math.cos((b-a)*.5)))
  })
  return axis.map((angle,i):Section=>{
    const a=stations[i],b=stations[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1])
    const p=[...ends[i],ends[i+1][1],ends[i+1][0]]
    return {p,a,b,length,angle,treads:steps[i]??0}
  })
}
export const eastRamp=path([[12.714,6.351,.036],[7.391,4.691,.472],[5.817,1.9594,low]],1.326)
export const westRamp=path([[4.086,.96,low],[1.58,1.695,.916],[.686,1.695,mid]],1.226,[0,3])
westRamp[0].p[0]=[4.086,1.574]
westRamp[0].p[1]=[4.086,.346]
export const climb=path([[0,1.087,mid],[0,.535,high]],1.363,[3])
export const links=[...eastRamp,...westRamp,...climb]
export const islandLevel=(q:Section,t:number)=>lerp(q.a[2],q.b[2],q.treads?Math.ceil(t*q.treads)/q.treads:t)

export function islandFloor(x:number,z:number){
  const [u,v]=islandUV(x,z)
  if(Math.abs(u)<.689&&v>-.712&&v<=.536)return islandY+high
  if(Math.abs(u)<.688&&v>=1.086&&v<2.313)return islandY+mid
  if(inRing(u,v,blueCorners))return islandY+low
  for(const q of links)if(inRing(u,v,q.p)){
    const t=local(0,0,-q.angle,u-q.a[0],v-q.a[1])[0]/q.length
    return islandY+islandLevel(q,clamp(t,0,1))
  }
}

function chute(u:number,v:number,angle:number,length:number,rise:number,pair:boolean,view:number){
  const start=island(u,v),yaw=islandYaw+angle
  const at=(x:number,d:number)=>local(...start,yaw,x,d)
  const level=(d:number)=>islandY+lerp(rise,.198,smooth(.045,length-.183,d))
  // Integrate time over the measured profile. Gravity and sliding friction
  // set the speed through the bend, followed by a short runout on the chips.
  const n=64,times=[.16]
  let last=.915
  for(let i=1;i<=n;i++){
    const d=i*length/n,drop=level(0)-level(d)
    const speed=Math.sqrt(Math.max(.343,.915**2+2*9.81*(drop-.143*d)))
    times.push(times[i-1]+2*Math.hypot(length/n,level(d)-level(d-length/n))/(last+speed))
    last=speed
  }
  const exit=times[n],margin=.842,stop=2*margin/last
  const touch=Math.sqrt(2*.198/9.81),duration=exit+Math.max(stop+.074,touch+.394)
  const ride=(offset:number):Slide=>({
    duration,view:offset?Math.sign(offset)*view:view,
    sample(t){
      let i=1
      while(i<n&&t>times[i])i++
      const slide=clamp((t-times[i-1])/(times[i]-times[i-1]),0,1)
      const run=clamp((t-exit)/stop,0,1)
      const d=length*(i-1+slide)/n+margin*run*(2-run)
      const stand=smooth(exit+touch,duration,t),[x,z]=at(offset,d)
      const height=Math.max(islandY,level(d)-4.905*Math.max(0,t-exit)**2)
      const slope=Math.atan((level(d)-level(d+.586))/.586)
      return {x,z,y:lerp(height-.447,islandY,stand),slope,stand,heading:yaw+Math.PI}
    }
  })
  return {at,start,yaw,length,rise,level,ride,lanes:pair?[-.313,.313]:[0]}
}
export const chutes=[
  chute(0,-.708,Math.PI,2.782,high,true,2.112),
  chute(-.686,1.716,-Math.PI/2,2.214,mid,false,-2.176),
  chute(blue[0]+blueRadius,blue[1],Math.PI/2,1.61,low,true,2.214)
]
