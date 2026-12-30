import type {Floor} from './rooms.ts'
import type {Context,Frame} from '../feature-modules/index.ts'
import type {Barrier} from '../../physics.ts'
import {inRing,Grid} from '../../geo.ts'
import {clamp,light,type Vec,type Scene,type Layer} from './senses.ts'
import {sunlight} from '../sun-moon-ephemeris/live.ts'

function cap(x:number,z:number,dx:number,dz:number,r:number,lo:number,hi:number){
 const A=dx*dx+dz*dz,B=dx*x+dz*z,C=x*x+z*z-r*r
 if(!A)return C<=0
 const square=B*B-A*C
 if(square<0)return false
 const root=Math.sqrt(square),l=Math.max(lo,(-B-root)/A),h=Math.min(hi,(-B+root)/A)
 return l<=h&&l<1&&h>0
}

// Intersection of the open ray interval with a closed, finite cylinder or wall capsule.
function intersects(a:Vec,b:Vec,ax:number,az:number,bx:number,bz:number,r:number,base:number,top:number){
 const dy=b.y-a.y
 let lo=0,hi=1
 if(!dy){
  if(!(a.y>=base&&a.y<=top))return false
 }else{
  const from=(base-a.y)/dy,to=(top-a.y)/dy
  lo=Math.max(lo,Math.min(from,to));hi=Math.min(hi,Math.max(from,to))
  if(!(lo<=hi&&lo<1&&hi>0))return false
 }
 const x=a.x-ax,z=a.z-az,dx=b.x-a.x,dz=b.z-a.z
 if(cap(x,z,dx,dz,r,lo,hi))return true
 const u=bx-ax,v=bz-az
 if(!u&&!v)return false
 if(cap(x-u,z-v,dx,dz,r,lo,hi))return true
 const len=Math.hypot(u,v)
 // Clip along the wall first, then across its thickness.
 for(let i=0;i<2;i++){
  const start=i?x*v-z*u:x*u+z*v,d=i?dx*v-dz*u:dx*u+dz*v
  const min=i?-r*len:0,max=i?r*len:len*len
  if(!d){
   if(!(start>=min&&start<=max))return false
  }else{
   const from=(min-start)/d,to=(max-start)/d
   lo=Math.max(lo,Math.min(from,to));hi=Math.min(hi,Math.max(from,to))
   if(!(lo<=hi&&lo<1&&hi>0))return false
  }
 }
 return true
}

export function crosses(a:Vec,b:Vec,w:Barrier){
 return intersects(a,b,w.a[0],w.a[1],w.b[0],w.b[1],w.r,w.base,w.top)
}

export function personBlocks(a:Vec,b:Vec,p:Vec){
 // The receiver's exclusion radius also encloses the .21 m body.
 if(p.x<Math.min(a.x,b.x)-.22||p.x>Math.max(a.x,b.x)+.22||
    p.z<Math.min(a.z,b.z)-.22||p.z>Math.max(a.z,b.z)+.22)return false
 if(Math.hypot(p.x-b.x,p.z-b.z)<.22)return false
 return intersects(a,b,p.x,p.z,p.x,p.z,.21,p.y,p.y+1.72)
}

function gridLines(ctx:Context,a:Vec,dx:number,dy:number,dz:number,start:number,d:number){
 const low=Math.min(start,start+d),high=Math.max(start,start+d)
 for(let k=Math.floor(low/2)*2+2;k<high;k+=2){
  const t=(k-start)/d
  if(ctx.ground.at(a.x+t*dx,a.z+t*dz)>=a.y+t*dy)return true
 }
 return false
}

function underground(a:Vec,b:Vec,ctx:Context){
 // Terrain triangles meet along grid lines and x+z diagonals.
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
 return gridLines(ctx,a,dx,dy,dz,a.x,dx)||gridLines(ctx,a,dx,dy,dz,a.z,dz)||
  gridLines(ctx,a,dx,dy,dz,a.x+a.z,dx+dz)||ctx.ground.at(a.x+.5*dx,a.z+.5*dz)>=a.y+.5*dy
}

const groups=['walls','headers','closure','furniture','parcels','coach','vehicles','outdoor','sight'] as const
type Group=typeof groups[number]|'interior'

function post(w:Barrier){
 return w.partition?w.partition.w<=1&&w.partition.d<=1:Math.hypot(w.a[0]-w.b[0],w.a[1]-w.b[1])+2*w.r<=1
}

function onFloor(f:Floor,p:Vec){
 if(!(p.y>=f.y&&p.y<=f.y+f.h))return false
 const q=f.toRoom([p.x,p.z])
 return f.contains(q[0],q[1])
}

// Collect only intersected faces, in the order of their first cell.
// Empty rays need neither a generator nor a set of nearby obstacles.
export function crossedBarriers(grid:Grid<Barrier>,a:Vec,b:Vec,skipCabins=false){
 const x=(a.x+b.x)/2,z=(a.z+b.z)/2,r=Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/2
 // Visit native cells directly in Grid.around order. A custom query
 // still controls its own contents and ordering.
 let i0=0,i1=0,j0=0,j1=0,custom:Barrier[]|undefined
 if(grid.around===Grid.prototype.around){
  if(!grid.cells.size)return
  const s=grid.size
  i0=Math.floor((x-r)/s);i1=Math.floor((x+r)/s)
  j0=Math.floor((z-r)/s);j1=Math.floor((z+r)/s)
 }else custom=[...grid.around(x,z,r)]
 // Keep the padded bounds from Bounds.line as a broad phase. Testing
 // the whole square of cells in order still fixes the first-hit IDs.
 const left=Math.min(a.x,b.x)-.65,right=Math.max(a.x,b.x)+.65
 const front=Math.min(a.z,b.z)-.65,back=Math.max(a.z,b.z)+.65
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
 const lengthSq=dx*dx+dz*dz
 // Keep the exact test for vertical rays and extreme scales where
 // squared products could underflow or overflow.
 const length=lengthSq>Number.EPSILON&&lengthSq<Number.MAX_SAFE_INTEGER?Math.sqrt(lengthSq):0
 let seen:Set<Barrier>|undefined
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
  const cell=custom??grid.cells.get(i*16384+j)
  if(!cell)continue
  for(let k=0;k<cell.length;k++){
   const w=cell[k]
   if(skipCabins&&(w.traffic&&w.camera||w.railCabin))continue
   const p=w.a,q=w.b,pad=w.r,px=p[0],pz=p[1]
   const extent=Math.abs(q[0]-px)+Math.abs(q[1]-pz)
   if(length&&(extent===0||extent>=Number.EPSILON&&extent<Number.MAX_SAFE_INTEGER)){
    const sx=px-a.x,sz=pz-a.z,ex=q[0]-a.x,ez=q[1]-a.z
    // Across the ray, the wall projects to the interval between these
    // cross products, widened by its radius. Compare twice its midpoint
    // to its full width, leaving slack for near-tangent roundoff in cap.
    const from=sx*dz-sz*dx,to=ex*dz-ez*dx
    const limit=length*(Math.abs(pad)+1e-7*(1+Math.abs(sx)+Math.abs(sz)+extent))
    if(Math.abs(from+to)>Math.abs(from-to)+2*limit)continue
    // Along the ray, only the part within the wall's height can hit.
    // Dot products use squared length units, so scale the ray interval.
    let lo=0,hi=lengthSq
    if(dy){
     const u=(w.base-a.y)/dy,v=(w.top-a.y)/dy
     lo=lengthSq*Math.max(0,Math.min(u,v))
     hi=lengthSq*Math.min(1,Math.max(u,v))
    }else if(a.y<w.base||a.y>w.top)continue
    const start=sx*dx+sz*dz,end=ex*dx+ez*dz
    if(Math.min(start,end)>hi+limit||Math.max(start,end)<lo-limit)continue
   }
   if(px>right+pad&&q[0]>right+pad||px<left-pad&&q[0]<left-pad)continue
   if(pz>back+pad&&q[1]>back+pad||pz<front-pad&&q[1]<front-pad)continue
   if(seen?.has(w)||!crosses(a,b,w))continue
   // Deduplicate barriers, preserving distinct faces of a shared partition.
   seen??=new Set()
   seen.add(w)
  }
 }
 return seen
}

type Vehicles=(ctx:Context,a:Vec,b:Vec,layers:Layer[])=>void
type Trace={room:Context['rooms']['active'],ids?:WeakMap<object,string>,count:number}

function inside(room:NonNullable<Trace['room']>,x:number,z:number){
 return inRing(x,z,room.outer)&&!room.holes.some(h=>inRing(x,z,h))
}

function within(room:Trace['room'],p:Vec){
 if(!room||!(p.y>=room.y&&p.y<=room.y+room.h))return false
 const [x,z]=room.toRoom([p.x,p.z])
 return inside(room,x,z)
}

function walls(state:Trace,name:Group,grid:Grid<Barrier>,a:Vec,b:Vec,layers:Layer[],skipCabins=false){
 const hits=crossedBarriers(grid,a,b,skipCabins)
 if(!hits)return
 for(const w of hits){
  const part=w.partition??w
  let id=state.ids?.get(part)
  if(!id){
   state.ids??=new WeakMap()
   id=name+'/'+ ++state.count
   state.ids.set(part,id)
  }
  layers.push({id,kind:name==='vehicles'||name==='coach'?'panel':name==='closure'?'door':name==='outdoor'&&post(w)?'post':'wall'})
 }
}

function trace(state:Trace,ctx:Context,a:Vec,b:Vec,vehicles?:Vehicles,floors?:Map<string,Floor>){
 const {room}=state
 const layers:Layer[]=[],phys=ctx.physics
 for(const name of groups){
  const grid=phys[name]?.grid
  if(grid)walls(state,name,grid,a,b,layers,!!vehicles&&name==='vehicles')
 }
 vehicles?.(ctx,a,b,layers)
 // In a shared room the surrounding terrain may lie above the floor.
 let indoors=within(room,a)&&within(room,b)
 if(floors)for(const f of floors.values()){
  if(!indoors&&b.y>=f.y&&b.y<=f.y+f.h&&onFloor(f,a)&&onFloor(f,b))indoors=true
  const rect=f.rect
  if(Math.min(a.x,b.x)>rect[2]||Math.max(a.x,b.x)<rect[0]||Math.min(a.z,b.z)>rect[3]||Math.max(a.z,b.z)<rect[1]||
   Math.min(a.y,b.y)>f.y+f.h||Math.max(a.y,b.y)<f.y)continue
  for(let i=0;i<2;i++){
   const bounds=i?f.barriers:f.sight
   if(bounds!==phys.sight&&bounds!==phys.furniture)walls(state,'interior',bounds.grid,a,b,layers)
  }
  for(let i=0;i<2;i++){
   const y=i?f.y+f.h:f.y
   const k=(y-a.y)/(b.y-a.y)
   if(!(k>0&&k<1))continue
   const [x,z]=f.toRoom([a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k])
   if(f.contains(x,z)&&!f.floorVoids.some(h=>inRing(x,z,h)))layers.push({id:'slab/'+y,kind:'floor'})
  }
 }
 if(room&&!floors)for(let i=0;i<2;i++){
  const y=i?room.y+room.h:room.y
  const t=(y-a.y)/(b.y-a.y)
  if(!(t>0&&t<1))continue
  const [x,z]=room.toRoom([a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t])
  if(inside(room,x,z)&&!room.floorVoids.some(h=>inRing(x,z,h)))layers.push({id:'slab/'+y,kind:'floor'})
 }
 if(!indoors&&underground(a,b,ctx))layers.push({id:'ground',kind:'terrain'})
 return layers
}

// One-off light probes own their layer list and start a fresh ID sequence.
export function rayLayers(ctx:Context,a:Vec,b:Vec,vehicles?:Vehicles,floors?:Map<string,Floor>){
 return trace({room:ctx.rooms.active,count:0},ctx,a,b,vehicles,floors)
}

export function liveScene(ctx:Context,local:Frame['local'],vehicles?:Vehicles,floors?:Map<string,Floor>):Scene{
 const room=ctx.rooms.active,state:Trace={room,count:0}
 const hits=(a:Vec,b:Vec)=>trace(state,ctx,a,b,vehicles,floors)
 const sky=sunlight.get(ctx.city)
 function daylight(p:Vec){
  const reading=sky?.(p)
  const [east,up,south]=reading?.sun??[local.east,local.up,local.south]
  return {hits,altitude:reading?.altitude??local.altitude,shadow:()=>up>0&&
   hits(p,{x:p.x+east*40,y:p.y+up*40,z:p.z+south*40}).some(h=>h.kind!=='clear'&&h.kind!=='open')}
 }
 return {hits,altitude:local.altitude,sky:local.sky,shadow:p=>daylight(p).shadow(),light(p){
  if(!room||!within(room,p)){
   if(floors)for(const f of floors.values())if(onFloor(f,p))return 0
   return light(daylight(p),p)
  }
  const image=ctx.gfx.lights.maps.get(room.l.b.id+'_'+room.level)?.sampler.value.image
  if(!(image instanceof HTMLImageElement))return 0
  const [x,z]=room.toRoom([p.x,p.z]),[l,t,r,b]=room.bounds
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  if(!c)return 0
  c.drawImage(image,Math.floor(clamp((x-l)/(r-l))*image.width),Math.floor(clamp((z-t)/(b-t))*image.height),1,1,0,0,1,1)
  return c.getImageData(0,0,1,1).data[0]/255
 }}
}
