import {DataUtils,Triangle,Vector3} from 'three'
import type {Face} from './trace.ts'
import type {Point,RGB} from './index.ts'

// Direct evaluation instead of interpolating two cubes through a wall.
// The unused BA channels of the contact page hold two nested distance
// fields. Store materials and planes, never yesterday's illumination.
export const detail={side:144,rows:40,pitch:.25,base:-3,offset:0}
export const district={side:112,rows:36,pitch:1,base:-8,offset:detail.side**2*detail.rows}
export const volumeEnd=district.offset+district.side**2*district.rows
const half=DataUtils.toHalfFloat
const quant=(c:number,n:number)=>Math.round(Math.sqrt(Math.max(0,Math.min(1,c)))*n)
function albedo(c:RGB){
  return half(1+quant(c[0],15)+16*quant(c[1],15)+256*quant(c[2],7))
}

// Project each triangle down its dominant axis, keeping plane position
// inside the cell. Test foliage at the same barycentrics as the ray index.
export function volume(data:Uint16Array,faces:Face[],centre:Point,grid:typeof detail,progress:(stage:string)=>void){
  const {side:s,rows,pitch,offset,base}=grid,extent=s*s*rows
  const origin=new Vector3(centre.x-s*pitch/2,centre.y+base,centre.z-s*pitch/2)
  const distance=new Uint8Array(extent).fill(127),rank=new Float32Array(extent)
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3(),tri=new Triangle(a,b,c)
  const axes=['x','y','z'] as const
  const end={x:s-1,y:rows-1,z:s-1},stride={x:1,y:s*s,z:s}
  const channel=(q:number)=>Math.round(2+2*Math.min(1,Math.max(-1,q)))
  let count=0
  for(const f of faces){
    if(f.dynamic)continue
    if(++count%100000===0)progress('volume'+s+'-'+count)
    a.subVectors(f.a,origin).divideScalar(pitch)
    b.subVectors(f.b,origin).divideScalar(pitch)
    c.subVectors(f.c,origin).divideScalar(pitch)
    if(Math.max(a.x,b.x,c.x)<0||Math.min(a.x,b.x,c.x)>=s||
       Math.max(a.y,b.y,c.y)<0||Math.min(a.y,b.y,c.y)>=rows||
       Math.max(a.z,b.z,c.z)<0||Math.min(a.z,b.z,c.z)>=s)continue
    tri.getNormal(n)
    const axis=Math.abs(n.x)>=Math.max(Math.abs(n.y),Math.abs(n.z))?0:Math.abs(n.y)>=Math.abs(n.z)?1:2
    const w=axes[axis],u=axes[(axis+1)%3],v=axes[(axis+2)%3]
    const du=b[u]-a[u],dv=b[v]-a[v],eu=c[u]-a[u],ev=c[v]-a[v],det=du*ev-eu*dv
    if(Math.abs(det)<1e-9)continue
    const l=Math.max(0,Math.ceil(Math.min(a[u],b[u],c[u])-.5)),r=Math.min(end[u],Math.floor(Math.max(a[u],b[u],c[u])-.5))
    const t=Math.max(0,Math.ceil(Math.min(a[v],b[v],c[v])-.5)),bottom=Math.min(end[v],Math.floor(Math.max(a[v],b[v],c[v])-.5))
    if(l>r||t>bottom)continue
    const type=f.code===8?3:f.code===175||f.code===145?4:f.transmission?2:f.code===3||f.code===12?1:0
    const encoded=(axis+3*(channel(n[u]/n[w])+5*channel(n[v]/n[w])+25*type))*5
    const colour=albedo(f.colour),area=Math.min(100,Math.abs(det))+(type>=3?101:0)
    for(let j=t;j<=bottom;j++)for(let i=l;i<=r;i++){
      const x=i+.5-a[u],y=j+.5-a[v],p=(x*ev-y*eu)/det,q=(y*du-x*dv)/det
      if(p<0||q<0||p+q>1.0000001||f.covered&&!f.covered(p,q))continue
      const h=a[w]+p*(b[w]-a[w])+q*(c[w]-a[w]),k=Math.floor(h)
      if(k<0||k>end[w])continue
      const index=i*stride[u]+j*stride[v]+k*stride[w]
      if(area<rank[index])continue
      rank[index]=area;distance[index]=0
      const texel=4*(offset+index)
      data[texel+2]=colour
      data[texel+3]=half(encoded+Math.floor((h-k)*5))
    }
  }
  // L1 distance is separable. Empty space can be skipped conservatively
  // along a unit ray with a bound on its speed in this metric.
  const slab=s*s
  for(let i=0;i<extent;i++){
    if(i%s)distance[i]=Math.min(distance[i],distance[i-1]+1)
    if(i%slab>=s)distance[i]=Math.min(distance[i],distance[i-s]+1)
    if(i>=slab)distance[i]=Math.min(distance[i],distance[i-slab]+1)
  }
  for(let i=extent-1;i>=0;i--){
    if((i+1)%s)distance[i]=Math.min(distance[i],distance[i+1]+1)
    if(i%slab<slab-s)distance[i]=Math.min(distance[i],distance[i+s]+1)
    if(i+slab<extent)distance[i]=Math.min(distance[i],distance[i+slab]+1)
    if(distance[i])data[4*(offset+i)+2]=half(-distance[i])
  }
}
