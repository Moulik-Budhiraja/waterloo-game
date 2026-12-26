import {Box3,InstancedMesh,Matrix4,Mesh,Ray,Vector3,type Object3D} from 'three'
import {ellipse,type Crown,type Position} from '../surface-weather-layer/film.ts'
import type {Room} from '../../room.ts'
import {hash} from '../material-library/catalog.ts'

export type Face={code?:number,silver:boolean,id:string,a:Vector3,b:Vector3,c:Vector3,low:number,high:number}
type Tree=NonNullable<ReturnType<typeof ellipse>>&{row:number,f:number}
type Cell={high:number,faces:Face[],trees:Tree[],rooms?:Room[]}
const key=(x:number,z:number)=>Math.floor(x)*100000+Math.floor(z)
const pitch=96/448
const ray=new Ray(),hit=new Vector3()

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
  cells=new Map<number,Cell>()
  readonly x:number
  readonly z:number
  readonly radius:number
  constructor(x:number,z:number,radius=32){
    this.x=x;this.z=z;this.radius=radius
  }
  private insert(x:number,z:number,X:number,Z:number,high:number,face?:Face,tree?:Tree,room?:Room){
    const r=this.radius
    for(let i=Math.floor(Math.max(this.x-r,x));i<=Math.min(this.x+r,X);i++)
      for(let j=Math.floor(Math.max(this.z-r,z));j<=Math.min(this.z+r,Z);j++){
        const k=key(i,j)
        let cell=this.cells.get(k)
        if(!cell)this.cells.set(k,cell={high,faces:[],trees:[]})
        cell.high=Math.max(cell.high,high)
        if(face)cell.faces.push(face)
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
  mesh(m:Mesh){
    const g=m.geometry,pos=g.attributes.position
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
        const code=g.getAttribute('surface')?.getX(g.index?g.index.getX(i):i)
        const silver=m.name==='Silver Lake'
        if(silver||code===6){
          // Interior edges of the transformed water triangles cancel in pairs.
          for(const [u,v] of [[a,b],[b,c],[c,a]]){
            const A=u.toArray().join(','),B=v.toArray().join(','),key=A<B?A+'/'+B:B+'/'+A
            if(!this.banks.delete(key))this.banks.set(key,[u.x,u.z,v.x,v.z])
          }
        }
        this.insert(x,z,X,Z,high,{code,silver,a:a.clone(),b:b.clone(),c:c.clone(),low:Math.min(a.y,b.y,c.y),high,
          id:(m.name||m.id)+'/'+j+'/'+i/3})
      }
    }
  }
  load(groups:Set<Object3D>,ignore:Object3D,trees:Iterable<Crown>,rooms:Iterable<Room>=[]){
    for(const base of rooms)for(const r of base.layers??[base]){
      let l=Infinity,n=Infinity,h=-Infinity,s=-Infinity
      for(const ring of [r.outer,...r.annexes??[]])for(const point of ring){
        const [x,z]=r.world(...point)
        l=Math.min(l,x);n=Math.min(n,z);h=Math.max(h,x);s=Math.max(s,z)
      }
      this.insert(l,n,h,s,r.y+r.h,undefined,undefined,r)
    }
    for(const root of groups){
      root.updateWorldMatrix(true,true)
      root.traverse(m=>{if(m instanceof Mesh&&m!==ignore)this.mesh(m)})
    }
    for(const t of trees)this.tree(t)
    return this
  }
  top(x:number,z:number){
    let y=-Infinity
    const cell=this.cells.get(key(x,z))
    if(cell){
      ray.origin.set(x,cell.high+1,z)
      ray.direction.set(0,-1,0)
      for(const f of cell.faces)if(f.high>y&&ray.intersectTriangle(f.a,f.b,f.c,false,hit))y=Math.max(y,hit.y)
    }
    return y
  }
  covered({x,y,z}:Position){
    const top=this.top(x,z)
    if(top<=y+.35)return false
    for(const u of [-pitch,pitch])for(const v of [-pitch,pitch])
      if(this.top(x+u,z)>y+.35&&this.top(x,z+v)>y+.35&&this.top(x+u,z+v)>y+.35)return true
    return false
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
        if(!cell||cell.high<low)continue
        for(const f of cell.faces){
          if(f.high<low||f.low>high||!ray.intersectTriangle(f.a,f.b,f.c,false,hit))continue
          const u=hit.sub(ray.origin).dot(ray.direction)/len
          if(u>0&&u<=1+1e-10&&(u<t||u===t&&face&&f.id<face.id)){t=u;face=f}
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
    for(let x=Math.floor(Math.min(p.x,q.x));x<=Math.max(p.x,q.x);x++)
      for(let z=Math.floor(Math.min(p.z,q.z));z<=Math.max(p.z,q.z);z++){
        const cell=this.cells.get(key(x,z))
        if(!cell||cell.high<low)continue
        for(const e of cell.trees)if(e.f>0&&enters(e,p,q)&&(e.f>=1||(draw??hash(e.row,i,life)/4294967296)<e.f))return true
      }
    if(this.first(p,q))return true
    if(!end||end.high<q.y)return false
    const h=this.top(q.x,q.z)
    return h>=q.y&&(h<=q.y+.35||this.covered(q))
  }
}
