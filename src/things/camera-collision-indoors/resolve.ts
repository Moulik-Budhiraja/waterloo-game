import type {Plan} from '../../layout.ts'
import {PerspectiveCamera,Vector3} from 'three'
import type {Physics} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Request,Result} from '../third-person-camera/safety.ts'
import {Recovery} from '../third-person-camera/framing.ts'
import {Space,cylinder} from './space.ts'
import {contact,radius,sweep} from './sweep.ts'

const vertical=new Vector3(0,1,0)
const tuple=(v:Vector3)=>Object.freeze(v.toArray())
export class Resolver {
  private plan?:Plan
  constructor(plan?:Plan){this.plan=plan}
  private projection=new PerspectiveCamera()
  private recovery=new Recovery()
  private cabin?:Space['bus']
  private old?:Request
  private last?:Result
  private elapsed=0
  private oldRadius=0
  private preferredTime=0
  private borrowed=0
  private drop=0
  private release=0
  private inward?:{from:number,to:number,time:number}
  reset(){
    this.cabin=undefined
    this.last=this.old=this.inward=undefined
    this.elapsed=this.preferredTime=this.borrowed=this.drop=this.release=0
  }
  solve(q:Request,max:number,physics:Physics,room?:Room,neck?:Vector3,sceneSpace=new Space()){
    if(q.snap)this.reset()
    // Re-express both endpoints of the previous sweep in the current deck
    // frame. Common vehicle motion must not become look-ahead or parallax.
    const bus=sceneSpace.bus,oldBus=this.cabin
    if(bus&&oldBus&&oldBus.code===bus.code&&this.last&&this.old){
      const angle=bus.angle-oldBus.angle
      const carry=(p:Vector3)=>p.clone().sub(new Vector3(oldBus.x,oldBus.y,oldBus.z))
        .applyAxisAngle(vertical,angle).add(new Vector3(bus.x,bus.y,bus.z))
      this.last={...this.last,eye:carry(this.last.eye)}
      this.old={...this.old,anchor:carry(this.old.anchor),direction:this.old.direction.clone().applyAxisAngle(vertical,angle)}
    }
    this.cabin=bus?{...bus}:undefined
    const {head,anchor,direction:f,distance:want,dt}=q
    const right=new Vector3(-f.z,0,f.x).normalize(),up=right.clone().cross(f)
    const lens=this.projection
    lens.fov=q.field;lens.aspect=q.aspect;lens.near=q.near;lens.updateProjectionMatrix()
    const r=radius(lens),tan=Math.tan(q.field*Math.PI/360)
    // For the final sweep centre the enclosing sphere on the near plane.
    // This protects the eye without wasting a second near distance behind it.
    const lensRadius=radius(lens,q.near)
    const {origin}=sceneSpace
    const world=(p:Vector3)=>origin?new Vector3(p.x-origin,p.y,p.z):p
    const cast=(a:Vector3,b:Vector3,size=r)=>{
      const cut=sceneSpace.exit(a,b,size)
      if(cut===1)return contact()
      const from=cut?a.clone().lerp(b,cut):a
      const hit=sceneSpace.cast(from,b,size,sweep(physics,room,world(from),world(b),size,this.plan,true,sceneSpace.vehicle?.parking?.key))
      hit.fraction=cut+(1-cut)*hit.fraction
      return hit
    }
    const poles=sceneSpace.poles()
    const pivot=anchor.clone().lerp(q.pivot,cast(anchor,q.pivot).fraction)
    // A soffit can intersect the raised boom while leaving a full-length
    // view below it. Test the vertical alternative before changing zoom.
    let overhead=false
    const space=(a:Vector3,b:Vector3)=>{
      const hit=cast(a,b)
      if(hit.normal.y<-.8&&hit.part.includes(':body:')){
        const lower=cast(a,b.clone().addScaledVector(up,-.18))
        if(lower.fraction===1){overhead=true;return lower}
      }
      return hit
    }
    const boom=space(pivot,q.eye)
    for(const p of sceneSpace.bodies)cylinder(anchor,q.eye,p,r,boom)
    let limit=Math.min(max,want*boom.fraction)
    let blocker=boom.part||(limit<want?'physics':'')
    // Sample future boom positions along the look arc. A forecast can only
    // reduce the target. The current contact remains a hard cap.
    if(this.old&&dt>0){
      const move=anchor.clone().sub(this.old.anchor).multiplyScalar(.1/dt).clampLength(0,.6)
      const angle=Math.max(-.35,Math.min(.35,Math.atan2(this.old.direction.clone().cross(f).y,
        this.old.direction.dot(f))*.1/dt))
      let forecast=limit
      if(move.lengthSq()>1e-9||Math.abs(angle)>1e-5){
        for(const t of [.333333,.666667,1]){
          const a=anchor.clone().addScaledVector(move,t)
          const b=q.eye.clone().sub(anchor).applyAxisAngle(vertical,t*angle).add(a)
          forecast=Math.min(forecast,want*space(a,b).fraction)
        }
      }
      if(forecast<this.recovery.arm&&forecast<limit){
        if(!this.inward||Math.abs(this.inward.to-forecast)>.001)
          this.inward={from:this.recovery.arm,to:forecast,time:0}
        const s=this.inward,u=Math.min(1,(s.time+=dt)/.1)
        limit=Math.min(limit,s.from+(s.to-s.from)*u*u*(3-2*u))
      }else this.inward=undefined
    }
    if(overhead){this.release=0;this.drop=Math.min(.1,this.drop+dt)}
    else if((this.release+=dt)>.1)this.drop=Math.max(0,this.drop-dt)
    const u=this.drop*10,drop=-.18*u*u*(3-2*u)
    const arm=this.recovery.update(dt,want,limit,!this.old||!this.last?.visible)
    const clear=(a:Vector3,b:Vector3)=>sceneSpace.cast(a,b,0,contact()).fraction===1&&(physics.viewCast?.(a.x-origin,a.y,a.z,b.x-origin,b.y,b.z)??1)>=1
    const probes=[head,...[right,up].flatMap(axis=>[-.075,.075].map(k=>head.clone().addScaledVector(axis,k)))]
    const samples=(eye:Vector3)=>probes.map(p=>{
      const v=p.clone().sub(eye),z=v.dot(f),x=v.dot(right)/(z*tan),y=v.dot(up)/(z*tan)
      return Object.freeze({x:.5+.5*x/q.aspect,y:.5-.5*y,
        seen:z>q.near&&Math.abs(x)<=.9*q.aspect&&Math.abs(y)<=.9&&clear(eye,p)})
    })
    const offsets=q.side?[q.side,q.side/2,0,-q.side/2,-q.side]:[0,.28,-.28]
    const sign=Math.sign(q.side)||1
    // Keep the borrowed side through a tight turn. Minimise lateral crop
    // near the face while maintaining the aim disc and neck margin.
    const tightSign=this.old?.side===q.side&&this.last?.reason==='head'?Math.sign(this.last.side)||sign:sign
    const tight=[.13,.125,.14,.15].flatMap(k=>[k*tightSign,-k*tightSign])
    let failed=0
    const trial=(d:number,side:number,lift:number,relative:boolean):Result|undefined=>{
      const eye=(relative?head.clone():anchor.clone().lerp(pivot,d/want))
        .addScaledVector(f,-d).addScaledVector(right,side).addScaledVector(up,lift)
      const v=head.clone().sub(eye),depth=v.dot(f)
      failed++
      if(depth<=q.near||Math.hypot(v.dot(right),v.dot(up))<Math.max(.13+.05*depth*tan,.08*depth*tan))return
      if(neck){
        const base=neck.clone().sub(eye),h=.9*base.dot(f)*tan
        if(Math.abs(base.dot(up))>h||Math.abs(base.dot(right))>h*q.aspect)return
      }
      const points=samples(eye)
      if(!points[0].seen||points.filter(p=>p.seen).length<4)return
      const centre=eye.clone().addScaledVector(f,q.near)
      if(sceneSpace.exit(centre,centre,lensRadius))return
      const line=cast(anchor,centre,lensRadius)
      for(const p of poles)cylinder(centre,centre,p,lensRadius,line)
      if(line.fraction<1){blocker=line.part;return}
      if(this.last&&this.old){
        const turn=this.old.direction.angleTo(f)
        const steps=Math.max(1,Math.ceil(turn/.5))
        const margin=Math.max(this.old.near,q.near)*(1-Math.cos(turn/(2*steps)))
        const axis=this.old.direction.clone().cross(f)
        if(axis.lengthSq()<1e-12)axis.copy(right)
        else axis.normalize()
        let from=this.last.eye.clone().addScaledVector(this.old.direction,this.old.near)
        for(let i=1;i<=steps;i++){
          const t=i/steps,dir=this.old.direction.clone().applyAxisAngle(axis,turn*t)
          const to=this.last.eye.clone().lerp(eye,t).addScaledVector(dir,this.old.near+(q.near-this.old.near)*t)
          const path=cast(from,to,Math.max(lensRadius,this.oldRadius)+margin)
          for(const p of poles)cylinder(from,to,p,Math.max(lensRadius,this.oldRadius)+margin,path)
          if(path.fraction>0&&path.fraction<1){blocker=path.part;return}
          from=to
        }
      }
      return {eye,side,distance:d,visible:true,reason:relative?'head':d<want?'restricted':'clear'}
    }
    function choose(start:number){
      for(let d=start;d>.1;d-=d<.35?.01:.05){
        for(const side of offsets)for(const lift of drop?[drop,0,.18,-.18,.36]:[0,.18,-.18,.36]){
          const result=trial(d,side,lift,false)
          if(result)return result
        }
        for(const side of d<.3?[...tight,0]:[.15*sign,-.15*sign,...tight,0])for(const lift of [0,-.025,-.04,-.055,.18*d*tan,.06,.12,.16]){
          const result=trial(d,side,lift,true)
          if(result)return result
        }
      }
    }
    let choice=choose(arm)
    // The selected shoulder can point into a jamb while the other side
    // is still open. Re-test the corrected boom against its own contact.
    if(!choice&&arm<max)choice=choose(Math.min(.45,max))
    if(choice&&choice.distance>arm)this.recovery.update(0,want,choice.distance,true)
    // Keep a borrowed shoulder until the original one stays clear. A player
    // swap already carries its own blend and must not inherit this delay.
    if(choice&&this.last&&this.old?.side===q.side&&this.last.side!==q.side&&choice.side===q.side){
      const t=Math.min(1,Math.max(0,(this.preferredTime+=dt)-.1)*10)
      const side=this.borrowed+(q.side-this.borrowed)*t*t*(3-2*t)
      if(t<1){
        const relative=choice.reason==='head'
        const lift=choice.eye.clone().sub(relative?head:anchor.clone().lerp(pivot,choice.distance/want)).dot(up)
        choice=trial(choice.distance,side,lift,relative)??choice
      }
    }else{
      this.preferredTime=0
      this.borrowed=choice?.side??0
    }
    const result=choice??{eye:anchor.clone(),side:0,distance:0,visible:false,reason:'eye'}
    if(result.distance<arm)this.recovery.update(0,want,result.distance,true)
    this.elapsed=result.distance>=(this.last?.distance??Infinity)&&(this.last?.distance??Infinity)<want?this.elapsed+dt:0
    this.last=result;this.old=q;this.oldRadius=lensRadius
    const state=Object.freeze({mode:q.mode,requested:tuple(q.eye),pivot:tuple(pivot),eye:tuple(result.eye),
      ray:tuple(f),head:Object.freeze(samples(result.eye)),arm:result.distance,side:result.side,reason:result.reason,
      clearance:lensRadius,blockers:Object.freeze(blocker?[blocker]:[]),fade:Object.freeze([]),transition:this.elapsed,failed})
    return {result,state}
  }
}
