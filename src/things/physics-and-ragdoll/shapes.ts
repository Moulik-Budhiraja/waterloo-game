import {Vector3 as V, Quaternion as Q, Matrix3 as M} from 'three'
import {ConvexHull} from 'three/addons/math/ConvexHull.js'

export type Vec=[number,number,number]
export type Rotation=[number,number,number,number]
export type Pose={position:Vec,orientation?:Rotation}
export type Shape=
  | {kind:'sphere',radius:number}
  | {kind:'capsule',radius:number,halfLength:number} // cylinder half length, local Y
  | {kind:'box',half:Vec}
  | {kind:'hull',vertices:Vec[]}
export type Part={id:string,shape:Shape,offset?:Vec,orientation?:Rotation,material?:string,share?:number,clearance?:number}
export type Geometry={
  vertices:V[],faces:V[],edges:[number,number][],radius:number,flat?:boolean
}
export type Lobe=Geometry & {id:string,material:string,reach:number,clearance?:number}
export const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
export const delta=(a:V,b:V)=>new V().subVectors(a,b)
export const cross=(a:V,b:V)=>new V().crossVectors(a,b)
export const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
export function check(condition:unknown,reason:string):asserts condition {
  if(!condition)throw Error(reason)
}
export function vec(a:Vec=[0,0,0]){
  check(a.length===3&&a.every(Number.isFinite),'invalid vector')
  return new V(...a)
}
export function rotation(a:Rotation=[0,0,0,1]){
  check(a.length===4&&a.every(Number.isFinite)&&Math.hypot(...a)>1e-12,'invalid rotation')
  return new Q(...a).normalize()
}
export function rotateTensor(m:M,q:Q,out=new M(),mass?:number){
  const {x,y,z,w}=q,x2=x+x,y2=y+y,z2=z+z
  const xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2
  const wx=w*x2,wy=w*y2,wz=w*z2
  // Rotate the rows first, then the columns. Keep R I Rᵀ in that
  // order, including when the input and output are the same tensor.
  const a=1-(yy+zz),b=xy-wz,c=xz+wy,d=xy+wz,e=1-(xx+zz),f=yz-wx,g=xz-wy,h=yz+wx,i=1-(xx+yy)
  const t=m.elements,r=out.elements
  const ax=a*t[0]+b*t[1]+c*t[2],ay=a*t[3]+b*t[4]+c*t[5],az=a*t[6]+b*t[7]+c*t[8]
  const bx=d*t[0]+e*t[1]+f*t[2],by=d*t[3]+e*t[4]+f*t[5],bz=d*t[6]+e*t[7]+f*t[8]
  const cx=g*t[0]+h*t[1]+i*t[2],cy=g*t[3]+h*t[4]+i*t[5],cz=g*t[6]+h*t[7]+i*t[8]
  const m11=ax*a+ay*b+az*c,m12=ax*d+ay*e+az*f,m13=ax*g+ay*h+az*i
  const m21=bx*a+by*b+bz*c,m22=bx*d+by*e+bz*f,m23=bx*g+by*h+bz*i
  const m31=cx*a+cy*b+cz*c,m32=cx*d+cy*e+cz*f,m33=cx*g+cy*h+cz*i
  if(mass===undefined)return out.set(m11,m12,m13,m21,m22,m23,m31,m32,m33)
  // A changed pose needs the inverse of the mass-scaled tensor. Keep
  // both intermediate matrices in registers until the last write.
  const n11=m11*mass,n12=m12*mass,n13=m13*mass
  const n21=m21*mass,n22=m22*mass,n23=m23*mass
  const n31=m31*mass,n32=m32*mass,n33=m33*mass
  const c11=n33*n22-n32*n23,c12=n32*n13-n33*n12,c13=n23*n12-n22*n13
  const det=n11*c11+n21*c12+n31*c13
  if(det===0)return out.set(0,0,0,0,0,0,0,0,0)
  const inv=1/det
  r[0]=c11*inv;r[3]=c12*inv;r[6]=c13*inv
  r[1]=(n31*n23-n33*n21)*inv;r[4]=(n33*n11-n31*n13)*inv;r[7]=(n21*n13-n23*n11)*inv
  r[2]=(n32*n21-n31*n22)*inv;r[5]=(n31*n12-n32*n11)*inv;r[8]=(n22*n11-n21*n12)*inv
  return out
}
function diagonal(x:number,y:number,z:number){return new M().set(x,0,0,0,y,0,0,0,z)}
function add(m:M,n:M,scale:number){
  for(let i=0;i<9;i++)m.elements[i]+=scale*n.elements[i]
  return m
}
function outer(a:V,b=a){
  return new M().set(a.x*b.x,a.x*b.y,a.x*b.z,a.y*b.x,a.y*b.y,a.y*b.z,a.z*b.x,a.z*b.y,a.z*b.z)
}
function inertia(second:M){
  const e=second.elements,s=e[0]+e[4]+e[8]
  return add(diagonal(s,s,s),second,-1)
}
type Solid=Geometry & {volume:number,center:V,tensor:M}
function poly(points:Vec[]):Solid{
  check(points.length>=4,'insufficient hull vertices')
  const vertices=points.map(p=>vec(p)), hull=new ConvexHull().setFromPoints(vertices)
  let volume=0
  const first=new V(), second=diagonal(0,0,0), edges:[number,number][]=[],faces:V[]=[]
  // Signed tetrahedra with one common origin. Integral of xx^T is
  // V/20 times (sum of outer products + outer product of the sum).
  for(const f of hull.faces){
    const tri=[0,1,2].map(i=>f.getEdge(i).head().point)
    const [a,b,c]=tri, dv=a.dot(cross(b,c))/6
    const sum=a.clone().add(b).add(c)
    volume+=dv
    first.addScaledVector(sum,dv/4)
    for(const p of [...tri,sum])add(second,outer(p),dv/20)
    faces.push(f.normal.clone())
    for(let i=0;i<3;i++){
      const j=vertices.indexOf(tri[i]),k=vertices.indexOf(tri[(i+1)%3])
      if(j<k)edges.push([j,k])
    }
  }
  check(volume>0&&Number.isFinite(volume),'zero hull volume')
  const center=first.divideScalar(volume)
  return {vertices,faces,edges,radius:0,volume,center,tensor:inertia(add(second.multiplyScalar(1/volume),outer(center),-1))}
}
export function solid(shape:Shape):Solid{
  if(shape.kind==='hull')return poly(shape.vertices)
  const center=new V(),edges:[number,number][]=[]
  if(shape.kind==='box'){
    const {x,y,z}=vec(shape.half)
    check(Math.min(x,y,z)>0,'empty box')
    const vertices=Array.from({length:8},(_,i)=>{
      for(const j of [1,2,4])if(!(i&j))edges.push([i,i+j])
      return new V(i&1?x:-x,i&2?y:-y,i&4?z:-z)
    })
    return {vertices,faces:axes,edges,radius:0,volume:8*x*y*z,center,
      tensor:diagonal((y*y+z*z)/3,(x*x+z*z)/3,(x*x+y*y)/3)}
  }
  const r=shape.radius,h=shape.kind==='capsule'?shape.halfLength:0
  check(r>0&&h>=0&&Number.isFinite(r+h),'empty round shape')
  const cylinder=Math.PI*r*r*2*h,caps=4/3*Math.PI*r**3,volume=cylinder+caps
  const axial=(cylinder*.5+caps*.4)*r*r/volume
  const side=(cylinder*(r*r/4+h*h/3)+caps*(.4*r*r+h*h+.75*h*r))/volume
  if(h)edges.push([0,1])
  return {vertices:h?[new V(0,-h,0),new V(0,h,0)]:[new V()],faces:[],edges,radius:r,
    volume,center,tensor:diagonal(side,axial,side)}
}

// The pose is the mass centre. Part coordinates and the returned centre
// are relative to the owner's uncentred model origin.
export function compound(parts:Part[],material:string){
  check(parts.length&&new Set(parts.map(p=>p.id)).size===parts.length,'missing or duplicate parts')
  const pieces=parts.map(p=>{
    const shape=solid(p.shape),q=rotation(p.orientation),offset=vec(p.offset)
    const center=shape.center.applyQuaternion(q).add(offset),share=p.share??shape.volume
    check(p.id&&share>=0&&Number.isFinite(share),'invalid part or share')
    return {p,shape,q,offset,center,share}
  })
  const sum=pieces.reduce((s,p)=>s+p.share,0)
  check(sum>0&&Number.isFinite(sum),'empty compound')
  const center=new V(),tensor=diagonal(0,0,0)
  for(const l of pieces)center.addScaledVector(l.center,l.share/sum)
  const lobes=pieces.map(({p,shape,q,offset,center:c,share}):Lobe=>{
    add(tensor,rotateTensor(shape.tensor,q),share/sum)
    add(tensor,inertia(outer(delta(c,center))),share/sum)
    const vertices=shape.vertices.map(v=>v.applyQuaternion(q).add(offset).sub(center))
    const reach=Math.max(...vertices.map(v=>v.length()))+shape.radius
    check(p.clearance===undefined||Number.isFinite(p.clearance)&&p.clearance>=0,'invalid clearance')
    return {id:p.id,clearance:p.clearance,material:p.material??material,vertices,reach,edges:shape.edges,
      faces:shape.faces.map(n=>n.clone().applyQuaternion(q)),radius:shape.radius}
  })
  const e=tensor.elements
  check(e.every(Number.isFinite)&&e[0]>0&&e[0]*e[4]>e[1]*e[3]&&tensor.determinant()>0,'singular inertia')
  return {lobes,center,tensor}
}
