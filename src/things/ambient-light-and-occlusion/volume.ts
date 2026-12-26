import {DataUtils,Triangle,Vector3} from 'three'
import type {Face} from './trace.ts'
import {eachFace,type PageFaces} from './triangles.ts'
import type {Point,RGB} from './index.ts'

// Direct evaluation instead of interpolating two cubes through a wall.
// The unused BA channels of the contact page hold two nested distance
// fields. Store materials and planes, never yesterday's illumination.
export const detail={side:144,rows:40,pitch:.25,base:-3,offset:0}
export const district={side:112,rows:36,pitch:1,base:-8,offset:detail.side**2*detail.rows}
export const volumeEnd=district.offset+district.side**2*district.rows
const half=DataUtils.toHalfFloat
export type VoxelStorage={rank:Float32Array,colour:Uint16Array,plane:Uint16Array}[]
const quant=(c:number,n:number)=>Math.round(Math.sqrt(Math.max(0,Math.min(1,c)))*n)
function albedo(c:RGB){
  return half(1+quant(c[0],15)+16*quant(c[1],15)+256*quant(c[2],7))
}

// Project each triangle down its dominant axis, keeping plane position
// inside the cell. Test foliage at the same barycentrics as the ray index.
export function volume(data:Uint16Array,faces:Face[]|PageFaces,centre:Point,grid:typeof detail,progress:(stage:string)=>void,storage:VoxelStorage=[]){
  const {side:s,rows,pitch,offset,base}=grid,extent=s*s*rows
  const origin=new Vector3(centre.x-s*pitch/2,centre.y+base,centre.z-s*pitch/2)
  const width=s*pitch,height=rows*pitch
  // Most voxels are empty. Keep a rank and the winning surface only for
  // occupied ones. While rasterising, BA holds a handle to that record.
  // A holds the upper bits of the slot. The top seven bits of B hold
  // its low bits, then an occupancy flag and a byte for the distance.
  const start=4*offset+2
  for(let i=0;i<extent;i++)data[start+4*i]=0
  let occupied=0
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3(),tri=new Triangle(a,b,c)
  const axes=['x','y','z'] as const
  const end={x:s-1,y:rows-1,z:s-1},stride={x:1,y:s*s,z:s}
  const channel=(q:number)=>Math.round(2+2*Math.min(1,Math.max(-1,q)))
  let count=0
  eachFace(faces,f=>{
    if(f.dynamic)return
    if(++count%100000===0)progress('volume'+s+'-'+count)
    const ax=f.a.x-origin.x,bx=f.b.x-origin.x,cx=f.c.x-origin.x
    if(ax<0&&bx<0&&cx<0||ax>=width&&bx>=width&&cx>=width)return
    const ay=f.a.y-origin.y,by=f.b.y-origin.y,cy=f.c.y-origin.y
    if(ay<0&&by<0&&cy<0||ay>=height&&by>=height&&cy>=height)return
    const az=f.a.z-origin.z,bz=f.b.z-origin.z,cz=f.c.z-origin.z
    if(az<0&&bz<0&&cz<0||az>=width&&bz>=width&&cz>=width)return
    a.set(ax,ay,az).divideScalar(pitch)
    b.set(bx,by,bz).divideScalar(pitch)
    c.set(cx,cy,cz).divideScalar(pitch)
    tri.getNormal(n)
    const axis=Math.abs(n.x)>=Math.max(Math.abs(n.y),Math.abs(n.z))?0:Math.abs(n.y)>=Math.abs(n.z)?1:2
    const w=axes[axis],u=axes[(axis+1)%3],v=axes[(axis+2)%3]
    const au=a[u],av=a[v],aw=a[w],bu=b[u],bv=b[v],cu=c[u],cv=c[v]
    const du=bu-au,dv=bv-av,eu=cu-au,ev=cv-av,det=du*ev-eu*dv
    if(Math.abs(det)<1e-9)return
    const l=Math.max(0,Math.ceil(Math.min(au,bu,cu)-.5)),r=Math.min(end[u],Math.floor(Math.max(au,bu,cu)-.5))
    const t=Math.max(0,Math.ceil(Math.min(av,bv,cv)-.5)),bottom=Math.min(end[v],Math.floor(Math.max(av,bv,cv)-.5))
    if(l>r||t>bottom)return
    const type=f.code===8?3:f.code===175||f.code===145?4:f.transmission?2:f.code===3||f.code===12?1:0
    const encoded=(axis+3*(channel(n[u]/n[w])+5*channel(n[v]/n[w])+25*type))*5
    const colour=albedo(f.colour),area=Math.min(100,Math.abs(det))+(type>=3?101:0)
    const dw=b[w]-aw,ew=c[w]-aw,last=end[w],su=stride[u],sv=stride[v],sw=stride[w]
    for(let j=t;j<=bottom;j++)for(let i=l;i<=r;i++){
      const x=i+.5-au,y=j+.5-av,p=(x*ev-y*eu)/det,q=(y*du-x*dv)/det
      if(p<0||q<0||p+q>1.0000001||f.covered&&!f.covered(p,q))continue
      const h=aw+p*dw+q*ew,k=Math.floor(h)
      if(k<0||k>last)continue
      const index=i*su+j*sv+k*sw
      const texel=start+4*index
      let slot:number
      const old=data[texel]
      if(old)slot=(data[texel+1]<<7)|(old>>>9)
      else{
        slot=occupied++
        data[texel]=256|((slot&127)<<9)
        data[texel+1]=slot>>>7
      }
      const record=storage[slot>>>12]??={rank:new Float32Array(4096),colour:new Uint16Array(4096),plane:new Uint16Array(4096)}
      const at=slot&4095
      if(old&&area<record.rank[at])continue
      record.rank[at]=area
      record.colour[at]=colour
      record.plane[at]=half(encoded+Math.floor((h-k)*5))
    }
  })
  // L1 distance is separable. The high byte identifies occupied cells,
  // whose distance stays zero throughout both sweeps.
  const slab=s*s
  for(let i=0;i<extent;i++){
    const at=start+4*i
    if(data[at])continue
    let d=127
    if(i%s)d=Math.min(d,(data[at-4]&255)+1)
    if(i%slab>=s)d=Math.min(d,(data[at-4*s]&255)+1)
    if(i>=slab)d=Math.min(d,(data[at-4*slab]&255)+1)
    data[at]=d
  }
  for(let i=extent-1;i>=0;i--){
    const at=start+4*i
    let d=data[at]&255
    if(!d)continue
    if((i+1)%s)d=Math.min(d,(data[at+4]&255)+1)
    if(i%slab<slab-s)d=Math.min(d,(data[at+4*s]&255)+1)
    if(i+slab<extent)d=Math.min(d,(data[at+4*slab]&255)+1)
    data[at]=d
  }
  for(let i=0;i<extent;i++){
    const at=start+4*i
    if(data[at]&255)data[at]=half(-data[at])
    else{
      const slot=(data[at+1]<<7)|(data[at]>>>9),record=storage[slot>>>12]
      data[at]=record.colour[slot&4095]
      data[at+1]=record.plane[slot&4095]
    }
  }
}
