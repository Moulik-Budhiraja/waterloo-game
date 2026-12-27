import {Box3,InstancedMesh,Matrix4,Mesh,Vector3,type Object3D} from 'three'
import {ellipse,type Crown,type Position} from '../surface-weather-layer/film.ts'
import type {Room} from '../../room.ts'
import {hash} from '../material-library/catalog.ts'
import {sourceVersion} from '../level-of-detail/clip.ts'

export type Face={owner:number,code?:number,silver:boolean,id:string,a:Vector3,b:Vector3,c:Vector3,low:number,high:number}
type Hit={id:string,t:number,face:Face}
// One synchronous cover check can also test the receiver's extended tip.
// Reset the result before the next drop, even if a room ends the check.
export type LandingProbe={amount:number,hit?:Hit|null,survey?:symbol,
  ax?:number,ay?:number,az?:number,bx?:number,by?:number,bz?:number}
type Tree=NonNullable<ReturnType<typeof ellipse>>&{row:number,f:number}
type Cell={mask?:Mask,high:number,roof:number,faces:Face[],trees:Tree[],rooms?:Room[]}
const key=(x:number,z:number)=>Math.floor(x)*100000+Math.floor(z)
const pitch=96/448

// A dense cell can contain thousands of faces. The first 16 rows of bits
// index their height intervals. The other 16 cover quarter-metre squares
// for vertical tests. A set bit always gets the original exact check.
// Keep only numbers here so a survey can release its meshes and rooms.
type Mask={bits:Uint32Array,width:number,x:number,z:number,low:number,scale:number}
const bands=16
function band(y:number,low:number,scale:number){
  return Math.max(0,Math.min(bands-1,Math.floor((y-low)*scale)))
}
// The edge expressions are monotone in each coordinate. Test the
// extrema on the whole cell first, then on each quarter-metre square.
function overlaps(x:number,z:number,size:number,a:Vector3,ux:number,uz:number,vx:number,vz:number,area:number){
  const l=x-a.x,r=x+size-a.x,n=z-a.z,s=z+size-a.z
  const maxU=(ux>0?r:l)*ux+(uz>0?s:n)*uz
  if(maxU<0)return false
  const maxV=(vx>0?r:l)*vx+(vz>0?s:n)*vz
  if(maxV<0)return false
  const minU=(ux>0?l:r)*ux+(uz>0?n:s)*uz
  const minV=(vx>0?l:r)*vx+(vz>0?n:s)*vz
  return !(minU+minV>area)
}
function mask(cell:Cell,x:number,z:number){
  // Below half a word, scan directly. The table costs at most eight
  // bytes per face reference, including padding in the last word.
  if(cell.faces.length<16)return
  if(cell.mask)return cell.mask
  x=Math.floor(x);z=Math.floor(z)
  // Each square's bounds must be exactly representable.
  if(!Number.isSafeInteger((Math.abs(x)+1)*4)||!Number.isSafeInteger((Math.abs(z)+1)*4))return
  let low=Infinity
  for(const f of cell.faces)low=Math.min(low,f.low)
  const span=cell.roof-low,scale=span>0?bands/span:0
  if(!Number.isFinite(span)||!Number.isFinite(scale))return
  const width=Math.ceil(cell.faces.length/32),bits=new Uint32Array(width*(bands+16))
  for(let i=0;i<cell.faces.length;i++){
    const f=cell.faces[i],word=i>>>5,bit=1<<(i&31)
    const lo=band(f.low,low,scale),hi=band(f.high,low,scale)
    for(let j=lo;j<=hi;j++)bits[j*width+word]|=bit

    const {a,b,c}=f,bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z
    const normal=bz*cx-bx*cz
    if(normal===0)continue
    const sign=normal<0?1:-1,ux=sign*cz,uz=-sign*cx,vx=-sign*bz,vz=sign*bx
    const area=Math.abs(normal)
    if(!overlaps(x,z,1,a,ux,uz,vx,vz,area))continue
    for(let j=0;j<16;j++)if(overlaps(x+(j%4)/4,z+Math.floor(j/4)/4,.25,a,ux,uz,vx,vz,area))
      bits[(bands+j)*width+word]|=bit
  }
  return cell.mask={x,z,width,bits,low,scale}
}

// Consume each word from its low bit so ties retain survey order.
function nextFace(i:number,bits:number){
  return (i&~31)+31-Math.clz32(bits&-bits)
}

// Most drop queries are vertical. Project the two edge tests onto XZ
// before reading heights. Retain the ray's operation order at shared edges
// and the exact 35 cm clearance boundary, including for sloping roofs.
function heightAt(cell:Cell,x:number,z:number){
  const origin=cell.high+1
  let y=-Infinity
  const m=mask(cell,x,z)
  // Scale before subtracting the cell origin, including just west of zero.
  const row=m&&m.x===Math.floor(x)&&m.z===Math.floor(z)?
    m.width*(bands+(Math.floor(x*4)-m.x*4)+4*(Math.floor(z*4)-m.z*4)):-1
  for(let i=0,bits=0;i<cell.faces.length;i++){
    if(m&&row>=0){
      if(!(i&31))bits=m.bits[row+(i>>>5)]
      if(!bits){i|=31;continue}
      i=nextFace(i,bits)
      bits&=bits-1
    }
    const f=cell.faces[i]
    if(f.high<=y)continue
    const {a,b,c}=f
    const bx=b.x-a.x,bz=b.z-a.z,cx=c.x-a.x,cz=c.z-a.z
    const normal=bz*cx-bx*cz
    if(normal===0)continue
    const dx=x-a.x,dz=z-a.z,sign=normal<0?1:-1
    const u=sign*(dx*cz-dz*cx)
    if(u<0)continue
    const v=sign*(bx*dz-bz*dx)
    if(v<0||u+v>Math.abs(normal))continue
    const by=b.y-a.y,cy=c.y-a.y
    const distance=-sign*(dx*(by*cz-bz*cy)+(origin-a.y)*normal+dz*(bx*cy-by*cx))
    if(distance>=0)y=Math.max(y,origin-distance/Math.abs(normal))
  }
  return y
}

// A surface notification can come from a distant door, or just from the
// weather changing on a surface. Keep each mesh's occupied cells so only
// changed or retired meshes have to leave and re-enter the rain index.
type Patch={seen:symbol,rank:number,keys:Set<number>,water?:Face[]}
function snapshot(m:Mesh){
  const g=m.geometry,p=g.attributes.position,index=g.index,s=g.attributes.surface
  const poses=m instanceof InstancedMesh?m.instanceMatrix:undefined
  return {name:m.name,matrix:m.matrixWorld.clone(),g,p,array:p.array,
    s,codes:s?.array,material:s&&('data' in s?s.data.version:s.version),
    version:'data' in p?p.data.version:p.version,index,order:sourceVersion(index),indices:index?.array,
    start:g.drawRange.start,length:g.drawRange.count,poses,instances:poses?.version,count:m instanceof InstancedMesh?m.count:1}
}
type Snapshot=ReturnType<typeof snapshot>
function unchanged(r:Snapshot|undefined,m:Mesh){
  if(!r)return false
  const g=m.geometry,p=g.attributes.position,index=g.index,s=g.attributes.surface
  return r.g===g&&r.name===m.name&&r.p===p&&r.array===p.array&&
    r.s===s&&r.codes===s?.array&&r.material===(s&&('data' in s?s.data.version:s.version))&&
    r.version===('data' in p?p.data.version:p.version)&&r.index===index&&r.indices===index?.array&&
    r.order===sourceVersion(index)&&r.start===g.drawRange.start&&r.length===g.drawRange.count&&
    r.matrix.equals(m.matrixWorld)&&(!(m instanceof InstancedMesh)||
    (r.poses===m.instanceMatrix&&r.instances===m.instanceMatrix.version&&r.count===m.count))
}

// Intersect the open ellipse with the part of the segment below its lid.
// Tangencies are outside, including a point exactly at the rim.
export function enters(e:Tree,p:Position,q:Position){
  if(Math.min(p.y,q.y)>e.top)return false
  const x=p.x-e.x,z=p.z-e.z,dx=q.x-p.x,dz=q.z-p.z
  const a=e.a*x+e.b*z,b=e.c*x+e.d*z,u=e.a*dx+e.b*dz,v=e.c*dx+e.d*dz
  const lo=p.y>e.top?(p.y-e.top)/(p.y-q.y):0
  const hi=q.y>e.top?(e.top-p.y)/(q.y-p.y):1
  const t=Math.max(lo,Math.min(hi,-(a*u+b*v)/(u*u+v*v||1)))
  return (a+t*u)**2+(b+t*v)**2<1
}

// Most rain surveys cover a 65 by 65 metre square. Keep the live cells
// in row order too, so each drop can get its column without hashing it.
class Columns extends Map<number,Cell>{
  private tiles:(Cell|undefined)[]
  private left:number
  private front:number
  private stride:number
  constructor(x:number,z:number,radius:number){
    super()
    this.left=Math.floor(x-radius);this.front=Math.floor(z-radius)
    // Keep wider or non-local surveys sparse. In town, subtracting the
    // corner key gives an exact non-negative row and column offset.
    this.stride=radius>=0&&radius<=96&&Math.max(Math.abs(x),Math.abs(z))<=1e6?Math.ceil(2*radius)+1:0
    this.tiles=new Array(this.stride*this.stride)
  }
  private slot(k:number){
    if(!Number.isSafeInteger(k))return -1
    const n=k-(this.left*100000+this.front),i=Math.floor(n/100000),j=n-i*100000
    return i>=0&&i<this.stride&&j<this.stride?i*this.stride+j:-1
  }
  override set(k:number,cell:Cell){
    const i=this.slot(k)
    if(i>=0)this.tiles[i]=cell
    return super.set(k,cell)
  }
  override delete(k:number){
    const i=this.slot(k)
    if(i>=0)this.tiles[i]=undefined
    return super.delete(k)
  }
  override clear(){
    this.tiles.fill(undefined)
    super.clear()
  }
  at(x:number,z:number){
    const i=x-this.left,j=z-this.front,w=this.stride
    return i>=0&&i<w&&j>=0&&j<w?this.tiles[i*w+j]:this.get(x*100000+z)
  }
}

export class Cover {
  banks=new Map<string,readonly [number,number,number,number]>()
  private water:Face[][]=[]
  readonly cells:Columns
  // Retired meshes can disappear while a rain observer is idle. Only the
  // cell removal information needs to outlive the mesh and its buffers.
  private snapshots=new WeakMap<Mesh,Snapshot>()
  private patches=new Map<number,Patch>()
  private overlay=new Set<number>()
  // A room or revision reader may edit the survey between the two calls.
  // Direct mesh additions are also possible without a load.
  revision=Symbol()
  private survey=this.revision
  readonly x:number
  readonly z:number
  readonly radius:number
  constructor(x:number,z:number,radius=32){
    this.x=x;this.z=z;this.radius=radius
    this.cells=new Columns(x,z,radius)
  }
  private insert(x:number,z:number,X:number,Z:number,high:number,face?:Face,tree?:Tree,room?:Room,keys?:Set<number>){
    const r=this.radius
    for(let i=Math.floor(Math.max(this.x-r,x));i<=Math.min(this.x+r,X);i++)
      for(let j=Math.floor(Math.max(this.z-r,z));j<=Math.min(this.z+r,Z);j++){
        const k=key(i,j)
        let cell=this.cells.get(k)
        if(!cell)this.cells.set(k,cell={high,roof:-Infinity,faces:[],trees:[]})
        cell.high=Math.max(cell.high,high)
        if(face){
          cell.mask=undefined
          cell.faces.push(face)
          cell.roof=Math.max(cell.roof,high)
          keys?.add(k)
        }else this.overlay.add(k)
        if(tree)cell.trees.push(tree)
        if(room)(cell.rooms??=[]).push(room)
      }
  }
  tree(t:Crown){
    const e=ellipse(t)
    if(!e)return
    const r=Math.max(t.crown?.rx??3*t.sx,t.crown?.rz??3*t.sz)
    this.insert(t.x-r,t.z-r,t.x+r,t.z+r,e.top,undefined,{...e,row:t.row,f:t.foliage??1})
  }
  private edges({a,b,c}:Face){
    // Interior edges of the transformed water triangles cancel in pairs.
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      const A=u.toArray().join(','),B=v.toArray().join(','),key=A<B?A+'/'+B:B+'/'+A
      if(!this.banks.delete(key))this.banks.set(key,[u.x,u.z,v.x,v.z])
    }
  }
  mesh(m:Mesh,row?:Patch){
    if(!row)this.survey=Symbol()
    const g=m.geometry,pos=g.attributes.position,surface=g.attributes.surface,silver=m.name==='Silver Lake'
    if(!pos)return
    const a=new Vector3(),b=new Vector3(),c=new Vector3(),matrix=new Matrix4(),box=new Box3()
    const end=Math.min(g.index?.count??pos.count,g.drawRange.start+g.drawRange.count)
    const vertex=(v:Vector3,i:number)=>v.fromBufferAttribute(pos,g.index?g.index.getX(i):i).applyMatrix4(matrix)
    const l=this.x-this.radius,r=this.x+this.radius,n=this.z-this.radius,s=this.z+this.radius
    if(!g.boundingBox)g.computeBoundingBox()
    for(let j=0;j<(m instanceof InstancedMesh?m.count:1);j++){
      if(m instanceof InstancedMesh){m.getMatrixAt(j,matrix);matrix.premultiply(m.matrixWorld)}
      else matrix.copy(m.matrixWorld)
      box.copy(g.boundingBox!).applyMatrix4(matrix)
      if(box.max.x<l||box.min.x>r||box.max.z<n||box.min.z>s)continue
      for(let i=g.drawRange.start;i+2<end;i+=3){
        vertex(a,i);vertex(b,i+1);vertex(c,i+2)
        const x=Math.min(a.x,b.x,c.x),X=Math.max(a.x,b.x,c.x)
        if(X<l||x>r)continue
        const z=Math.min(a.z,b.z,c.z),Z=Math.max(a.z,b.z,c.z)
        if(Z<n||z>s)continue
        const high=Math.max(a.y,b.y,c.y)
        const code=surface?.getX(g.index?g.index.getX(i):i)
        const face={code,silver,a:a.clone(),b:b.clone(),c:c.clone(),low:Math.min(a.y,b.y,c.y),high,
          owner:m.id,id:(m.name||m.id)+'/'+j+'/'+i/3}
        if(silver||code===6){
          if(row)(row.water??=[]).push(face)
          else this.edges(face)
        }
        this.insert(x,z,X,Z,high,face,undefined,undefined,row?.keys)
      }
    }
  }
  private remove(id:number,prior:Patch){
    for(const k of prior.keys){
      const cell=this.cells.get(k)!
      cell.mask=undefined
      let n=0,high=-Infinity
      for(const f of cell.faces)if(f.owner!==id){
        cell.faces[n++]=f;high=Math.max(high,f.high)
      }
      if(!n)this.cells.delete(k)
      else{cell.faces.length=n;cell.high=cell.roof=high}
    }
    this.patches.delete(id)
  }
  load(groups:Set<Object3D>,ignore:Object3D,trees:Iterable<Crown>,rooms:Iterable<Room>=[],silver?:Mesh){
    this.revision=Symbol()
    this.survey=this.revision
    // Canopies and interiors are cheap to re-read, including changing
    // foliage, annexes and storeys. Remove them before editing roof cells.
    for(const k of this.overlay){
      const cell=this.cells.get(k)!
      if(!cell.faces.length)this.cells.delete(k)
      else{cell.high=cell.roof;cell.trees.length=0;cell.rooms=undefined}
    }
    this.overlay.clear()
    const water:Face[][]=[]
    let rank=0
    const visit=(m:Object3D)=>{
      if(!(m instanceof Mesh)||m===ignore||!m.geometry.attributes.position)return
      let row=this.patches.get(m.id)
      if(row?.seen===this.revision)return
      if(row&&unchanged(this.snapshots.get(m),m))row.seen=this.revision
      else{
        if(row)this.remove(m.id,row)
        row={seen:this.revision,rank:0,keys:new Set()}
        this.snapshots.set(m,snapshot(m))
        this.mesh(m,row)
        this.patches.set(m.id,row)
      }
      row.rank=rank++
      if(row.water)water.push(row.water)
    }
    for(const root of groups){
      root.updateWorldMatrix(true,true)
      root.traverse(visit)
    }
    if(silver){silver.updateWorldMatrix(true,false);visit(silver)}
    for(const [id,r] of this.patches)if(r.seen!==this.revision)this.remove(id,r)
    // A shoreline may span several tiles. Replay cancellations in survey
    // order when any contributing mesh moves, disappears or changes class.
    if(water.length!==this.water.length||water.some((v,i)=>v!==this.water[i])){
      this.banks.clear()
      for(const faces of water)for(const face of faces)this.edges(face)
      this.water=water
    }
    for(const base of rooms)for(const r of base.layers??[base]){
      let l=Infinity,n=Infinity,h=-Infinity,s=-Infinity
      for(const ring of [r.outer,...r.annexes??[]])for(const point of ring){
        const [x,z]=r.world(...point)
        l=Math.min(l,x);n=Math.min(n,z);h=Math.max(h,x);s=Math.max(s,z)
      }
      this.insert(l,n,h,s,r.y+r.h,undefined,undefined,r)
    }
    for(const t of trees)this.tree(t)
    return this
  }
  top(x:number,z:number){
    const cell=this.cells.at(Math.floor(x),Math.floor(z))
    return cell?heightAt(cell,x,z):-Infinity
  }
  private quadrant(x:number,z:number,h:number){
    const west=this.top(x-pitch,z)>h,east=this.top(x+pitch,z)>h
    if(!west&&!east)return false
    for(const v of [-pitch,pitch])if(this.top(x,z+v)>h&&
      (west&&this.top(x-pitch,z+v)>h||east&&this.top(x+pitch,z+v)>h))return true
    return false
  }
  covered({x,y,z}:Position){
    return this.top(x,z)>y+.35&&this.quadrant(x,z,y+.35)
  }
  transmission(p:Position){
    let value=1
    for(const e of this.cells.at(Math.floor(p.x),Math.floor(p.z))?.trees??[])if(enters(e,p,p))value*=1-e.f
    return value
  }
  above(p:Position,q:Position){
    const x=Math.floor(p.x),z=Math.floor(p.z)
    return key(x,z)===key(q.x,q.z)&&(this.cells.at(x,z)?.high??-Infinity)<Math.min(p.y,q.y)
  }
  private earlier(a:Face,b:Face,sameCell:boolean){
    if(a.id!==b.id)return a.id<b.id
    // A fresh scan visits cells first, then meshes in survey order.
    // A mesh spanning two cells can win in the first one even when
    // another mesh with the same face ID was surveyed earlier.
    if(!sameCell)return false
    return (this.patches.get(a.owner)?.rank??Infinity)<(this.patches.get(b.owner)?.rank??Infinity)
  }
  // Segment parameter (0,1]. Shared edges have one winner.
  first(p:Position,q:Position){
    return this.scan(p,q)
  }
  // The landing call still reads the live ground revision and checks
  // custom cover methods. Use this result only for that exact segment.
  landing(p:Position,q:Position,extra:LandingProbe){
    if(extra.hit!==undefined&&this.first===defaultFirst&&extra.survey===this.survey&&
      p.x===extra.ax&&p.y===extra.ay&&p.z===extra.az&&q.x===extra.bx&&q.y===extra.by&&q.z===extra.bz)return extra.hit
    return this.first(p,q)
  }
  private scan(p:Position,q:Position,extra?:LandingProbe){
    let t=Infinity,face:Face|undefined
    const ox=p.x,oy=p.y,oz=p.z
    const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,len=dx*dx+dy*dy+dz*dz
    if(!len)return null
    // Lowering the tip changes the ray direction. Visit the union of
    // the two spans and check each one's own height interval below.
    const end=extra?q.y-extra.amount:q.y,other=end-p.y
    const low=Math.min(p.y,end),high=Math.max(p.y,q.y)
    const tipLow=Math.min(p.y,q.y),endHigh=Math.max(p.y,end)
    const otherLen=dx*dx+other*other+dz*dz
    // The rounded world hit projected back onto either ray is monotone
    // in its parameter. Check a point just past the tip once per ray.
    // If rounding brings that point back onto either segment, use the
    // original projection for every face, even for very short drops.
    const beyond=1.001
    const xPast=(ox+dx*beyond-ox)*dx,zPast=(oz+dz*beyond-oz)*dz
    const bounded=(xPast+(oy+dy*beyond-oy)*dy+zPast)/len>1+1e-10&&
      (!extra||(xPast+(oy+other*beyond-oy)*other+zPast)/otherLen>1+1e-10)
    let next=Infinity,second:Face|undefined
    for(let x=Math.floor(Math.min(p.x,q.x));x<=Math.max(p.x,q.x);x++)
      for(let z=Math.floor(Math.min(p.z,q.z));z<=Math.max(p.z,q.z);z++){
        const cell=this.cells.at(x,z)
        if(!cell||cell.roof<low)continue
        const m=mask(cell,x,z)
        if(m&&high<m.low)continue
        const start=m?band(low,m.low,m.scale):0,stop=m?band(high,m.low,m.scale):0
        let hitHere=false,landingHere=false
        // Short drops touch one or two adjacent bands. Scan longer rays
        // in full so the middle of a segment never falls through a gap.
        for(let i=0,bits=0;i<cell.faces.length;i++){
          if(m&&stop<=start+1){
            if(!(i&31))bits=m.bits[start*m.width+(i>>>5)]|m.bits[stop*m.width+(i>>>5)]
            if(!bits){i|=31;continue}
            i=nextFace(i,bits)
            bits&=bits-1
          }
          const f=cell.faces[i]
          if(f.high<low||f.low>high)continue
          // Both rays share an origin and XZ direction. Keep Three's dot
          // product order, including the rounded world hit before projection.
          const {a,b,c}=f
          const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,cx=c.x-a.x,cy=c.y-a.y,cz=c.z-a.z
          const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx
          const X=ox-a.x,Y=oy-a.y,Z=oz-a.z
          const d0=dx*nx+dy*ny+dz*nz,d1=extra?dx*nx+other*ny+dz*nz:d0
          const plane=X*nx+Y*ny+Z*nz
          // Skip the edge tests only when both tips miss the plane.
          const reach=plane>0?-Math.min(d0,d1):Math.max(d0,d1)
          if(reach<=0||bounded&&Math.abs(plane)>reach*beyond)continue
          const rx=dx*(Y*cz-Z*cy),ry=Z*cx-X*cz,rz=dz*(X*cy-Y*cx)
          const sx=dx*(by*Z-bz*Y),sy=bz*X-bx*Z,sz=dz*(bx*Y-by*X)
          for(let j=extra?1:0;j>=0;j--){
            if(j?f.low>endHigh:f.high<tipLow)continue
            const v=j?other:dy
            const det=j?d1:d0
            if(!det)continue
            const sign=det>0?1:-1
            const r=sign*(rx+v*ry+rz)
            if(r<0)continue
            const s=sign*(sx+v*sy+sz)
            if(s<0||r+s>Math.abs(det))continue
            const distance=-sign*plane
            if(distance<0)continue
            const k=distance/Math.abs(det)
            const u=((ox+dx*k-ox)*dx+(oy+v*k-oy)*v+(oz+dz*k-oz)*dz)/(j?otherLen:len)
            if(!(u>0&&u<=1+1e-10))continue
            if(j){
              if(u<next||u===next&&second&&this.earlier(f,second,landingHere)){next=u;second=f;landingHere=true}
            }else if(u<t||u===t&&face&&this.earlier(f,face,hitHere)){t=u;face=f;hitHere=true}
          }
        }
      }
    if(extra){
      extra.hit=second?{id:second.id,t:Math.min(next,1),face:second}:null
      extra.survey=this.survey
      extra.ax=ox;extra.ay=oy;extra.az=oz
      extra.bx=q.x;extra.by=end;extra.bz=q.z
    }
    return face?{id:face.id,t:Math.min(t,1),face}:null
  }
  blocked(p:Position,q:Position,i:number,life:number,draw?:number,extra?:LandingProbe){
    if(extra){
      extra.hit=undefined
      if(!(extra.amount>=0&&Number.isFinite(extra.amount)))extra=undefined
    }
    const end=this.cells.at(Math.floor(q.x),Math.floor(q.z))
    const low=Math.min(p.y,q.y)
    if(end?.rooms)for(const r of end.rooms)
      if(q.y>=r.y-.05&&q.y<r.y+r.h&&r.inside(...r.toRoom([q.x,q.z])))return true
    if(key(p.x,p.z)===key(q.x,q.z)&&(!end||end.high<low))return false
    let faces=false
    for(let x=Math.floor(Math.min(p.x,q.x));x<=Math.max(p.x,q.x);x++)
      for(let z=Math.floor(Math.min(p.z,q.z));z<=Math.max(p.z,q.z);z++){
        const cell=this.cells.at(x,z)
        if(!cell||cell.high<low)continue
        if(cell.roof>=low)faces=true
        for(const e of cell.trees)if(e.f>0&&enters(e,p,q)&&(e.f>=1||(draw??hash(e.row,i,life)/4294967296)<e.f))return true
      }
    if(!faces)return false
    const first=this.first
    if(extra&&first===defaultFirst?this.scan(p,q,extra):first.call(this,p,q))return true
    if(!end||end.roof<q.y)return false
    const h=heightAt(end,q.x,q.z)
    return h>=q.y&&(h<=q.y+.35||this.quadrant(q.x,q.z,q.y+.35))
  }
}

// Keep the methods as defined here. Replacements on either an individual
// grid or its prototype must receive their original calls.
const defaultFirst=Cover.prototype.first
export const defaultBlocked=Cover.prototype.blocked
export const defaultAbove=Cover.prototype.above
