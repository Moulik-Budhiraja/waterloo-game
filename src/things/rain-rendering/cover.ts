import {Box3,InstancedMesh,Matrix4,Mesh,Ray,Vector3,type Object3D} from 'three'
import {ellipse,type Crown,type Position} from '../surface-weather-layer/film.ts'
import type {Room} from '../../room.ts'
import {hash} from '../material-library/catalog.ts'
import {sourceVersion} from '../level-of-detail/clip.ts'

export type Face={owner:number,code?:number,silver:boolean,id:string,a:Vector3,b:Vector3,c:Vector3,low:number,high:number}
type Tree=NonNullable<ReturnType<typeof ellipse>>&{row:number,f:number}
type Cell={high:number,roof:number,faces:Face[],trees:Tree[],rooms?:Room[]}
const key=(x:number,z:number)=>Math.floor(x)*100000+Math.floor(z)
const pitch=96/448
const ray=new Ray(),hit=new Vector3()

// Most drop queries are vertical. Project the two edge tests onto XZ
// before reading heights. Retain the ray's operation order at shared edges
// and the exact 35 cm clearance boundary, including for sloping roofs.
function heightAt(cell:Cell,x:number,z:number){
  const origin=cell.high+1
  let y=-Infinity
  for(const f of cell.faces){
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

export class Cover {
  banks=new Map<string,readonly [number,number,number,number]>()
  private water:Face[][]=[]
  cells=new Map<number,Cell>()
  // Retired meshes can disappear while a rain observer is idle. Only the
  // cell removal information needs to outlive the mesh and its buffers.
  private snapshots=new WeakMap<Mesh,Snapshot>()
  private patches=new Map<number,Patch>()
  private overlay=new Set<number>()
  revision=Symbol()
  readonly x:number
  readonly z:number
  readonly radius:number
  constructor(x:number,z:number,radius=32){
    this.x=x;this.z=z;this.radius=radius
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
    const cell=this.cells.get(key(x,z))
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
    for(const e of this.cells.get(key(p.x,p.z))?.trees??[])if(enters(e,p,p))value*=1-e.f
    return value
  }
  above(p:Position,q:Position){
    const k=key(p.x,p.z)
    return k===key(q.x,q.z)&&(this.cells.get(k)?.high??-Infinity)<Math.min(p.y,q.y)
  }
  private earlier(a:Face,b:Face){
    if(a.id!==b.id)return a.id<b.id
    // Coincident meshes can have identical names and triangle numbers.
    // Match a fresh survey even when one mesh was just reinserted.
    return (this.patches.get(a.owner)?.rank??Infinity)<(this.patches.get(b.owner)?.rank??Infinity)
  }
  // Segment parameter (0,1]. Shared edges have one winner.
  first(p:Position,q:Position){
    let t=Infinity,face:Face|undefined
    ray.origin.copy(p)
    ray.direction.subVectors(q,p)
    const len=ray.direction.lengthSq()
    if(!len)return null
    const low=Math.min(p.y,q.y),high=Math.max(p.y,q.y)
    for(let x=Math.floor(Math.min(p.x,q.x));x<=Math.max(p.x,q.x);x++)
      for(let z=Math.floor(Math.min(p.z,q.z));z<=Math.max(p.z,q.z);z++){
        const cell=this.cells.get(key(x,z))
        if(!cell||cell.roof<low)continue
        for(const f of cell.faces){
          if(f.high<low||f.low>high||!ray.intersectTriangle(f.a,f.b,f.c,false,hit))continue
          const u=hit.sub(ray.origin).dot(ray.direction)/len
          if(u>0&&u<=1+1e-10&&(u<t||u===t&&face&&this.earlier(f,face))){t=u;face=f}
        }
      }
    return face?{id:face.id,t:Math.min(t,1),face}:null
  }
  blocked(p:Position,q:Position,i:number,life:number,draw?:number){
    const end=this.cells.get(key(q.x,q.z))
    const low=Math.min(p.y,q.y)
    if(end?.rooms)for(const r of end.rooms)
      if(q.y>=r.y-.05&&q.y<r.y+r.h&&r.inside(...r.toRoom([q.x,q.z])))return true
    if(key(p.x,p.z)===key(q.x,q.z)&&(!end||end.high<low))return false
    let faces=false
    for(let x=Math.floor(Math.min(p.x,q.x));x<=Math.max(p.x,q.x);x++)
      for(let z=Math.floor(Math.min(p.z,q.z));z<=Math.max(p.z,q.z);z++){
        const cell=this.cells.get(key(x,z))
        if(!cell||cell.high<low)continue
        if(cell.roof>=low)faces=true
        for(const e of cell.trees)if(e.f>0&&enters(e,p,q)&&(e.f>=1||(draw??hash(e.row,i,life)/4294967296)<e.f))return true
      }
    if(!faces)return false
    if(this.first(p,q))return true
    if(!end||end.roof<q.y)return false
    const h=heightAt(end,q.x,q.z)
    return h>=q.y&&(h<=q.y+.35||this.quadrant(q.x,q.z,q.y+.35))
  }
}
