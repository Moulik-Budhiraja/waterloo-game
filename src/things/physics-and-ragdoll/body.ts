import {Box3,Vector3 as V,Quaternion as Q,Matrix3 as M} from 'three'
import {compound,cross,delta,vec,check,rotateTensor,rotation,type Pose,type Vec,type Part,type Lobe} from './shapes.ts'

export type Handle=Readonly<{owner:string,id:string,generation:number}>
export type Mode='static'|'driven'|'held'|'awake'|'sleeping'|'sensor'
export type MassProperties={centre:Vec,inertia:Vec}
export type Definition=Pose & {
  owner:string,id:string,parts:Part[],mass?:number,massProperties?:MassProperties,mode?:Mode,level?:number,material?:string,
  velocity?:Vec,spin?:Vec,gravity?:boolean,resistance?:number,group?:string,accepts?:string[],
  persistenceOwner?:string,instigator?:string,initialRoom?:string,writePose?:(pose:Pose)=>void
}
export type Support={body:Handle,part:string,point:Vec,normal:Vec,velocity:Vec,transform:Pose}
export type Sample={p:V,q:Q,t:number}
export const dt=1/120
export const idOf=(h:Pick<Handle,'owner'|'id'>)=>JSON.stringify([h.owner,h.id])
export function compare(a:string,b:string){return a<b?-1:a>b?1:0}
export function keyOrder(a:Body,b:Body){return compare(a.handle.owner,b.handle.owner)||compare(a.handle.id,b.handle.id)}
export function freeze<T>(o:T):T{
  if(o&&typeof o==='object'&&!Object.isFrozen(o)){
    for(const x of Object.values(o))freeze(x)
    Object.freeze(o)
  }
  return o
}
// Snapshot vectors and part names are already flat copies. Avoid walking
// every coordinate as an object when publishing the fleet at 120 Hz.
function frozen<T>(value:T){Object.freeze(value);return value}
export function freezeSupport(s:Support){
  if(Object.isFrozen(s))return s
  frozen(s.body);frozen(s.point);frozen(s.normal);frozen(s.velocity)
  frozen(s.transform.position)
  if(s.transform.orientation)frozen(s.transform.orientation)
  frozen(s.transform)
  return frozen(s)
}
const spin=new V()
const rotated=new M()
// Apply the axis-angle increment before the old pose. Read the input
// quaternion completely so a joint can write the result in place.
export function turn(q:Q,w:V,t:number,out=new Q()){
  const speed=w.length(),angle=speed*t
  if(!angle)return out.copy(q)
  const scale=1/speed,s=Math.sin(angle/2),r=Math.cos(angle/2)
  const x=w.x*scale*s,y=w.y*scale*s,z=w.z*scale*s
  const a=x*q.w+r*q.x+y*q.z-z*q.y,b=y*q.w+r*q.y+z*q.x-x*q.z
  const c=z*q.w+r*q.z+x*q.y-y*q.x,d=r*q.w-x*q.x-y*q.y-z*q.z
  const norm=Math.sqrt(a*a+b*b+c*c+d*d)
  if(norm===0)return out.identity()
  const inv=1/norm
  return out.set(a*inv,b*inv,c*inv,d*inv)
}
export function angular(from:Q,to:Q,time:number,out=new V()){
  // Multiply the destination orientation by the conjugate of the source.
  const a=-from.x,b=-from.y,c=-from.z,d=from.w,{x,y,z,w}=to
  const rx=x*d+w*a+y*c-z*b,ry=y*d+w*b+z*a-x*c,rz=z*d+w*c+x*b-y*a,rw=w*d-x*a-y*b-z*c
  const scale=1/(Math.sqrt(rx*rx+ry*ry+rz*rz)||1)
  const speed=Math.sign(rw||1)*2*Math.acos(Math.min(1,Math.abs(rw)))/time
  return out.set(rx*scale*speed,ry*scale*speed,rz*scale*speed)
}
export function transform(p:V,q:Q):Pose{return {position:p.toArray(),orientation:q.toArray()}}
// Recompute angular velocity after an impulse or a change of orientation.
// The inverse tensor is in world coordinates and stored column-major.
export function spinFromMomentum(b:Body){
  const e=b.inverse.elements,{x,y,z}=b.momentum
  b.w.set(e[0]*x+e[3]*y+e[6]*z,e[1]*x+e[4]*y+e[7]*z,e[2]*x+e[5]*y+e[8]*z)
}
export class Body {
  rank=0
  handle:Handle
  key:string
  private kind:Mode='awake'
  private kg=1
  private inverseMass=1
  get mode(){return this.kind}
  set mode(mode:Mode){
    this.kind=mode
    this.inverseMass=this.mobile?1/this.kg:0
  }
  level:number
  group:string
  ignore?:Handle
  rig?:object
  overlap?:Map<Body,number>
  accepts?:Set<string>
  instigator?:string
  persistenceOwner?:string
  lobes:Lobe[]
  center:V
  tensor:M
  inverse=new M()
  get mass(){return this.kg}
  set mass(value:number){
    this.kg=value
    this.inverseMass=this.mobile?1/value:0
  }
  p:V
  q:Q
  v:V
  w:V
  momentum=new V()
  acceleration=new V()
  torque=new V()
  loads:{v:V,point?:V,steps:number}[]=[]
  gravity:boolean
  resistance:number
  writePose?:Definition['writePose']
  samples:Sample[]=[]
  clear!:Sample
  room?:{id:string,level:number}
  suspended=false
  get reach(){let r=0;for(const l of this.lobes)r=Math.max(r,l.reach);return r}
  quiet=0
  revision=1
  wheelPlane?:{point:V,normal:V}
  wheelGrounded=false
  wheelSupport?:()=>Support|undefined
  support?:Support
  drive?:{from:Sample,to:Sample}
  lastDrive=-Infinity
  transaction?:string
  constructor(d:Definition,generation:number,geometry=compound(d.parts,d.material??'hard')){
    this.handle=Object.freeze({id:d.id,owner:d.owner,generation})
    this.key=idOf(d)
    this.mode=d.mode??'awake'
    this.level=d.level??0
    if(d.initialRoom!==undefined)this.room={id:d.initialRoom,level:this.level}
    this.group=d.group??'solid'
    this.accepts=d.accepts&&new Set(d.accepts)
    this.instigator=d.instigator
    this.persistenceOwner=d.persistenceOwner
    this.mass=d.mass??1
    this.resistance=d.resistance??3
    this.gravity=d.gravity!==false
    check(d.owner&&d.id&&this.mass>0&&Number.isFinite(this.mass)&&this.resistance>=0&&
      Number.isFinite(this.resistance)&&Number.isFinite(this.level)&&
      ['static','held','driven','sensor','awake','sleeping'].includes(this.mode),'invalid definition')
    this.p=vec(d.position)
    this.q=rotation(d.orientation)
    this.v=vec(d.velocity)
    this.w=vec(d.spin)
    if(this.mode!=='awake'){this.v.setScalar(0);this.w.setScalar(0)}
    this.lobes=geometry.lobes
    this.tensor=geometry.tensor
    this.center=geometry.center
    if(d.massProperties)this.properties(d.massProperties,this.mass,false)
    this.writePose=d.writePose
    this.inertia()
    this.setSpin(this.w)
    check(this.finite(),'nonfinite mass or motion')
    this.seed()
  }
  // Local parts are stored relative to the CG. A runtime change must keep
  // both the world transform and the velocity of the modelling origin.
  properties({centre,inertia}:MassProperties,mass:number,preserve=true){
    check(centre&&inertia&&Number.isFinite(mass)&&mass>0,'invalid mass properties')
    const next=vec(centre),diag=vec(inertia).divideScalar(mass)
    check(Number.isFinite(next.lengthSq())&&diag.toArray().every(x=>x>0&&Number.isFinite(x))&&
      Number.isFinite(diag.x*diag.y*diag.z)&&diag.x*diag.y*diag.z>0,'invalid principal inertia')
    const shift=delta(next,this.center)
    if(preserve){
      const world=shift.clone().applyQuaternion(this.q)
      this.p.add(world)
      this.v.add(cross(this.w,world))
    }
    for(const l of this.lobes){
      l.reach=0
      for(const v of l.vertices)l.reach=Math.max(l.reach,v.sub(shift).length()+l.radius)
    }
    this.center=next
    this.mass=mass
    this.tensor=new M().set(diag.x,0,0,0,diag.y,0,0,0,diag.z)
    if(preserve){this.inertia();this.setSpin(this.w);this.seed()}
  }
  get mobile(){return this.mode==='awake'||this.mode==='sleeping'}
  get im(){return this.inverseMass}
  get moving(){return this.mode==='awake'||!!this.drive}
  inertia(){
    if(this.mobile)rotateTensor(this.tensor,this.q,this.inverse,this.mass)
    else this.inverse.multiplyScalar(0)
  }
  setSpin(w:V){
    this.w.copy(w)
    this.momentum.copy(w).applyMatrix3(rotateTensor(this.tensor,this.q,rotated)).multiplyScalar(this.mass)
  }
  pointVelocity(point:V,out=new V()){
    out.subVectors(point,this.p)
    return out.crossVectors(this.w,out).add(this.v)
  }
  apply(j:V,point:V){
    if(!this.im)return
    this.v.addScaledVector(j,this.im)
    this.twist(cross(delta(point,this.p),j))
  }
  twist(j:V){
    if(!this.im)return
    this.momentum.add(j)
    spinFromMomentum(this)
  }
  sample(t:number):Sample{return {p:this.p.clone(),q:this.q.clone(),t}}
  seed(){this.samples=[this.sample(0),this.sample(dt)];this.clear=this.sample(0)}
  restore(){
    this.p.copy(this.clear.p);this.q.copy(this.clear.q)
    this.inertia()
    if(this.im)spinFromMomentum(this)
    this.seed()
  }
  finite(){
    if(!Number.isFinite(this.p.lengthSq())||!Number.isFinite(this.v.lengthSq())||!Number.isFinite(this.w.lengthSq())||
      !Number.isFinite(this.acceleration.lengthSq())||!Number.isFinite(this.torque.lengthSq())||
      !Number.isFinite(this.momentum.lengthSq())||!Number.isFinite(this.q.lengthSq()))return false
    const e=this.inverse.elements
    for(let i=0;i<e.length;i++)if(!Number.isFinite(e[i]))return false
    return true
  }
  pose(){return transform(this.p,this.q)}
  private shapeState?:{mass:number,lobes:Lobe[],tensor:M,origin:V,center:Vec,inertia:number[],parts:string[]}
  snapshot(){
    let shape=this.shapeState
    if(!shape||shape.lobes!==this.lobes||shape.mass!==this.mass||shape.tensor!==this.tensor||shape.origin!==this.center){
      shape=this.shapeState={mass:this.mass,lobes:this.lobes,tensor:this.tensor,origin:this.center,
        center:frozen(this.center.toArray()),inertia:frozen(this.tensor.clone().multiplyScalar(this.mass).toArray()),
        parts:frozen(this.lobes.map(p=>p.id))}
    }
    const support=this.support??this.wheelSupport?.()
    return frozen({...this.handle,mode:this.mode,level:this.level,revision:this.revision,
      position:frozen(this.p.toArray()),orientation:frozen(this.q.toArray()),mass:this.mass,
      velocity:frozen(this.v.toArray()),spin:frozen(this.w.toArray()),center:shape.center,inertia:shape.inertia,
      parts:shape.parts,persistenceOwner:this.persistenceOwner,support:support&&freezeSupport(support)})
  }
  interpolate(t:number){
    const a=this.samples
    let i=1
    while(i<a.length-1&&a[i].t<t)i++
    const l=a[i-1],r=a[i],f=l.t===r.t?1:(t-l.t)/(r.t-l.t)
    return transform(l.p.clone().lerp(r.p,f),l.q.clone().slerp(r.q,f))
  }
  predicted(t:number,out={p:new V(),q:new Q()}){
    out.p.copy(this.p).addScaledVector(this.v,t).addScaledVector(this.acceleration,t*t/2)
    const w=this.torque.lengthSq()?spin.copy(this.torque).applyMatrix3(this.inverse).multiplyScalar(t/2).add(this.w):this.w
    turn(this.q,w,t,out.q)
    return out
  }
  advance(t:number){
    if(!this.moving||!t)return
    if(!this.w.lengthSq()&&!this.torque.lengthSq()){
      this.p.addScaledVector(this.v,t).addScaledVector(this.acceleration,t*t/2)
      this.v.addScaledVector(this.acceleration,t)
      return
    }
    this.predicted(t,this)
    this.v.addScaledVector(this.acceleration,t)
    if(this.im){
      this.momentum.addScaledVector(this.torque,t)
      this.inertia()
      spinFromMomentum(this)
    }
  }
  swept(l:Lobe,time:number,box=new Box3()){
    const prior=current.get(l)
    if(prior&&samePose(this,prior))box.copy(prior.core)
    else coreBounds(this,l,box)
    const angle=time?this.angularSpeed(time)*time:0
    box.expandByScalar(l.radius+Math.min(2,angle)*l.reach+.0021)
    if(!time)return box
    if(this.acceleration.x===0&&this.acceleration.y===0&&this.acceleration.z===0){
      const x=this.v.x*time,y=this.v.y*time,z=this.v.z*time
      box.min.x+=Math.min(0,x);box.max.x+=Math.max(0,x)
      box.min.y+=Math.min(0,y);box.max.y+=Math.max(0,y)
      box.min.z+=Math.min(0,z);box.max.z+=Math.max(0,z)
    }else for(let i=0;i<3;i++){
      const v=this.v.getComponent(i),a=this.acceleration.getComponent(i),t=-v/a
      const end=(v+a*time/2)*time,extreme=t>0&&t<time?v*t/2:0
      box.min.setComponent(i,box.min.getComponent(i)+Math.min(0,extreme,end))
      box.max.setComponent(i,box.max.getComponent(i)+Math.max(0,extreme,end))
    }
    return box
  }
  angularSpeed(time:number){return this.w.length()+(time&&this.torque.lengthSq()?spin.copy(this.torque).applyMatrix3(this.inverse).length()*time:0)}
}
// The camera and controller can cast many times against the same solved
// scene. Keep one box per lobe for read-only broad-phase tests. Part
// replacement gives a new lobe and recentring shifts the existing vertices.
type Bounds={core:Box3,entry:{body:Body,lobe:Lobe,box:Box3},p:V,q:Q,center:V}
const current=new WeakMap<Lobe,Bounds>()
function samePose(b:Body,row:Bounds){return b.center===row.center&&b.p.equals(row.p)&&b.q.equals(row.q)}
function coreBounds(b:Body,l:Lobe,box:Box3){
  const points=l.vertices,{x,y,z,w}=b.q,p=b.p
  let lx=Infinity,ly=Infinity,lz=Infinity,hx=-Infinity,hy=-Infinity,hz=-Infinity
  for(let i=0;i<points.length;i++){
    const a=points[i]
    const tx=2*(y*a.z-z*a.y),ty=2*(z*a.x-x*a.z),tz=2*(x*a.y-y*a.x)
    const rx=a.x+w*tx+y*tz-z*ty+p.x,ry=a.y+w*ty+z*tx-x*tz+p.y,rz=a.z+w*tz+x*ty-y*tx+p.z
    lx=Math.min(lx,rx);ly=Math.min(ly,ry);lz=Math.min(lz,rz)
    hx=Math.max(hx,rx);hy=Math.max(hy,ry);hz=Math.max(hz,rz)
  }
  box.min.set(lx,ly,lz);box.max.set(hx,hy,hz)
  return box
}
export function currentBounds(b:Body,l:Lobe){return currentEntry(b,l).box}
// Publish a new entry with each box. A callback may be partway through
// an earlier scan when it moves a body or queries shared geometry.
export function currentEntry(b:Body,l:Lobe){
  const prior=current.get(l)
  if(prior?.entry.body===b&&samePose(b,prior))return prior.entry
  // The solver checks the current pose, then sweeps from it. Keep the
  // unpadded box so each query applies its own margin exactly once.
  const core=coreBounds(b,l,prior?.core??new Box3())
  const entry={body:b,lobe:l,box:core.clone().expandByScalar(l.radius+.0021)}
  if(prior){
    prior.entry=entry;prior.center=b.center;prior.p.copy(b.p);prior.q.copy(b.q)
  }else current.set(l,{core,entry,p:b.p.clone(),q:b.q.clone(),center:b.center})
  return entry
}
export type State=ReturnType<Body['snapshot']>
export function accepts(a:Body,b:Body){
  return a.ignore!==b.handle&&b.ignore!==a.handle&&(!a.accepts||a.accepts.has(b.group))&&(!b.accepts||b.accepts.has(a.group))
}
