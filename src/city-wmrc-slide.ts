import {action as boardAction} from './things/localized-text-system/controls.ts'
import {clamp,lerp,smooth,type Pt} from './geo.ts'
import {PAINT,STEEL,STONE,type V} from './mesh.ts'
import {flight,guard} from './stairs.ts'
import type {Room} from './room.ts'
import type {Slide} from './actions.ts'
import {half,pi,white,alloy,teal} from './city-wmrc-kit.ts'

// Centreline of the two opposed bends on the City's existing-facility
// drawing. The shared crossing has over two metres of vertical clearance.
export const slideTop:Pt=[95.03,47.261]
const upper=5.731,mid=3.633,turn1=2.352,turn2=3.041,delta=7.143
const a=5.876,b=a+1.5*pi*turn1,c=b+delta,d=c+1.5*pi*turn2
export const length=d+8.363
const outlet=slideTop[0]+turn1-delta+turn2
const z0=slideTop[1]-a,z1=z0+turn1+turn2
export function bend(s:number){
  if(s<=a)return [slideTop[0],slideTop[1]-s,0]
  if(s<=b){
    const q=(s-a)/turn1
    return [slideTop[0]+turn1*(1-Math.cos(q)),z0-turn1*Math.sin(q),q]
  }
  if(s<=c)return [slideTop[0]+turn1+b-s,z0+turn1,1.5*pi]
  if(s<=d){
    const q=(s-c)/turn2
    return [outlet-turn2*(1+Math.sin(q)),z1-turn2*Math.cos(q),1.5*pi-q]
  }
  return [outlet,z1+d-s,0]
}
const fall=(s:number)=>{
  const u=clamp(s/length,0,1)
  return upper-(upper-.334)*(u+.068*Math.sin(pi*u))
}
// Integrate acceleration along the slope, including drag and a flatter
// runout. Advance through the resulting time samples, independent of FPS.
export function waterRide(r:Room):Slide{
  const n=216,step=length/n,times=[0]
  let speed=1.056
  for(let i=1;i<=n;i++){
    const s=i*step,dy=fall(s-step)-fall(s),q=Math.hypot(step,dy)
    const drag=.059+.0367*speed*speed
    const v=Math.sqrt(Math.max(.3,speed**2+2*(9.81*dy-q*drag)))
    times.push(times[i-1]+2*q/(v+speed))
    speed=v
  }
  const runout=2.42,exit=times[n],stop=2*runout/speed,duration=exit+stop+.484
  return {duration,view:.04,follow:true,sample(t){
    const time=clamp(t,0,duration)
    let lo=0,hi=n
    while(hi-lo>1){
      const m=(lo+hi)>>>1
      if(times[m]>time)hi=m
      else lo=m
    }
    const f=clamp((time-times[lo])/(times[hi]-times[lo]),0,1)
    const q=clamp((time-exit)/stop,0,1)
    const dist=step*(lo+f)+runout*q*(2-q)
    const [u,v,heading]=bend(dist)
    const [x,z]=r.world(u,v)
    const stand=smooth(exit+stop*.58,duration,time)
    const h=Math.max(.075,fall(dist)-4.905*Math.max(0,time-exit)**2)
    const slope=Math.atan2(fall(dist)-fall(dist+.595),.595)
    return {x,y:r.y+lerp(h-.447,0,stand),z,slope,stand,heading:r.yaw-heading+half*stand}
  }}
}
function tower(r:Room){
  const {m}=r
  const width=1.42
  for(const [from,to,y,rise,steps] of [
    [[102.062,52.057],[95.866,52.057],0,mid,11],
    [[95.03,51.249],[95.03,48.153],mid,upper-mid,6]
  ] as [Pt,Pt,number,number,number][])flight(r,{from,to,y,rise,width,steps,level:1,lower:1,upper:1,landing:0,
    edge:0x7396a3,openRail:alloy})
  for(const [x,z,y,w,d] of [[95.03,52.057,mid,1.679,1.644],[95.03,47.607,upper,1.558,1.139]]){
    m.box(x,y-.111,z,w,.224,d,0xacaba8,STONE)
    r.decks.push((u,v)=>Math.abs(u-x)<w*.5+.053&&Math.abs(v-z)<d*.5+.053?y:undefined)
    for(const j of [-1,1])m.post(x+j*(w*.5-.094),-.326,z,y+.255,.077,alloy,7,.077,STEEL)
  }
  for(const [a,b,y] of [
    [[94.207,52.851],[95.842,52.851],mid],[[94.224,52.88],[94.224,51.2],mid],
    [[94.27,48.147],[94.27,47.022],upper],[[95.79,48.147],[95.79,47.022],upper],
  ] as [Pt,Pt,number][]){
    guard(r,(a[0]+b[0])*.5,y,(a[1]+b[1])*.5,Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(a[1]-b[1],b[0]-a[0]),0,.21,false)
    r.barriers.line(r.world(...a),r.world(...b),.068,r.y-.12,r.y+y+1.134,false,r.l)
  }
  // A low rail encloses the bases as well as the raised flight. A
  // walker on the deck cannot enter the second flight from below.
  for(const [a,b] of [
    [[94.224,51.228],[94.224,47.113]],[[95.792,47.08],[95.792,51.307]],
    [[95.792,51.307],[101.924,51.307]],[[95.792,52.814],[101.924,52.814]]
  ] as [Pt,Pt][]){
    const w=Math.hypot(b[0]-a[0],b[1]-a[1])
    const top=(x:number)=>Math.min(1.093,(102.062-x)*mid/6.196)
    const n=Math.ceil(w/.734)
    for(let i=0;i<n;i++){
      const x=lerp(a[0],b[0],i/n),x1=lerp(a[0],b[0],(i+1)/n)
      const z=lerp(a[1],b[1],i/n),z1=lerp(a[1],b[1],(i+1)/n)
      m.post(x,.006,z,top(x),.025,alloy,6,.025,STEEL)
      for(const ratio of [.36,.995])m.tube([x,top(x)*ratio,z],[x1,top(x1)*ratio,z1],.025,.025,alloy,6,STEEL)
    }
    r.barriers.line(r.world(...a),r.world(...b),.059,r.y-.12,r.y+upper+.05,false,r.l)
  }
  // Keep the player on the entry side until the ride starts.
  r.barriers.line(r.world(94.36,47.04),r.world(95.74,47.04),.043,r.y+upper-.223,r.y+upper+.163,false,r.l)
  for(const side of [-1,1]){
    const x=slideTop[0]+side*.687
    m.post(x,upper,47.28,1.077,.036,white,7,.036,STEEL)
    m.tube([x,upper+1.067,47.28],[x,upper+1.067,47.857],.037,.037,alloy,7,STEEL)
  }
  const [x,z]=r.world(95.03,47.627)
  r.activity.points.add({x,y:r.y+upper,z,radius:1.419,...boardAction('city.prompt.ride-the-waterslide'),slide:waterRide(r)},x,z,1.419)
}
function flume(r:Room){
  const m=r.m,N=139,steps=12,cyan=0x2086ad
  const station=(i:number)=>{
    const s=i*length/N,[x,z,a]=bend(s)
    const base=fall(s),R=.625
    const ca=Math.cos(a),sa=Math.sin(a)
    const p=(j:number,edge=0):V=>{
      const theta=(j/steps-.5)*3.419
      const w=(R+edge)*Math.sin(theta)
      return [x+ca*w,base+R-(R+edge)*Math.cos(theta),z+sa*w]
    }
    return p
  }
  for(let i=0;i<N;i++){
    const u=station(i),v=station(i+1),outer=i>N-8?0xdceae7:cyan
    for(let k=0;k<steps;k++){
      m.quad(u(k),u(k+1),v(k+1),v(k),k===5||k===6?0x69c9cd:0x2faac5,PAINT)
      m.quad(u(k,.052),v(k,.052),v(k+1,.052),u(k+1,.052),outer,PAINT)
      if(i%12===0)m.tube(u(k,.068),u(k+1,.068),.036,.036,0x5a7a86,5,STEEL,false)
    }
    for(const t of [0,steps])m.tube(u(t),v(t),.041,.041,outer,6,PAINT,false)
  }
  // Every radial bracket meets the underside of an actual channel
  // station. Referencing the angle alone puts the final pair in the water.
  for(const [x,z,s0,s1] of [[slideTop[0]+turn1,z0,a,b],[outlet-turn2,z1,c,d]]){
    const h=fall(s0)-.331
    m.post(x,0,z,h,.167,white,12,.161,STEEL)
    r.barriers.circle(...r.world(x,z),.181,r.y,h,false)
    for(let i=0;i<=5;i++){
      const s=lerp(s0,s1,i/5),[u,v]=bend(s),y=fall(s)-.097
      m.tube([x,Math.max(.072,y-1.469),z],[u,y,v],.057,.057,alloy,7,STEEL)
    }
  }
  for(const x of [outlet-.601,outlet+.601]){
    m.post(x,.061,41.003,.747,.053,alloy,8,.053,STEEL)
    m.tube([x,.747,41.003],[outlet,.489,41.003],.036,.036,alloy,7,STEEL)
  }
  // The last bend passes below standing height. The shallow pool and
  // a low railing keep walkers on the perimeter of the slide.
  let previous:Pt|undefined
  for(let i=0;i<=30;i++){
    const s=lerp(c+3.745,d+3.104,i/30),[x,z]=bend(s)
    const point=r.world(x,z)
    if(previous)r.barriers.line(previous,point,.643,r.y-.11,r.y+Math.max(.231,fall(s)-.093),false,r.l)
    previous=point
  }
}
export function waterslide(r:Room){
  tower(r)
  flume(r)
}
