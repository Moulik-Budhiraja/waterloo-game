import type {Barrier,Physics} from '../../physics.ts'
import {Grid} from '../../geo.ts'
export type Point=Readonly<{x:number,y:number,z:number}>
export type Space={base:Point,aim:Point,contact?:Point,path?:readonly Point[],reach:number,allowance:number,radius:number,terminal?:Barrier}
export class LocalIndex<T extends object>{
  private grid=new Grid<T>(12)
  private cells=new Map<T,number[]>()
  put(item:T,p:Point,r:number){
    if(![p.x,p.z,r].every(Number.isFinite)||r<0)throw Error('Invalid bounds')
    this.remove(item)
    const keys:number[]=[]
    for(let i=Math.floor((p.x-r)/12);i<=Math.floor((p.x+r)/12);i++)
      for(let j=Math.floor((p.z-r)/12);j<=Math.floor((p.z+r)/12);j++)keys.push(i*16384+j)
    this.cells.set(item,keys)
    this.grid.add(item,p.x,p.z,r)
  }
  remove(item:T){
    for(const key of this.cells.get(item)??[]){
      const cell=this.grid.cells.get(key)!
      cell.splice(cell.indexOf(item),1)
      if(!cell.length)this.grid.cells.delete(key)
    }
    this.cells.delete(item)
  }
  near(p:Point):readonly T[]{return this.grid.at(p.x,p.z)??[]}
}

// Clip by height, then find the minimum horizontal distance between two closed segments.
export function intersects(p:Point,q:Point,w:Barrier){
  let lo=0,hi=1
  const dy=q.y-p.y
  if(!dy){if(p.y<w.base||p.y>w.top)return false}
  else{
    const a=(w.base-p.y)/dy,b=(w.top-p.y)/dy
    lo=Math.max(0,Math.min(a,b));hi=Math.min(1,Math.max(a,b))
    if(lo>hi)return false
  }
  const x=p.x+(q.x-p.x)*lo,z=p.z+(q.z-p.z)*lo
  const u=p.x+(q.x-p.x)*hi,v=p.z+(q.z-p.z)*hi
  const [a,b]=w.a,[c,d]=w.b
  const det=(u-x)*(d-b)-(v-z)*(c-a)
  if(det){
    const t=((a-x)*(d-b)-(b-z)*(c-a))/det,s=((a-x)*(v-z)-(b-z)*(u-x))/det
    if(t>=0&&t<=1&&s>=0&&s<=1)return true
  }
  function close(px:number,pz:number,x:number,z:number,u:number,v:number){
    const dx=u-x,dz=v-z
    const t=Math.max(0,Math.min(1,((px-x)*dx+(pz-z)*dz)/(dx*dx+dz*dz||1)))
    return (px-x-t*dx)**2+(pz-z-t*dz)**2<=w.r*w.r
  }
  return close(x,z,a,b,c,d)||close(u,v,a,b,c,d)||close(a,b,x,z,u,v)||close(c,d,x,z,u,v)
}
export function clear(phys:Physics,p:Point,q:Point,terminal?:Barrier){
  if(!phys.walls||phys.current&&!phys.viewCast)return false
  if(phys.viewCast&&phys.viewCast(p.x,p.y,p.z,q.x,q.y,q.z)<1)return false
  const x=(p.x+q.x)/2,z=(p.z+q.z)/2,r=Math.max(Math.abs(p.x-q.x),Math.abs(p.z-q.z))/2
  for(const bounds of [phys.walls,phys.headers,phys.sight,phys.closure,phys.furniture,phys.coach,phys.outdoor,phys.vehicles,phys.parcels]){
    if(!bounds)continue
    for(const wall of bounds.grid.around(x,z,r)){
      if(wall!==terminal&&intersects(p,q,wall))return false
    }
  }
  return true
}
