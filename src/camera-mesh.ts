import type {Room} from './room.ts'
import type {BufferGeometry} from 'three'

// Collision shapes deliberately leave clearance at doors and don't include
// many thin surfaces. Intersect the final camera arm with the corresponding
// opaque triangles as well. Keep one index per occupied floor, in local metres.
const cell=(u:number)=>Math.floor(u*.5)
const key=(x:number,y:number,z:number)=>x+z*2048+y*4194304
type Position=ArrayLike<number>
export class CameraMesh {
  cells=new Map<number,number[]>()
  p:Position
  indices:Position
  constructor(p:Position,indices:Position){
    this.p=p;this.indices=indices
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
      const x0=cell(Math.min(p[a],p[b],p[c])),x1=cell(Math.max(p[a],p[b],p[c]))
      const y0=cell(Math.min(p[a+1],p[b+1],p[c+1])),y1=cell(Math.max(p[a+1],p[b+1],p[c+1]))
      const z0=cell(Math.min(p[a+2],p[b+2],p[c+2])),z1=cell(Math.max(p[a+2],p[b+2],p[c+2]))
      for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
        const id=key(x,y,z)
        let bucket=this.cells.get(id)
        if(!bucket)this.cells.set(id,bucket=[])
        bucket.push(i)
      }
    }
  }
  // Return unique triangle offsets for swept volumes in mesh-local metres.
  *facesIn(x:number,y:number,z:number,u:number,v:number,w:number){
    const seen=new Set<number>()
    for(let i=cell(x);i<=cell(u);i++)for(let j=cell(y);j<=cell(v);j++)for(let k=cell(z);k<=cell(w);k++){
      const bucket=this.cells.get(key(i,j,k))
      if(bucket)for(const offset of bucket)if(!seen.has(offset)){seen.add(offset);yield offset}
    }
  }
  // Möller–Trumbore, both sides. The parameter is a fraction of the arm,
  // allowing the vertical offset and the shoulder to contract together.
  cast(x:number,y:number,z:number,u:number,v:number,w:number,limit=1){
    const p=this.p,I=this.indices
    const x0=cell(Math.min(x,u)),x1=cell(Math.max(x,u))
    const y0=cell(Math.min(y,v)),y1=cell(Math.max(y,v))
    const z0=cell(Math.min(z,w)),z1=cell(Math.max(z,w))
    const dx=u-x,dy=v-y,dz=w-z
    const near=.039/Math.hypot(dx,dy,dz)
    for(let ix=x0;ix<=x1;ix++)for(let iy=y0;iy<=y1;iy++)for(let iz=z0;iz<=z1;iz++){
      const bucket=this.cells.get(key(ix,iy,iz))
      if(!bucket)continue
      for(const i of bucket){
        const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3
        const ex=p[b]-p[a],ey=p[b+1]-p[a+1],ez=p[b+2]-p[a+2]
        const fx=p[c]-p[a],fy=p[c+1]-p[a+1],fz=p[c+2]-p[a+2]
        const hx=dy*fz-dz*fy,hy=dz*fx-dx*fz,hz=dx*fy-dy*fx
        const det=ex*hx+ey*hy+ez*hz
        if(Math.abs(det)<1e-10)continue
        const sx=x-p[a],sy=y-p[a+1],sz=z-p[a+2]
        const l=(sx*hx+sy*hy+sz*hz)/det
        if(l<0||l>1)continue
        const qx=sy*ez-sz*ey,qy=sz*ex-sx*ez,qz=sx*ey-sy*ex
        const m=(dx*qx+dy*qy+dz*qz)/det
        if(m<0||m+l>1)continue
        const t=(fx*qx+fy*qy+fz*qz)/det
        if(t>near&&t<limit)limit=t
      }
    }
    return limit
  }
}
// A lecture stage, atrium or service stair can extend several metres
// below its owning floor. Cull against the actual room meshes before
// building the more expensive camera index for a visible level.
const vertical=new WeakMap<Room,[number,number]>()
function visibleHeight(part:Room,y:number,v:number){
  let range=vertical.get(part)
  if(!range){
    let low=Infinity,high=-Infinity
    for(const pts of [part.body?.getAttribute('position').array??part.m.positions,
      part.glazing?.getAttribute('position').array??part.glass.positions]){
      for(let i=1;i<pts.length;i+=3){
        if(pts[i]<low)low=pts[i]
        if(pts[i]>high)high=pts[i]
      }
    }
    range=[part.y+low-.003,part.y+high+.003]
    vertical.set(part,range)
  }
  return Math.max(y,v)>=range[0]&&Math.min(y,v)<=range[1]
}
export function viewCast(r:Room,x:number,y:number,z:number,u:number,v:number,w:number){
  let t=1
  const test=(room:Room)=>{
    const [px,pz]=room.toRoom([x,z]),[qx,qz]=room.toRoom([u,w])
    for(const part of room.layers??[room]){
      if(!part.group.visible||!visibleHeight(part,y,v))continue
      if(!part.lens)part.lens=surface(part,part.body)
      t=part.lens.cast(px,y-part.y,pz,qx,v-part.y,qz,t)
      if(part.glazing||part.glass.indices.length){
        if(!part.glassLens)part.glassLens=part.glazing?surface(part,part.glazing):
          new CameraMesh(part.glass.positions,part.glass.indices)
        t=part.glassLens.cast(px,y-part.y,pz,qx,v-part.y,qz,t)
      }
    }
  }
  test(r)
  if(r.joined)test(r.joined)
  return t
}
function surface(part:Room,g?:BufferGeometry){
  return g?new CameraMesh(g.getAttribute('position').array,g.index!.array):new CameraMesh(part.m.positions,part.m.indices)
}
