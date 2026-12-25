import {Matrix3,Vector3 as V} from 'three'
import type {PhysicsService,Handle,State,Vec} from '../physics-and-ragdoll/service.ts'
import {rotation,rotateTensor,vec} from '../physics-and-ragdoll/shapes.ts'
import {unit,type Profile} from './profiles.ts'

export type Conditions={wind?:Vec,closed?:boolean,submerged?:number,wet?:number,surface?:string,air?:boolean,
  support?:{normal:Vec,velocity:Vec,body:Handle,point:Vec}}
export function flight(p:Profile,b:State,e:Conditions){
  const {kind,radius:r}=p,orientation=rotation(b.orientation)
  const n=new V(0,1,0).applyQuaternion(orientation),axis=new V(0,0,-1).applyQuaternion(orientation)
  const wind=e.closed?new V():vec(e.wind).clampLength(0,25)
  const d=vec(b.velocity).sub(wind),s=d.length()
  d.normalize()
  const exposure=e.air===false?0:1-unit(e.submerged??0)
  const spin=vec(b.spin),change=spin.clone(),point=vec(b.position),lift=new V()
  let area=Math.PI*r*r,cd=p.drag
  if(kind==='stone'||kind==='puck'){
    const a=n.dot(d)
    area=area*Math.abs(a)+2*r*(kind==='stone'?.115:.0254)*Math.sqrt(Math.max(0,1-a*a))
  }else if(kind==='disc'){
    const a=-n.dot(d)
    cd+=.9*a*a
    lift.copy(n).addScaledVector(d,a).multiplyScalar(Math.max(-.8,Math.min(.8,.15+1.8*a)))
  }else if(kind==='shuttle'){
    point.addScaledVector(axis,-.035)
    if(axis.dot(d)<-1+1e-12)point.add(new V(.0001,0,0).applyQuaternion(orientation))
    change.lerp(axis.clone().multiplyScalar(axis.dot(spin)),.15*exposure)
  }else if(s){
    if(kind==='football')cd*=3-2*axis.dot(d)**2
    lift.crossVectors(spin,d).multiplyScalar(r/s).clampLength(0,.3)
  }
  change.multiplyScalar(1-.001*exposure).sub(spin)
  const q=.6*area*s*s,force=lift.addScaledVector(d,-cd).multiplyScalar(q*exposure)
  const w=force.clone().divideScalar(120*b.mass)
  if(w.lengthSq())force.multiplyScalar(Math.max(0,Math.min(1,.5*s/w.length(),-2*s*d.dot(w)/w.lengthSq())))
  return {wind,q,force,point,change,n}
}

// Convert a world angular velocity correction into a pure force couple.
export function couple(service:PhysicsService,h:Handle,b:State,change:V,r:number){
  if(!change.lengthSq())return
  const torque=change.applyMatrix3(rotateTensor(new Matrix3().fromArray(b.inertia),rotation(b.orientation))).multiplyScalar(120)
  const arm=new V(1,0,0)
  if(Math.abs(torque.x)>.9*torque.length())arm.set(0,1,0)
  arm.cross(torque).setLength(r)
  const f=torque.cross(arm).divideScalar(2*r*r)
  service.forceAt(h,vec(b.position).add(arm).toArray(),f.toArray())
  service.forceAt(h,vec(b.position).sub(arm).toArray(),f.negate().toArray())
}
export function ground(p:Profile,b:State,e:Conditions,up:V,brush:number){
  const support=b.support??e.support,s=e.surface,change=new V(),curl=new V()
  if(!support)return {change,curl,brush:0}
  const n=vec(support.normal),spin=vec(b.spin),axial=spin.dot(n)
  const flat=s==='ice'&&up.dot(n)>=.98&&p.kind==='stone'&&
    vec(support.point).sub(vec(b.position)).dot(up)<-.05
  if(flat){
    const arm=new V(0,-.0575,0).sub(vec(b.center)).applyQuaternion(rotation(b.orientation))
    const v=vec(b.velocity).sub(vec(support.velocity)).add(spin.clone().cross(arm)).projectOnPlane(n)
    curl.crossVectors(n,v.clone().normalize()).multiplyScalar(.025*Math.max(-1,Math.min(1,axial))*Math.min(1,v.length()/.25)*(1-.5*brush))
  }
  const roll=p.kind==='disc'||p.kind==='shuttle'||p.kind==='puck'||p.kind==='stone'?3:
    s==='ice'?1:s==='turf'?12:s==='soil'||s==='clay'?6:s==='snow'||s==='sand'?45:3
  const twist=s==='ice'&&p.kind==='stone'?.1:s==='ice'&&p.kind==='puck'?.25:roll
  change.copy(spin).projectOnPlane(n).clampLength(0,roll/120).negate()
  change.addScaledVector(n,-Math.sign(axial)*Math.min(Math.abs(axial),twist/120))
  return {change,curl,brush:flat?brush:0}
}

// Dropped implements tumble. Project the compound hull onto the plane
// normal to the relative wind and count overlapping lobes only once.
export function silhouette(lobes:import('../physics-and-ragdoll/shapes.ts').Lobe[],axis:V){
  const x=new V(0,1,0)
  if(Math.abs(axis.y)>.9)x.set(1,0,0)
  x.cross(axis).normalize()
  const y=axis.clone().cross(x)
  type Point=[number,number]
  const points:Point[]=[]
  for(const {vertices,radius} of lobes)for(const p of vertices){
    const a=x.dot(p),b=y.dot(p)
    if(!radius)points.push([a,b])
    else for(let i=0;i<32;i++)points.push([a+radius*Math.cos(i*Math.PI/16),b+radius*Math.sin(i*Math.PI/16)])
  }
  points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const cross=(a:Point,b:Point)=>a[0]*b[1]-a[1]*b[0]
  function chain(){
    const stack:Point[]=[]
    for(const p of points){
      while(stack.length>=2){
        const a=stack[stack.length-2],b=stack[stack.length-1]
        if(cross(a,b)+cross(b,p)+cross(p,a)>0)break
        stack.pop()
      }
      stack.push(p)
    }
    return stack.slice(0,-1)
  }
  const lower=chain()
  points.reverse()
  const hull=lower.concat(chain())
  return hull.reduce((s,p,i)=>s+cross(p,hull[(i+1)%hull.length]),0)/2
}
