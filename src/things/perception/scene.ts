import type {Floor} from './rooms.ts'
import type {Context,Frame} from '../feature-modules/index.ts'
import type {Barrier} from '../../physics.ts'
import {inRing} from '../../geo.ts'
import {clamp,light,type Vec,type Scene,type Layer} from './senses.ts'
import {sunlight} from '../sun-moon-ephemeris/live.ts'

// Intersection of the open ray interval with a closed, finite cylinder or wall capsule.
export function crosses(a:Vec,b:Vec,w:Barrier){
 let lo=0,hi=1
 function clip(x:number,d:number,min:number,max:number){
  if(!d)return x>=min&&x<=max
  const u=(min-x)/d,v=(max-x)/d
  lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
  return lo<=hi&&lo<1&&hi>0
 }
 if(!clip(a.y,b.y-a.y,w.base,w.top))return false
 const x=a.x-w.a[0],z=a.z-w.a[1],dx=b.x-a.x,dz=b.z-a.z
 const u=w.b[0]-w.a[0],v=w.b[1]-w.a[1],len=Math.hypot(u,v)
 function cap(x:number,z:number){
  const A=dx*dx+dz*dz,B=dx*x+dz*z,C=x*x+z*z-w.r*w.r
  if(!A)return C<=0
  const root=Math.sqrt(B*B-A*C),l=Math.max(lo,(-B-root)/A),h=Math.min(hi,(-B+root)/A)
  return l<=h&&l<1&&h>0
 }
 return cap(x,z)||cap(x-u,z-v)||len>0&&clip(x*u+z*v,dx*u+dz*v,0,len*len)&&clip(x*v-z*u,dx*v-dz*u,-w.r*len,w.r*len)
}
function underground(a:Vec,b:Vec,ctx:Context){
 // Terrain triangles meet along grid lines and x+z diagonals.
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
 const below=(t:number)=>ctx.ground.at(a.x+t*dx,a.z+t*dz)>=a.y+t*dy
 for(const [start,d] of [[a.x,dx],[a.z,dz],[a.x+a.z,dx+dz]]){
  const low=Math.min(start,start+d),high=Math.max(start,start+d)
  for(let k=Math.floor(low/2)*2+2;k<high;k+=2)if(below((k-start)/d))return true
 }
 return below(.5)
}
export function liveScene(ctx:Context,local:Frame['local'],vehicles?:(ctx:Context,a:Vec,b:Vec,layers:Layer[])=>void,floors?:Map<string,Floor>):Scene{
 const ids=new WeakMap<object,string>()
 let count=0
 const room=ctx.rooms.active
 const inside=(p:Vec)=>{
  if(!room)return false
  const [x,z]=room.toRoom([p.x,p.z])
  return inRing(x,z,room.outer)&&!room.holes.some(h=>inRing(x,z,h))
 }
 const within=(p:Vec)=>!!room&&p.y>=room.y&&p.y<=room.y+room.h&&inside(p)
 /** Whether two points are in one room, on a floor of its own. */
 const indoors=(a:Vec,b:Vec)=>within(a)&&within(b)||
  !!floors&&[...floors.values()].some(f=>[a,b].every(p=>p.y>=f.y&&p.y<=f.y+f.h&&f.contains(...f.toRoom([p.x,p.z]))))
 const hits=(a:Vec,b:Vec)=>{
  const layers:Layer[]=[],phys=ctx.physics
  for(const name of ['walls','headers','closure','furniture','parcels','coach','vehicles','outdoor','sight'] as const){
   const grid=phys[name]?.grid
   if(!grid)continue
   const radius=Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/2
   for(const w of new Set(grid.around((a.x+b.x)/2,(a.z+b.z)/2,radius))){
    if(vehicles&&name==='vehicles'&&(w.traffic&&w.camera||w.railCabin))continue
    if(!crosses(a,b,w))continue
    const part=w.partition??w
    if(!ids.has(part))ids.set(part,name+'/'+ ++count)
    const post=w.partition?w.partition.w<=1&&w.partition.d<=1:Math.hypot(w.a[0]-w.b[0],w.a[1]-w.b[1])+2*w.r<=1
    layers.push({id:ids.get(part)!,kind:name==='vehicles'||name==='coach'?'panel':name==='closure'?'door':name==='outdoor'&&post?'post':'wall'})
   }
  }
  vehicles?.(ctx,a,b,layers)
  if(floors)for(const f of floors.values()){
   const [l,t,r,bottom]=f.rect
   if(Math.min(a.x,b.x)>r||Math.max(a.x,b.x)<l||Math.min(a.z,b.z)>bottom||Math.max(a.z,b.z)<t||
    Math.min(a.y,b.y)>f.y+f.h||Math.max(a.y,b.y)<f.y)continue
   for(const bounds of [f.sight,f.barriers]){
    if(bounds===phys.sight||bounds===phys.furniture)continue
    const radius=Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/2
    for(const w of new Set(bounds.grid.around((a.x+b.x)/2,(a.z+b.z)/2,radius))){
     if(!crosses(a,b,w))continue
     const part=w.partition??w
     if(!ids.has(part))ids.set(part,'interior/'+ ++count)
     layers.push({id:ids.get(part)!,kind:'wall'})
    }
   }
   for(const y of [f.y,f.y+f.h]){
    const k=(y-a.y)/(b.y-a.y)
    if(!(k>0&&k<1))continue
    const [x,z]=f.toRoom([a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k])
    if(f.contains(x,z)&&!f.floorVoids.some(h=>inRing(x,z,h)))layers.push({id:'slab/'+y,kind:'floor'})
   }
  }
  if(room&&!floors)for(const y of [room.y,room.y+room.h]){
   const t=(y-a.y)/(b.y-a.y)
   if(!(t>0&&t<1))continue
   const p={x:a.x+(b.x-a.x)*t,y,z:a.z+(b.z-a.z)*t},[x,z]=room.toRoom([p.x,p.z])
   if(inside(p)&&!room.floorVoids.some(h=>inRing(x,z,h)))layers.push({id:'slab/'+y,kind:'floor'})
  }
  // Inside one room there is a floor, and the ground around the building may lie above it.
  if(!indoors(a,b)&&underground(a,b,ctx))layers.push({id:'ground',kind:'terrain'})
  return layers
 }
 const sky=sunlight.get(ctx.city)
 function daylight(p:Vec){
  const reading=sky?.(p)
  const [east,up,south]=reading?.sun??[local.east,local.up,local.south]
  return {hits,altitude:reading?.altitude??local.altitude,shadow:()=>up>0&&
   hits(p,{x:p.x+east*40,y:p.y+up*40,z:p.z+south*40}).some(h=>h.kind!=='clear'&&h.kind!=='open')}
 }
 return {hits,altitude:local.altitude,sky:local.sky,shadow:p=>daylight(p).shadow(),light(p){
  if(!room||!within(p)){
   if(floors)for(const f of floors.values())if(p.y>=f.y&&p.y<=f.y+f.h&&f.contains(...f.toRoom([p.x,p.z])))return 0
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
