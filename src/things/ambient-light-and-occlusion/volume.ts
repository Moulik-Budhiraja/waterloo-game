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
const signedDistance=Uint16Array.from({length:128},(_,i)=>half(-i))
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
    // Cyclic projection onto YZ, ZX or XY. Use the same component
    // order for the triangle, the normal and the packed voxel address.
    let au,av,aw,bu,bv,bw,cu,cv,cw,nu,nv,nw
    if(axis===0){
      au=a.y;av=a.z;aw=a.x;bu=b.y;bv=b.z;bw=b.x;cu=c.y;cv=c.z;cw=c.x
      nu=n.y;nv=n.z;nw=n.x
    }else if(axis===1){
      au=a.z;av=a.x;aw=a.y;bu=b.z;bv=b.x;bw=b.y;cu=c.z;cv=c.x;cw=c.y
      nu=n.z;nv=n.x;nw=n.y
    }else{
      au=a.x;av=a.y;aw=a.z;bu=b.x;bv=b.y;bw=b.z;cu=c.x;cv=c.y;cw=c.z
      nu=n.x;nv=n.y;nw=n.z
    }
    const du=bu-au,dv=bv-av,eu=cu-au,ev=cv-av,det=du*ev-eu*dv
    if(Math.abs(det)<1e-9)return
    const l=Math.max(0,Math.ceil(Math.min(au,bu,cu)-.5)),r=Math.min((axis===0?rows:s)-1,Math.floor(Math.max(au,bu,cu)-.5))
    const t=Math.max(0,Math.ceil(Math.min(av,bv,cv)-.5)),bottom=Math.min((axis===2?rows:s)-1,Math.floor(Math.max(av,bv,cv)-.5))
    if(l>r||t>bottom)return
    const type=f.code===8?3:f.code===175||f.code===145?4:f.transmission?2:f.code===3||f.code===12?1:0
    const area=Math.min(100,Math.abs(det))+(type>=3?101:0)
    const dw=bw-aw,ew=cw-aw,last=(axis===1?rows:s)-1
    const su=axis===0?s*s:axis===1?s:1,sv=axis===0?s:axis===1?1:s*s,sw=axis===0?1:axis===1?s*s:s
    let encoded=-1,colour=0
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
      if(encoded<0){
        encoded=(axis+3*(channel(nu/nw)+5*channel(nv/nw)+25*type))*5
        colour=albedo(f.colour)
      }
      record.rank[at]=area
      record.colour[at]=colour
      record.plane[at]=half(encoded+Math.floor((h-k)*5))
    }
  },undefined,block=>{
    if(block.dynamic)return true
    const e=block.extent
    if(!e||!(e.x1<origin.x||e.x0-origin.x>=width||e.y1<origin.y||e.y0-origin.y>=height||
      e.z1<origin.z||e.z0-origin.z>=width))return false
    const before=count
    count+=block.indices.length/5
    const mark=Math.floor(count/100000)*100000
    if(mark>before)progress('volume'+s+'-'+mark)
    return true
  })
  // L1 distance is separable. The high byte identifies occupied cells,
  // whose distance stays zero throughout both sweeps.
  const row=4*s,slab=row*s
  let at=start
  for(let y=0;y<rows;y++)for(let z=0;z<s;z++)for(let x=0;x<s;x++,at+=4){
    if(data[at])continue
    let d=127
    if(x)d=Math.min(d,(data[at-4]&255)+1)
    if(z)d=Math.min(d,(data[at-row]&255)+1)
    if(y)d=Math.min(d,(data[at-slab]&255)+1)
    data[at]=d
  }
  for(let y=rows-1;y>=0;y--)for(let z=s-1;z>=0;z--)for(let x=s-1;x>=0;x--){
    at-=4
    let d=data[at]&255
    if(!d)continue
    if(x+1<s)d=Math.min(d,(data[at+4]&255)+1)
    if(z+1<s)d=Math.min(d,(data[at+row]&255)+1)
    if(y+1<rows)d=Math.min(d,(data[at+slab]&255)+1)
    data[at]=d
  }
  for(let i=0;i<extent;i++){
    const at=start+4*i
    if(data[at]&255)data[at]=signedDistance[data[at]]
    else{
      const slot=(data[at+1]<<7)|(data[at]>>>9),record=storage[slot>>>12]
      data[at]=record.colour[slot&4095]
      data[at+1]=record.plane[slot&4095]
    }
  }
}
