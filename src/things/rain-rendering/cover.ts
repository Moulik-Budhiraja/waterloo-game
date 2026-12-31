import {Box3,BufferAttribute,InstancedMesh,Matrix4,Mesh,Vector3,type Object3D} from 'three'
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

// Keep only world coordinates, never a mesh or its mutable source buffers.
// Each face belongs to one page. Its offsets become independent Vector3s
// in place when an observer first sees it, preserving identity across cells.
type Page={id:number,prefix:string,values:Float64Array,freezeHits:boolean}
type PackedFace=Omit<Face,'id'|'owner'|'a'|'b'|'c'>&{owner:Page,id:number,a:number,b:number,c:number}
type Row=Face|PackedFace
function packed(f:Row):f is PackedFace{return typeof f.owner==='object'&&f.owner!==null}
function publish(f:Row):Face{
  if(!packed(f))return f
  const {values,id,prefix,freezeHits}=f.owner
  const face:Face=Object.assign(f,{id:prefix+f.id,owner:id,
    a:new Vector3().fromArray(values,f.a),
    b:new Vector3().fromArray(values,f.b),
    c:new Vector3().fromArray(values,f.c)})
  if(freezeHits){
    Object.freeze(face.a);Object.freeze(face.b);Object.freeze(face.c)
    Object.freeze(face)
  }
  return face
}
// Exact tests consume the triangle synchronously, before the next read.
const scratch={a:new Vector3(),b:new Vector3(),c:new Vector3()}
function triangle(f:Row){
  if(!packed(f))return f
  const {values}=f.owner
  scratch.a.fromArray(values,f.a);scratch.b.fromArray(values,f.b);scratch.c.fromArray(values,f.c)
  return scratch
}
function result(f:Row,t:number):Hit{
  const face=publish(f)
  return {id:face.id,t:Math.min(t,1),face}
}

// Keep a single array. Once read, callers can hold it through a survey
// edit, so future insertions into this column must also be public faces.
const storage=Symbol()
type Cell={mask?:Mask,high:number,roof:number,faces:Face[],trees:Tree[],rooms?:Room[],
  [storage]?:{list:Row[],public:boolean}}
const faceList={
  configurable:true,enumerable:true,
  get(this:Cell){
    const data=this[storage]!
    if(!data.public){
      data.public=true
      for(const f of data.list)publish(f)
    }
    return data.list as Face[]
  },
  set(this:Cell,list:Face[]){
    const data=this[storage]!
    data.public=true
    data.list=list
  }
}
function list(cell:Cell){return cell[storage]?.list??cell.faces}
function column(high:number){
  const cell={high,roof:-Infinity} as Cell
  Object.defineProperty(cell,'faces',faceList)
  cell.trees=[]
  Object.defineProperty(cell,storage,{value:{list:[],public:false}})
  return cell
}

// The table is only a hint. Check an occupied offset on the current
// page and all coordinates, including signed zero, before reusing it.
const slots=new Uint16Array(256)
const key=(x:number,z:number)=>Math.floor(x)*100000+Math.floor(z)
const pitch=96/448

// One row of bits per height band, then one per quarter-metre square
// for vertical rays and one per square for falling drops. A set bit
// always gets the original exact check. Keep only numbers so a survey
// can release its meshes and rooms.
type Mask={bits:Uint32Array,levels:Uint16Array,width:number,x:number,z:number,low:number,scale:number,
  origin:number,top:Float64Array}
const bands=16,squares=16
// The common 60 Hz rain step falls 11/60 to 15/60 m. Include the
// extended tip and a modest crosswind. All other steps keep the full
// height-band test, including splash arcs and drops moving sideways.
const minFall=.15,maxFall=.27,maxDrift=1/32,beyond=1.001
function band(y:number,low:number,scale:number){
  return Math.max(0,Math.min(bands-1,Math.floor((y-low)*scale)))
}
// Scale before subtracting the cell origin, including just west of zero.
function square(x:number,z:number,i:number,j:number){
  return Math.floor(x*4)-i*4+4*(Math.floor(z*4)-j*4)
}
function mask(cell:Cell,x:number,z:number){
  if(list(cell).length>=16)return cell.mask??build(cell,x,z)
}
function build(cell:Cell,x:number,z:number){
  x=Math.floor(x);z=Math.floor(z)
  // Each square's bounds must be exactly representable.
  if(!Number.isSafeInteger((Math.abs(x)+1)*4)||!Number.isSafeInteger((Math.abs(z)+1)*4))return
  const rows=list(cell)
  let low=Infinity
  for(const f of rows)low=Math.min(low,f.low)
  const span=cell.roof-low,scale=span>0?bands/span:0
  if(!Number.isFinite(span)||!Number.isFinite(scale))return
  const width=Math.ceil(rows.length/32),bits=new Uint32Array(width*(bands+2*squares))
  const levels=new Uint16Array(squares)
  const origin=cell.high+1,top=new Float64Array(squares).fill(-Infinity)
  for(let i=0;i<rows.length;i++){
    const f=rows[i],word=i>>>5,bit=1<<(i&31)
    const lo=band(f.low,low,scale),hi=band(f.high,low,scale)
    const occupied=(2<<hi)-(1<<lo)
    for(let j=lo;j<=hi;j++)bits[j*width+word]|=bit

    const {a,b,c}=triangle(f),bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,cx=c.x-a.x,cy=c.y-a.y,cz=c.z-a.z
    const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx
    const sign=ny<0?1:-1,ux=sign*cz,uz=-sign*cx,vx=-sign*bz,vz=sign*bx
    // Bound the same determinant and edge expressions as scan. For a
    // face which passes its height test, the start lies between f.low
    // and f.high + .5. Each product is monotone in either factor when
    // the other is fixed. Keep the order of operations at the extrema.
    const lower=f.low-a.y,upper=f.high+.5-a.y
    const minY=(ny<0?upper:lower)*ny,maxY=(ny<0?lower:upper)*ny
    const det=maxDrift*Math.abs(nx)+maxFall*Math.abs(ny)+maxDrift*Math.abs(nz),reach=det*beyond
    const fixed=maxDrift*Math.abs(nx)-minFall*Math.abs(ny)+maxDrift*Math.abs(nz)<0
    const X=Math.max(Math.abs(x-a.x),Math.abs(x+1-a.x)),Y=Math.max(Math.abs(lower),Math.abs(upper))
    const Z=Math.max(Math.abs(z-a.z),Math.abs(z+1-a.z))
    const rx=maxDrift*(Y*Math.abs(cz)+Z*Math.abs(cy)),rz=maxDrift*(X*Math.abs(cy)+Y*Math.abs(cx))
    const sx=maxDrift*(Z*Math.abs(by)+Y*Math.abs(bz)),sz=maxDrift*(Y*Math.abs(bx)+X*Math.abs(by))
    for(let u=0;u<4;u++){
      const px=x+u/4,l=px-a.x,r=px+.25-a.x
      const minX=(nx<0?r:l)*nx+minY,maxX=(nx<0?l:r)*nx+maxY
      const uMax=(ux>0?r:l)*ux,uMin=(ux>0?l:r)*ux
      const vMax=(vx>0?r:l)*vx,vMin=(vx>0?l:r)*vx
      const start=(sign*nx>0?r:l)*nx+(origin-a.y)*ny
      for(let v=0;v<4;v++){
        const j=u+v*4,pz=z+v/4,n=pz-a.z,s=pz+.25-a.z
        const maxU=uMax+(uz>0?s:n)*uz,minU=uMin+(uz>0?n:s)*uz
        const maxV=vMax+(vz>0?s:n)*vz,minV=vMin+(vz>0?n:s)*vz
        if(ny!==0&&!(maxU<0||maxV<0||minU+minV>Math.abs(ny))){
          bits[(bands+j)*width+word]|=bit
          // The shortest distance to the plane anywhere in this
          // square gives an upper bound for the vertical hit height.
          const distance=-sign*(start+(sign*nz>0?s:n)*nz)
          top[j]=Math.max(top[j],origin-distance/Math.abs(ny))
        }
        // Reject a plane only if no tip can reach it from the square.
        if(minX+(nz<0?s:n)*nz>reach||maxX+(nz<0?n:s)*nz< -reach)continue
        // Only test the edges when every direction has the same
        // determinant sign.
        // The vertical edge terms are scaled by the fall distance.
        // Bound the two horizontal terms on either side separately.
        if(fixed){
          if(rx+(maxU<0?minFall:maxFall)*maxU+rz<0||sx+(maxV<0?minFall:maxFall)*maxV+sz<0)continue
          const minR=-rx+(minU>0?minFall:maxFall)*minU-rz
          const minS=-sx+(minV>0?minFall:maxFall)*minV-sz
          if(minR+minS>det)continue
        }
        bits[(bands+squares+j)*width+word]|=bit
        levels[j]|=occupied
      }
    }
  }
  return cell.mask={low,scale,width,bits,levels,top,origin,x,z}
}

// Most drop queries are vertical. Project the two edge tests onto XZ
// before reading heights. Retain the ray's operation order at shared edges
// and the exact 35 cm clearance boundary, including for sloping roofs.
function heightAt(cell:Cell,x:number,z:number,threshold=-Infinity){
  const origin=cell.high+1
  let y=-Infinity
  const m=mask(cell,x,z)
  const tile=m&&m.x===Math.floor(x)&&m.z===Math.floor(z)?square(x,z,m.x,m.z):-1
  // Room and canopy heights can change while the face list stays put.
  if(m&&tile>=0&&origin===m.origin&&m.top[tile]<threshold)return -Infinity
  const row=m&&tile>=0?m.width*(bands+tile):-1
  const rows=list(cell)
  // Walk each group of 32 faces in survey order, lowest bit first.
  // A column without a mask starts with all bits set, even in the
  // last word. Its final group can end partway through that word.
  for(let word=0;word*32<rows.length;word++){
    let bits=m&&row>=0?m.bits[row+word]:-1
    while(bits){
      const i=word*32+31-Math.clz32(bits&-bits)
      bits&=bits-1
      if(i>=rows.length)break
      const f=rows[i]
      if(f.high<=y)continue
      // Packed faces can fail either XZ test without reading their heights.
      // A published face still uses the caller's live coordinates.
      let ax,az,bx,bz,cx,cz
      if(packed(f)){
        const {a,b,c}=f,v=f.owner.values
        ax=v[a];az=v[a+2]
        bx=v[b]-ax;bz=v[b+2]-az
        cx=v[c]-ax;cz=v[c+2]-az
      }else{
        const {a,b,c}=f
        ax=a.x;az=a.z
        bx=b.x-ax;bz=b.z-az
        cx=c.x-ax;cz=c.z-az
      }
      const normal=bz*cx-bx*cz
      if(normal===0)continue
      const dx=x-ax,dz=z-az,sign=normal<0?1:-1
      const u=sign*(dx*cz-dz*cx)
      if(u<0)continue
      const v=sign*(bx*dz-bz*dx)
      if(v<0||u+v>Math.abs(normal))continue
      let ay,by,cy
      if(packed(f)){
        const values=f.owner.values
        ay=values[f.a+1];by=values[f.b+1]-ay;cy=values[f.c+1]-ay
      }else{
        ay=f.a.y;by=f.b.y-ay;cy=f.c.y-ay
      }
      const distance=-sign*(dx*(by*cz-bz*cy)+(origin-ay)*normal+dz*(bx*cy-by*cx))
      if(distance>=0)y=Math.max(y,origin-distance/Math.abs(normal))
    }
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

const identity=new Matrix4()
const {getX,getY,getZ}=BufferAttribute.prototype
// A getter may return different buffers between two component reads.
function backing(a:BufferAttribute){return Object.getOwnPropertyDescriptor(a,'array')?.value}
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
  private freezeHits=false
  // The weather observer reads contacts synchronously. It can reuse
  // masks across surveys because no one can edit an earlier hit.
  // Independent callers keep their live positions and column lists.
  static forDrops(x:number,z:number){
    const grid=new Cover(x,z)
    grid.freezeHits=true
    return grid
  }
  readonly x:number
  readonly z:number
  readonly radius:number
  constructor(x:number,z:number,radius=32){
    this.x=x;this.z=z;this.radius=radius
    this.cells=new Columns(x,z,radius)
  }
  // The next observer can see many of the same quarter-metre squares.
  // A mask contains only numbers. It depends on the ordered geometry
  // and vertical origin, never on the contact IDs or mesh materials.
  reuseMasks(prior:Cover){
    if(Math.max(Math.abs(this.x),Math.abs(this.z))>1e6)return
    if(!this.freezeHits||!prior.freezeHits||
      Math.abs(this.x-prior.x)>this.radius||Math.abs(this.z-prior.z)>this.radius)return
    for(const [k,cell] of this.cells){
      const m=prior.cells.get(k)
      if(!m?.mask||cell.mask||m[storage]?.public||cell[storage]?.public||
        !Object.is(m.roof,cell.roof)||!Object.is(m.mask.origin,cell.high+1))continue
      const a=list(m),b=list(cell)
      if(a.length!==b.length)continue
      let j=0
      for(;j<a.length;j++){
        const u=a[j],v=b[j]
        if(!Object.is(u.low,v.low)||!Object.is(u.high,v.high))break
        if(!packed(v))break
        const y=v.owner.values
        if(packed(u)){
          const x=u.owner.values
          if(!equal(x,u.a,y,v.a)||!equal(x,u.b,y,v.b)||!equal(x,u.c,y,v.c))break
        }else if(!vertex(u.a,y,v.a)||!vertex(u.b,y,v.b)||!vertex(u.c,y,v.c))break
      }
      if(j===a.length)cell.mask=m.mask
    }
    function vertex(p:Vector3,y:Float64Array,j:number){
      return Object.is(p.x,y[j])&&Object.is(p.y,y[j+1])&&Object.is(p.z,y[j+2])
    }
    function equal(x:Float64Array,i:number,y:Float64Array,j:number){
      return Object.is(x[i],y[j])&&Object.is(x[i+1],y[j+1])&&Object.is(x[i+2],y[j+2])
    }
  }
  private insert(x:number,z:number,X:number,Z:number,high:number,face?:Row,tree?:Tree,room?:Room,keys?:Set<number>){
    const r=this.radius
    for(let i=Math.floor(Math.max(this.x-r,x));i<=Math.min(this.x+r,X);i++)
      for(let j=Math.floor(Math.max(this.z-r,z));j<=Math.min(this.z+r,Z);j++){
        const k=key(i,j)
        let cell=this.cells.get(k)
        if(!cell)this.cells.set(k,cell=column(high))
        cell.high=Math.max(cell.high,high)
        if(face){
          cell.mask=undefined
          const data=cell[storage]
          if(data&&!data.public)data.list.push(face)
          else cell.faces.push(publish(face))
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
    let used=0
    function keep(p:Vector3,page:Page,offset?:number){
      // An indexed face already has a cheap slot hint. Recheck all
      // coordinates in case the slot belongs to a different vertex.
      const {values}=page,k=(offset??(p.x*541+p.y*151+p.z*97))&255,q=slots[k]
      if(q<used&&Object.is(values[q],p.x)&&Object.is(values[q+1],p.y)&&Object.is(values[q+2],p.z))return q
      values[used]=p.x;values[used+1]=p.y;values[used+2]=p.z
      slots[k]=used;used+=3
      return used-3
    }
    function read(p:Vector3,v:ArrayLike<number>,k:number){
      const x=v[k],y=v[k+1],z=v[k+2]
      p.x=x;p.y=y;p.z=z
      // Even an identity transform can affect a signed zero or a
      // non-finite coordinate. Keep all the matrix operations then.
      if(!x||!y||!z||!Number.isFinite(x+y+z))p.applyMatrix4(matrix)
    }
    const vertex=(v:Vector3,i:number)=>v.fromBufferAttribute(pos,g.index?g.index.getX(i):i).applyMatrix4(matrix)
    const l=this.x-this.radius,r=this.x+this.radius,n=this.z-this.radius,s=this.z+this.radius
    if(!g.boundingBox)g.computeBoundingBox()
    for(let j=0;j<(m instanceof InstancedMesh?m.count:1);j++){
      if(m instanceof InstancedMesh){m.getMatrixAt(j,matrix);matrix.premultiply(m.matrixWorld)}
      else matrix.copy(m.matrixWorld)
      box.copy(g.boundingBox!).applyMatrix4(matrix)
      if(box.max.x<l||box.min.x>r||box.max.z<n||box.min.z>s)continue
      const prefix=(m.name||m.id)+'/'+j+'/'
      // A large world-space batch may overlap only a corner of this
      // survey. For batches of at least 256 triangles, skip runs wholly
      // outside it before transforming vertices.
      // Keep the ordinary readers for packed, normalized and posed meshes.
      const ix=g.index
      const direct=ix&&end-g.drawRange.start>=768&&matrix.equals(identity)&&
        ix.itemSize===1&&!ix.normalized&&ix.getX===getX&&ArrayBuffer.isView(backing(ix))&&
        pos instanceof BufferAttribute&&pos.itemSize===3&&!pos.normalized&&backing(pos) instanceof Float32Array&&
        pos.getX===getX&&pos.getY===getY&&pos.getZ===getZ
      // A custom material reader can change a later vertex or the
      // geometry's index during this pass. Keep its component reads.
      const plain=direct&&(!surface||surface instanceof BufferAttribute&&
        surface.getX===getX&&ArrayBuffer.isView(backing(surface)))
      let source:Page|undefined,ia:number|undefined,ib:number|undefined,ic:number|undefined
      for(let i=g.drawRange.start;i+2<end;i+=3){
        if(direct){
          const order=ix.array,v=pos.array
          for(;i+2<end;i+=3){
            const v0=3*order[i],v1=3*order[i+1],v2=3*order[i+2]
            if(v[v0]<l&&v[v1]<l&&v[v2]<l||v[v0]>r&&v[v1]>r&&v[v2]>r)continue
            if(v[v0+2]<n&&v[v1+2]<n&&v[v2+2]<n||v[v0+2]>s&&v[v1+2]>s&&v[v2+2]>s)continue
            if(plain){
              ia=v0;ib=v1;ic=v2
              read(a,v,v0);read(b,v,v1);read(c,v,v2)
            }
            break
          }
          if(i+2>=end)break
        }
        if(!plain){vertex(a,i);vertex(b,i+1);vertex(c,i+2)}
        const x=Math.min(a.x,b.x,c.x),X=Math.max(a.x,b.x,c.x)
        if(X<l||x>r)continue
        const z=Math.min(a.z,b.z,c.z),Z=Math.max(a.z,b.z,c.z)
        if(Z<n||z>s)continue
        const high=Math.max(a.y,b.y,c.y)
        const code=surface?.getX(g.index?g.index.getX(i):i)
        // Small instances and clipped meshes may contribute just one
        // triangle. Grow in bounded pages only as more points arrive.
        if(!source||used+9>source.values.length){
          source={id:m.id,prefix,freezeHits:this.freezeHits,
            values:new Float64Array(3*Math.min(Math.ceil(end-i),source?256:24))}
          used=0
        }
        const face={code,silver,a:keep(a,source,ia),b:keep(b,source,ib),c:keep(c,source,ic),
          low:Math.min(a.y,b.y,c.y),high,owner:source,id:i/3}
        if(silver||code===6){
          if(row)(row.water??=[]).push(publish(face))
          else this.edges(publish(face))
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
      const rows=list(cell)
      for(const f of rows)if((packed(f)?f.owner.id:f.owner)!==id){
        rows[n++]=f;high=Math.max(high,f.high)
      }
      if(!n)this.cells.delete(k)
      else{rows.length=n;cell.high=cell.roof=high}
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
      if(!list(cell).length)this.cells.delete(k)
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
  private earlier(u:Row,v:Row,sameCell:boolean){
    const a=publish(u),b=publish(v)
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
    let t=Infinity,face:Row|undefined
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
    const xPast=(ox+dx*beyond-ox)*dx,zPast=(oz+dz*beyond-oz)*dz
    const bounded=(xPast+(oy+dy*beyond-oy)*dy+zPast)/len>1+1e-10&&
      (!extra||(xPast+(oy+other*beyond-oy)*other+zPast)/otherLen>1+1e-10)
    // The mask assumes the starting height is at most .5 above
    // each candidate face. Check that bound on both rounded tips.
    const falling=bounded&&dy<=-minFall&&other>=-maxFall&&oy<=low+.5&&
      Math.abs(dx)<=maxDrift&&Math.abs(dz)<=maxDrift
    const x0=Math.floor(ox),z0=Math.floor(oz)
    const tile=falling?square(ox,oz,x0,z0):-1
    let next=Infinity,second:Row|undefined
    for(let x=Math.floor(Math.min(p.x,q.x));x<=Math.max(p.x,q.x);x++)
      for(let z=Math.floor(Math.min(p.z,q.z));z<=Math.max(p.z,q.z);z++){
        const cell=this.cells.at(x,z)
        if(!cell||cell.roof<low)continue
        const m=mask(cell,x,z)
        if(m&&high<m.low)continue
        const row=m&&falling&&m.x===x0&&m.z===z0?(bands+squares+tile)*m.width:-1
        const start=m?band(low,m.low,m.scale):0,stop=m?band(high,m.low,m.scale):0
        // Eliminate empty spans before walking a dense facade's words.
        // Long drops still use the entire strip of reachable faces,
        // including those in bands strictly between the two tips.
        if(m&&row>=0&&!(m.levels[tile]&((2<<stop)-(1<<start))))continue
        let hitHere=false,landingHere=false
        // Combine the reachable height bands once per word. When
        // the ray spans most of the column, use the exact height
        // test below on every spatial candidate instead.
        const narrow=stop<=start+8
        const rows=list(cell)
        for(let word=0;word*32<rows.length;word++){
          let bits=-1
          if(m&&(narrow||row>=0)){
            if(narrow){
              bits=m.bits[start*m.width+word]|m.bits[stop*m.width+word]
              for(let t=start+1;t<stop;t++)bits|=m.bits[t*m.width+word]
            }
            if(row>=0)bits&=m.bits[row+word]
          }
          while(bits){
          const i=word*32+31-Math.clz32(bits&-bits)
          if(i>=rows.length)break
          bits&=bits-1
            const f=rows[i]
            if(f.high<low||f.low>high)continue
            // Both rays share an origin and XZ direction. Keep Three's dot
            // product order, including the rounded world hit before projection.
            // Read the three page offsets directly for both tips. Only a
            // returned face needs its own editable vectors.
            let ax,ay,az,bx,by,bz,cx,cy,cz
            if(packed(f)){
              const {a,b,c}=f,v=f.owner.values
              ax=v[a];ay=v[a+1];az=v[a+2]
              bx=v[b]-ax;by=v[b+1]-ay;bz=v[b+2]-az
              cx=v[c]-ax;cy=v[c+1]-ay;cz=v[c+2]-az
            }else{
              const {a,b,c}=f
              ax=a.x;ay=a.y;az=a.z
              bx=b.x-ax;by=b.y-ay;bz=b.z-az
              cx=c.x-ax;cy=c.y-ay;cz=c.z-az
            }
            const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx
            const X=ox-ax,Y=oy-ay,Z=oz-az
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
      }
    if(extra){
      extra.hit=second?result(second,next):null
      extra.survey=this.survey
      extra.ax=ox;extra.ay=oy;extra.az=oz
      extra.bx=q.x;extra.by=end;extra.bz=q.z
    }
    return face?result(face,t):null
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
    const h=heightAt(end,q.x,q.z,q.y)
    return h>=q.y&&(h<=q.y+.35||this.quadrant(q.x,q.z,q.y+.35))
  }
}

// Keep the methods as defined here. Replacements on either an individual
// grid or its prototype must receive their original calls.
const defaultFirst=Cover.prototype.first
export const defaultBlocked=Cover.prototype.blocked
export const defaultAbove=Cover.prototype.above
