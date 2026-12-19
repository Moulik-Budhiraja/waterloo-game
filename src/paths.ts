import {walkCycle,walkYaw} from './park-plan.ts'
import {pathKey} from './path-key.ts'
import {established} from './path-seeds.ts'
import {platforms,busway,stops} from './rail-line.ts'
import {front} from './plaza.ts'
import {insideWorld,Grid,clamp,distSq,lerp,local,random,segments,smooth,wrap,type Pt,type Ring} from './geo.ts'
import type {Physics} from './physics.ts'

export type Stroll={
  absent?:boolean
  path:Ring,times:number[],span:number,speed:number,time:number,points:number,priority:number,
  tag:number,companionSeed?:number,phase:number,x:number,z:number,a:number,moving:number
}
const pi=Math.PI
// Take the shortest angle at path joints. Turn around during a short pause at either end.
export function sample(m:Stroll,elapsed:number){
  const {path,times,points:n,span,speed}=m
  const cycle=span/speed+2.7
  const q=(elapsed+m.time)%(2*cycle),flip=q>=cycle,t=q%cycle
  const u=clamp(t*speed,0,span)
  const d=flip?span-u:u
  let i=0
  while(i<n-2&&times[i+1]<d)i++
  const f=(d-times[i])/(times[i+1]-times[i])
  const a=path[i],b=path[i+1]
  m.x=lerp(a[0],b[0],f);m.z=lerp(a[1],b[1],f)
  const heading=(j:number)=>Math.atan2(path[j][0]-path[j+1][0],path[j][1]-path[j+1][1])
  let dir=heading(i)
  if(i>0)dir+=wrap(heading(i-1)-dir)*.5*(1-smooth(0,.78,d-times[i]))
  if(i+2<n)dir+=wrap(heading(i+1)-dir)*.5*(1-smooth(0,.78,times[i+1]-d))
  const rest=t-span/speed
  m.a=dir+(flip?pi:0)+pi*smooth(.81,2.039,rest)
  m.phase=(flip?span:0)+u
  m.moving=smooth(-.15,.21,t)*(1-smooth(-.16,.18,rest))
}
export function pathways(phys:Physics,eligible=insideWorld){
  const {plan}=phys
  const grid=new Grid<Stroll>(57)
  let rng=random(733436),companionSeed=0
  const paths:Stroll[]=[]
  const clear=(x:number,z:number)=>!plan.at(x,z)&&!phys.wet(x,z)&&!phys.blocked(x,plan.terrain.at(x,z)+.08,z,.26,1.6)
  function route(path:Ring,v=1.11+rng()*.534,start=-1,priority=0){
    const times=[0]
    for(let i=1;i<path.length;i++)times.push(times[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
    const span=times[times.length-1]
    if(span<6.5)return
    if(!priority)for(const [a,,d,yaw] of segments(path)){
      const checks=Math.ceil(d/.435)
      for(let i=0;i<=checks;i++)if(!clear(...local(...a,yaw,i*d/checks,0)))return
    }
    const m={path,times,span,speed:v,time:start<0?rng()*2*(span/v+2.7):start,points:path.length,priority,
      tag:paths.length,companionSeed:companionSeed++,phase:0,x:0,z:0,a:0,moving:0}
    const x=path.map(p=>p[0]),z=path.map(p=>p[1])
    grid.addBox(m,[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)],112)
    paths.push(m)
  }
  // The arts quad has two broad, intersecting runs beside the sign.
  route([[76.9,79.2],[65.67,63.42],[53.55,47.15],[45.16,36.59],[31.66,19.13]],1.46,65.8,2)
  route([[21.03,7.58],[44.64,37.21],[63.43,64.6],[83.5,89.93]],1.33,45.7,2)
  route([[80.52,64.29],[64.5,64.66],[28.55,63.55]],1.58,12,1)
  const map=front
  route([map(-19.01,1.026),map(19.416,1.026)],1.252,10.6,1)
  route([map(18.611,1.679),map(-19,1.679)],1.39,4.1,1)
  route([map(-22.2,10.5),map(2,10.648),map(20.814,11.022)],1.26,12.14,2)
  route([map(17.393,12.113),map(2.38,12.676),map(-4.327,15.316)],1.545,5.7,2)
  route([map(-5.685,1.433),map(-5.751,9.62),map(-.41,15.427),map(1.59,17.36)],1.438,34.3,1)
  const cycleKey=pathKey(walkCycle)
  for(const l of plan.data.streets) {
    if((l.type!=='foot'&&l.type!=='bike')||l.sky)continue
    if(l.type==='bike'&&l.name==='University Avenue West')continue
    const key=pathKey(l.p),old=established[key]
    // Resume the original generator at this street, so a newly eligible
    // segment cannot change offsets, speed or departure on the next one.
    rng=random(old?733436+Math.imul(old[0],0x6D2B79F5):key)
    companionSeed=old?old[1]:key
    let path:Ring=[],distance=0
    const lateral=(rng()-.5)*Math.min(l.w*.52,1.462)
    const finish=()=>{
      if(distance>10.78&&rng()<(.27+distance/62)*(l.w<2.3?.65:1)){
        route(path)
        if(distance>96&&l.w>3.14){
          // The second stroll by the playground is the established dog walk.
          // Offsets from the first stroll put the pair on the footway.
          // Taper from 0.8 m off centre at the north turn to the centreline
          // to avoid the steep playground edge and the median light bases.
          const promenade=key===cycleKey&&companionSeed===95
          route(path.map((p,i)=>promenade?local(...p,walkYaw,0,i===0?-5.28:-6.08):[p[0]+.62,p[1]-.55]))
        }
      }
      path=[];distance=0
    }
    for(const [a,,len,yaw] of segments(l.p)){
      const mid=local(...a,yaw,len/2,0)
      if(!eligible(...mid,-30-len/2)){finish();continue}
      const n=Math.ceil(len/1.577)
      for(let j=0;j<=n;j++){
        const [x,z]=local(...a,yaw,j*len/n,lateral)
        if(!clear(x,z)||Math.hypot(x-52,z-51)<21||Math.hypot(x-263,z+250)<29){finish();continue}
        const prev=path.at(-1)
        if(prev&&Math.hypot(prev[0]-x,prev[1]-z)<.63)continue
        if(prev)distance+=Math.hypot(prev[0]-x,prev[1]-z)
        if(path.length>1&&distSq(...prev!,path[path.length-2],[x,z])<.00001)path.pop()
        path.push([x,z])
        if(distance>128)finish()
      }
    }
    finish()
  }
  for(const s of platforms){
    route([s.world(-43,-1.652),s.world(37,-1.652)],1.436,25.6,1)
    route([s.world(41,1.626),s.world(-41,1.626)],1.217,41,1)
  }
  // Measure both walking lines inward from the actual platform edge.
  for(const [u,w,id] of [[-19,66,3],[117,196,5],[64,4,4],[194,104,6]]){
    const {edge,side}=stops.find(s=>s.id===id)!
    const v=edge-side*1.53
    route([busway.world(u,v),busway.world(w,v)],1.353,10.3,1)
    route([busway.world(w,v+.73*side),busway.world(u,v+.73*side)],1.483,17.5,1)
  }
  return {grid,paths}
}
