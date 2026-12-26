import type {Surfaces} from '../ground-surfaces/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {earthWorld} from '../../eng-east-plan.ts'
import {canopy,canopyBases} from '../../eng-physics-canopy.ts'
import {area,capacity,centre,index,key,size,type Site} from './water.ts'

const [u,v]=canopyBases[1],base=earthWorld(u,v)
const [x,z]=earthWorld(u,v-.155-.19)
export const shoe={x,y:3.435+canopy.rise+.01,z}
const bearing=Math.atan2(x-base[0],base[1]-z)
const hard=new Set([3,4,5,43,44,45,74,168,171])
const offsets=Array.from({length:8},(_,i)=>[Math.round(Math.sin(i*Math.PI/4)), -Math.round(Math.cos(i*Math.PI/4))])
const inside=(x:number,z:number)=>Math.hypot(x-base[0],z-base[1])<canopy.foot
// Integrate vertical chords through the circular concrete plinth. A cut
// cell keeps the free apron even when the centre lies inside the post.
function freeArea(x:number,z:number){
  if(Math.hypot(x-base[0],z-base[1])>canopy.foot+size/Math.SQRT2)return area
  let used=0
  for(let i=0;i<512;i++){
    const dx=x+size*((i+.5)/512-.5)-base[0]
    const dz=Math.sqrt(Math.max(0,canopy.foot**2-dx**2))
    used+=Math.max(0,Math.min(z+size/2,base[1]+dz)-Math.max(z-size/2,base[1]-dz))
  }
  return area-used*size/512
}
export function route(start:Site,at:(x:number,z:number)=>Site|null,angle=bearing){
  const path=[start],seen=new Set([key(start.x,start.z)])
  while(path.length<5){
    const p=path.at(-1)!
    const choices=offsets.map(([dx,dz],i)=>{
      const x=centre(index(p.x)+dx),z=centre(index(p.z)+dz)
      const q=at(x,z)
      if(!q||seen.has(key(x,z))||q.y>p.y+1e-9||p.y-q.y>.05)return null
      if(dx&&dz&&(!at(x,p.z)||!at(p.x,z)))return null
      for(let j=1;j<=4;j++)if(inside(p.x+(x-p.x)*j/4,p.z+(z-p.z)*j/4))return null
      return {q,grade:(p.y-q.y)/Math.hypot(dx,dz),angle:Math.acos(Math.cos(i*Math.PI/4-angle)),i}
    }).filter(a=>a!==null)
    const next=choices.sort((a,b)=>b.grade-a.grade||a.angle-b.angle||a.i-b.i)[0]
    if(!next)break
    path.push(next.q);seen.add(key(next.q.x,next.q.z))
    if(next.q.capacity===0){next.q.capacity=1;break}
    if(next.q.capacity>=2)break
  }
  return path
}
export function receivers(ground:Surfaces,weather:SurfaceWeather){
  function site(x:number,z:number,outlet=false):Site|null{
    if(inside(x,z))return null
    const i=centre(index(x)),j=centre(index(z))
    const face=ground.groundAt(x,z)
    if(!face||!hard.has(face.code)&&!(outlet&&face.code===1))return null
    const mid=ground.groundAt(i,j)
    const hit=mid&&mid.part===face.part&&!inside(i,j)?mid:face
    const sample=weather.sample(hit)
    if(!sample||sample.exposure==='inside')return null
    const heights:number[]=[]
    for(const [dx,dz] of offsets){
      const q=ground.groundAt(i+dx*size,j+dz*size)
      if(q&&hard.has(q.code)&&!inside(q.x,q.z))heights.push(q.y-hit.y)
    }
    return {x:hit.x,y:hit.y,z:hit.z,level:hit.level,part:hit.part,A:sample.A,area:freeArea(i,j),
      capacity:face.code===1?0:Math.max(outlet?1:.25,capacity(heights))}
  }
  function physics(){
    const hit=ground.supportsAt(x,z).find(h=>h.y<shoe.y)
    const first=hit?.level==='ground'&&site(x,z,true)
    if(!first||!hard.has(hit!.code))return []
    return route(first,(a,b)=>site(a,b,true))
  }
  return {site,physics}
}
