import {Box3,Vector3 as V,Quaternion as Q,Matrix3 as M} from 'three'
import {compound,cross,delta,vec,check,rotateTensor,rotation,type Pose,type Vec,type Part,type Lobe} from './shapes.ts'

export type Handle=Readonly<{owner:string,id:string,generation:number}>
export type Mode='static'|'driven'|'held'|'awake'|'sleeping'|'sensor'
export type MassProperties={centre:Vec,inertia:Vec}
export type Definition=Pose & {
  owner:string,id:string,parts:Part[],mass?:number,massProperties?:MassProperties,mode?:Mode,level?:number,material?:string,
  velocity?:Vec,spin?:Vec,gravity?:boolean,resistance?:number,group?:string,accepts?:string[],
  persistenceOwner?:string,instigator?:string,writePose?:(pose:Pose)=>void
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
export function turn(q:Q,w:V,t:number){
  const speed=w.length()
  return speed*t?new Q().setFromAxisAngle(w.clone().divideScalar(speed),speed*t).multiply(q).normalize():q.clone()
}
export function angular(from:Q,to:Q,time:number){
  const q=to.clone().multiply(from.clone().invert())
  const v=new V(q.x,q.y,q.z)
  return v.normalize().multiplyScalar(Math.sign(q.w||1)*2*Math.acos(Math.min(1,Math.abs(q.w)))/time)
}
export function transform(p:V,q:Q):Pose{return {position:p.toArray(),orientation:q.toArray()}}
export class Body {
  handle:Handle
  key:string
  mode:Mode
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
  mass:number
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
  get im(){return this.mobile?1/this.mass:0}
  get moving(){return this.mode==='awake'||!!this.drive}
  inertia(){
    if(this.mobile)this.inverse.copy(rotateTensor(this.tensor,this.q)).multiplyScalar(this.mass).invert()
    else this.inverse.multiplyScalar(0)
  }
  setSpin(w:V){
    this.w.copy(w)
    this.momentum.copy(w).applyMatrix3(rotateTensor(this.tensor,this.q)).multiplyScalar(this.mass)
  }
  pointVelocity(point:V){return cross(this.w,delta(point,this.p)).add(this.v)}
  apply(j:V,point:V){
    if(!this.im)return
    this.v.addScaledVector(j,this.im)
    this.twist(cross(delta(point,this.p),j))
  }
  twist(j:V){
    if(!this.im)return
    this.momentum.add(j)
    this.w.copy(this.momentum).applyMatrix3(this.inverse)
  }
  sample(t:number):Sample{return {p:this.p.clone(),q:this.q.clone(),t}}
  seed(){this.samples=[this.sample(0),this.sample(dt)];this.clear=this.sample(0)}
  restore(){
    this.p.copy(this.clear.p);this.q.copy(this.clear.q)
    this.inertia()
    if(this.im)this.w.copy(this.momentum).applyMatrix3(this.inverse)
    this.seed()
  }
  finite(){
    return [this.p,this.v,this.w,this.acceleration,this.torque,this.momentum].every(v=>Number.isFinite(v.lengthSq()))&&
      Number.isFinite(this.q.lengthSq())&&this.inverse.elements.every(Number.isFinite)
  }
  pose(){return transform(this.p,this.q)}
  snapshot(){
    return freeze({...this.handle,mode:this.mode,level:this.level,revision:this.revision,
      ...this.pose(),mass:this.mass,velocity:this.v.toArray(),spin:this.w.toArray(),
      center:this.center.toArray(),inertia:this.tensor.clone().multiplyScalar(this.mass).toArray(),
      parts:this.lobes.map(p=>p.id),persistenceOwner:this.persistenceOwner,support:this.support??this.wheelSupport?.()})
  }
  interpolate(t:number){
    const a=this.samples
    let i=1
    while(i<a.length-1&&a[i].t<t)i++
    const l=a[i-1],r=a[i],f=l.t===r.t?1:(t-l.t)/(r.t-l.t)
    return transform(l.p.clone().lerp(r.p,f),l.q.clone().slerp(r.q,f))
  }
  predicted(t:number){
    const p=this.p.clone().addScaledVector(this.v,t).addScaledVector(this.acceleration,t*t/2)
    const w=this.torque.lengthSq()?this.torque.clone().applyMatrix3(this.inverse).multiplyScalar(t/2).add(this.w):this.w
    return {p,q:turn(this.q,w,t)}
  }
  advance(t:number){
    if(!this.moving||!t)return
    if(!this.w.lengthSq()&&!this.torque.lengthSq()){
      this.p.addScaledVector(this.v,t).addScaledVector(this.acceleration,t*t/2)
      this.v.addScaledVector(this.acceleration,t)
      return
    }
    const {p,q}=this.predicted(t)
    this.p.copy(p)
    this.q.copy(q)
    this.v.addScaledVector(this.acceleration,t)
    if(this.im){
      this.momentum.addScaledVector(this.torque,t)
      this.inertia()
      this.w.copy(this.momentum).applyMatrix3(this.inverse)
    }
  }
  swept(l:Lobe,time:number){
    const box=new Box3()
    const angle=time?this.angularSpeed(time)*time:0
    const point=new V()
    for(const v of l.vertices)box.expandByPoint(point.copy(v).applyQuaternion(this.q).add(this.p))
    box.expandByScalar(l.radius+Math.min(2,angle)*l.reach+.0021)
    if(!time)return box
    for(let i=0;i<3;i++){
      const v=this.v.getComponent(i),a=this.acceleration.getComponent(i),t=-v/a
      const end=(v+a*time/2)*time,extreme=t>0&&t<time?v*t/2:0
      box.min.setComponent(i,box.min.getComponent(i)+Math.min(0,extreme,end))
      box.max.setComponent(i,box.max.getComponent(i)+Math.max(0,extreme,end))
    }
    return box
  }
  angularSpeed(time:number){return this.w.length()+(time&&this.torque.lengthSq()?this.torque.clone().applyMatrix3(this.inverse).length()*time:0)}
}
// The camera and controller can cast many times against the same solved
// scene. Keep one box per lobe for read-only broad-phase tests. Part
// replacement gives a new lobe and recentring shifts the existing vertices.
const current=new WeakMap<Lobe,{box:Box3,p:V,q:Q,center:V}>()
export function currentBounds(b:Body,l:Lobe){
  const prior=current.get(l)
  if(prior&&b.center===prior.center&&b.p.equals(prior.p)&&b.q.equals(prior.q))return prior.box
  const box=b.swept(l,0)
  if(prior){
    prior.box=box;prior.center=b.center;prior.p.copy(b.p);prior.q.copy(b.q)
  }else current.set(l,{box,p:b.p.clone(),q:b.q.clone(),center:b.center})
  return box
}
export type State=ReturnType<Body['snapshot']>
export function accepts(a:Body,b:Body){
  return a.ignore!==b.handle&&b.ignore!==a.handle&&(!a.accepts||a.accepts.has(b.group))&&(!b.accepts||b.accepts.has(a.group))
}
