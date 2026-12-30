import {tileAt} from '../ground-surfaces/tiles.ts'
import type {Faces} from '../ground-surfaces/faces.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {plank} from './planks.ts'
import {villas} from '../../west-villa-plan.ts'
import {earthWorld} from '../../eng-east-plan.ts'
import {canopy,canopyBases} from '../../eng-physics-canopy.ts'
import {area,capacity,centre,index,key,size,type Site} from './water.ts'

const [u,v]=canopyBases[1],base=earthWorld(u,v)
const [x,z]=earthWorld(u,v-.155-.19)
export const shoe={x,y:3.435+canopy.rise+.01,z}
const bearing=Math.atan2(x-base[0],base[1]-z)
export const hard=new Set([0,3,4,5,43,44,45,74,168,171])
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
export const outlets=villas.flatMap((t,row)=>t.bays.flatMap((b,bay)=>[-1,1].map(side=>{
  // Reverse the garage frame about its local Y before applying the villa yaw.
  const [x,z]=t.point(b.x-side*(b.w+.057),-b.depth-.054)
  return {x,y:t.base+.057,z,id:['villa',t.id,row,bay,side].join('/'),angle:-t.yaw}
})))
export function receivers(ground:Surfaces,weather:SurfaceWeather,owner:string){
  function survey(x:number,z:number,outlet:boolean,level:string,minimum=0){
    if(inside(x,z))return null
    const i=centre(index(x)),j=centre(index(z))
    const portion=level.startsWith('deck-')?plank(x,z,level):undefined
    const face=ground.groundAt(x,z,level)??(portion&&x===i&&z===j?ground.groundAt(portion.x,portion.z,level):null)
    if(!face||!hard.has(face.code)&&!(outlet&&face.code===1))return null
    const mid=ground.groundAt(i,j,level)
    const hit=mid&&mid.part===face.part&&!inside(i,j)?mid:face
    const heights:number[]=[]
    for(const [dx,dz] of offsets){
      const q=ground.groundAt(i+dx*size,j+dz*size,level)
      if(q&&q.part===hit.part&&hard.has(q.code)&&!inside(q.x,q.z))heights.push(q.y-hit.y)
    }
    const depth=face.code===1?0:Math.max(outlet?1:.25,capacity(heights))
    return depth>=minimum?{hit,depth,i,j,portion}:null
  }
  type Survey=ReturnType<typeof survey>
  function exposed(row:Survey):Site|null{
    if(!row)return null
    const {hit,depth,i,j,portion}=row
    const sample=weather.catchment(owner,hit)
    if(!sample||sample.exposure==='inside')return null
    return {x:hit.x,y:hit.y,z:hit.z,level:hit.level,part:hit.part,A:sample.A,area:portion?.area??freeArea(i,j),capacity:depth}
  }
  function site(x:number,z:number,outlet=false,level="ground"){
    return exposed(survey(x,z,outlet,level))
  }
  // Reuse the shape of fixed drains while the same surveyed page is loaded.
  // Shelter, tree cover and cooling stay live. A rim crossing the edge of a
  // page depends on its neighbours, so read such a rim in full each time.
  const pages=new WeakMap<Faces,{revision:number,rows:Map<string,Survey>}>()
  function measured(x:number,z:number,outlet:boolean){
    // Approach pools need at least 2 mm. Reject shallower cells before
    // tracing shelter or sampling other weather contributions.
    const minimum=outlet?0:2
    const key=tileAt(x,z),page=ground.tiles?.get(key)
    const i=centre(index(x)),j=centre(index(z))
    if(!page||tileAt(i-size,j-size)!==key||tileAt(i+size,j+size)!==key)
      return survey(x,z,outlet,'ground',minimum)
    let cache=pages.get(page)
    if(!cache||cache.revision!==ground.revision){
      cache={revision:ground.revision,rows:new Map()}
      pages.set(page,cache)
    }
    const id=x+'/'+z+'/'+Number(outlet),known=cache.rows.get(id)
    if(known!==undefined)return known
    const row=survey(x,z,outlet,'ground',minimum)
    cache.rows.set(id,row)
    return row
  }
  const depression=(x:number,z:number)=>exposed(measured(x,z,false))
  const outlet=(x:number,z:number)=>exposed(measured(x,z,true))
  function physics(){
    const hit=ground.supportsAt(x,z).find(h=>h.y<shoe.y)
    const first=hit?.level==='ground'&&outlet(x,z)
    if(!first||!hard.has(hit!.code))return []
    return route(first,outlet)
  }
  function paths(){
    const entries=new Map<string,Site[]>()
    for(const p of outlets){
      const hit=ground.groundAt(p.x,p.z)
      if(!hit||hit.y>=p.y)continue
      const first=outlet(p.x,p.z)
      if(!first)continue
      if(!first.capacity){first.capacity=1;entries.set(p.id,[first])}
      else entries.set(p.id,route(first,outlet,p.angle))
    }
    return entries
  }
  return {site,depression,physics,paths}
}
