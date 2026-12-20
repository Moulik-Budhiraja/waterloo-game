import {Grid,distSq,local,bounds,type Pt,type Ring} from '../../geo.ts'
import type {Barrier,Physics} from '../../physics.ts'
import type {Room} from '../../room.ts'
import {crosses} from '../perception/scene.ts'
import type {Vec,Layer} from '../perception/senses.ts'
import type {Pane} from '../audio-system/panes.ts'

export type Aperture={left:number,right:number,base:number,top:number,transmission:number}
export type Obstacle=Barrier & {apertures?:Aperture[],slab?:Ring[]}
export function apertures(w:Barrier,panes:readonly Pane[]){
  const x=w.b[0]-w.a[0],z=w.b[1]-w.a[1],length=Math.hypot(x,z)
  if(!length)return []
  const across=([u,v]:Pt)=>((u-w.a[0])*x+(v-w.a[1])*z)/length
  const depth=([u,v]:Pt)=>((u-w.a[0])*z-(v-w.a[1])*x)/length
  const list:Aperture[]=[]
  for(const {a,b,base,top} of panes){
    if(base>=w.top||top<=w.base||Math.max(Math.abs(depth(a)),Math.abs(depth(b)))>.36)continue
    const u=across(a),v=across(b),left=Math.max(0,Math.min(u,v)),right=Math.min(length,Math.max(u,v))
    if(left<right)list.push({left,right,base,top,transmission:.8})
  }
  return list
}
export function through(a:Vec,b:Vec,w:Obstacle){
  if(!w.apertures)return 0
  const x=w.b[0]-w.a[0],z=w.b[1]-w.a[1],dx=b.x-a.x,dz=b.z-a.z
  const t=((w.a[0]-a.x)*z-(w.a[1]-a.z)*x)/(dx*z-dz*x)
  if(!(t>0&&t<1))return 0
  const y=a.y+t*(b.y-a.y),u=((a.x+t*dx-w.a[0])*x+(a.z+t*dz-w.a[1])*z)/Math.hypot(x,z)
  return w.apertures.find(q=>u>=q.left&&u<=q.right&&y>=q.base&&y<=q.top)?.transmission??0
}

// Do not change collision shapes. Match the envelope to each wall once and
// intersect the plane at the actual hit height, not at either ray endpoint.
export class Optics {
  private panes=new Map<number,readonly Pane[]>()
  private cache=new WeakMap<Barrier,Obstacle>()
  readonly slabs=new Grid<Obstacle>(12)
  reset(panes:Map<number,readonly Pane[]>,rooms:Iterable<Room>){
    this.panes=panes
    this.cache=new WeakMap()
    this.slabs.cells.clear()
    for(const r of rooms){
      const slab=[r.outer,...r.holes,...r.floorVoids].map(ring=>ring.map(p=>local(...r.origin,r.yaw,...p)))
      const box=bounds(slab[0])
      for(const y of [r.y,r.y+r.h]){
        this.slabs.addBox({slab,a:[box[0],box[1]],b:[box[2],box[3]],base:y,top:y,r:0,camera:false},box)
      }
    }
  }
  wall(w:Barrier):Obstacle{
    const panes=w.owner&&this.panes.get(w.owner.b.id)
    if(!panes?.length)return w
    let value=this.cache.get(w)
    if(!value){
      const openings=apertures(w,panes)
      value=openings.length?{...w,apertures:openings}:w
      this.cache.set(w,value)
    }
    return value
  }
  trace(a:Vec,b:Vec,physics:Physics,layers:Layer[]){
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2,r=Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z))/2
    for(const bounds of [physics.walls,physics.headers]){
      for(const w of new Set(bounds.grid.around(x,z,r))){
        if(!crosses(a,b,w))continue
        if(distSq(a.x,a.z,w.a,w.b)<=w.r*w.r&&a.y>=w.base&&a.y<=w.top)continue
        const mask=through(a,b,this.wall(w))
        layers.push({kind:mask?'clear':'wall',id:'envelope/'+layers.length})
      }
    }
  }
}
