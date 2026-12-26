import {angular,dt} from '../physics-and-ragdoll/body.ts'
import {silhouette,type Conditions} from './forces.ts'
import {unit} from './profiles.ts'
import {clips} from './clips.ts'
import {Matrix4,Quaternion as Q,Vector3 as V} from 'three'
import {fitContact} from '../character-animation/hands.ts'
import {reach} from '../character-animation/feet.ts'
import {smoothWeight as smooth} from '../character-animation/layers.ts'
import {compound,rotation,vec} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService,Handle,State,Pose} from '../physics-and-ragdoll/service.ts'
import {aimFrame,type Request} from './motion.ts'
import {implement,reference,strokes,type Stroke} from './tools.ts'
import {profile} from './profiles.ts'

const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1)
const rot=(axis:V,angle:number)=>new Q().setFromAxisAngle(axis,angle)
// Cubic Hermite between a rest and the contact tangent. Short exit segment
// lets the head clear the ball before settling into the recovery pose.
function arc(t:number,m:Stroke){
  const keys=clips[m==='badminton'?'racket':m]
  for(let i=1;i<keys.length;i++){
    const [a,x,v]=keys[i-1],[b,y,w]=keys[i]
    if(t>b)continue
    const u=(t-a)/(b-a)
    return x+(y-x)*smooth(u)+(b-a)*u*(1-u)*((1-u)*v-u*w)
  }
  return keys[keys.length-1][1]
}
export class Swing {
  m:Stroke
  rig:ReturnType<typeof implement>
  center:V
  handle?:Handle
  skin?:Handle
  untag?:()=>void
  hit=false
  expired=false
  last?:Pose
  private velocity=new V()
  private spin=new V()
  private sign:number
  private r:Request
  private physics:PhysicsService
  constructor(r:Request,physics:PhysicsService){
    this.r=r;this.physics=physics;this.m=r.motion as Stroke
    this.sign=r.side==='R'?1:-1
    const standard=implement(this.m,this.sign)
    this.rig=r.implement??standard
    const {depth,grips,mass}=this.rig
    if(!(depth>0&&mass>0&&Number.isFinite(depth+mass))||grips.length!==standard.grips.length||
      grips.some(v=>!Number.isFinite(v.length())))throw Error('invalid implement')
    // A bound actor already has a measured driven hand and boot. Borrow
    // the exact handle through the public pose and overlap providers.
    if(this.m==='palm'||this.m==='kick'){
      const name=(this.m==='palm'?'Hand':'Foot')+r.side
      // An idle rig may still be outside the active broad phase.
      const joint=r.body.bones[name].getWorldPosition(new V()).toArray()
      const nearby=physics.overlap({kind:'sphere',radius:.18},{position:joint},{owner:'rig/'+name})
      const part=physics.pose(r.body)?.parts.find(p=>p.owner==='rig/'+name)
      if(part){
        this.skin=nearby
          .find(p=>p.body.id===part.id&&p.body.generation===part.generation)?.body
        if(!this.skin)throw Error('missing skin')
        this.handle=this.skin
      }
    }
    this.center=compound(this.rig.parts,'face').center
  }
  frame(t:number){
    const {r,m,sign,rig}=this,[kind,peak,hit,end,speed]=strokes[m]
    const {q}=aimFrame(r.aim()),root=r.body.root!.getWorldPosition(new V())
    const h=m==='hockey',g=m==='club',serve=m==='serve',boot=m==='kick',palm=m==='palm'
    const tilt=h?0:serve?-Math.PI/36:Math.PI/18
    const face=rot(X,tilt),target=vec(reference(m))
    target.x*=sign
    if(serve){target.multiplyScalar(r.heightRatio??1);target.y-=.052}
    if(h)target.y=.0345
    const gap=(kind==='shuttle'?.055:profile(kind).radius)+rig.depth
    target.addScaledVector(Z.clone().applyQuaternion(face),gap)
    if(g)target.y=.033
    if(boot){
      // Raise the heel clear of support while keeping the same face plane.
      target.z+=(.13-target.y)*Math.tan(tilt)
      target.y=.13
    }
    const roll=h||serve||palm||boot?0:sign*(g?-2.79:-2.17)
    const base=face.clone().multiply(rot(Z,roll))
    const contact=target.clone()
    const pivot=h?new V(0,1.195,0):boot?new V(0,.73,0):palm?new V(0,-.3,0):
      new V(0,m==='paddle'?-.34:rig.grips[0].y,0)
    const angle=arc(t,m)
    const orientation=base.clone().multiply(rot(X,Math.sign(pivot.y)*angle))
    const pos=target.add(pivot.clone().applyQuaternion(base)).sub(pivot.clone().applyQuaternion(orientation))
    const settle=smooth((t-hit)/(end-hit))
    if(serve){
      const down=1-smooth((t-.51)/.19)
      pos.add(new V(.24*sign,-.45,-.19).multiplyScalar(down))
      pos.add(new V(-.49*sign,-.92,.07).multiplyScalar(settle))
      if(t<peak)pos.y-=.36*(1-smooth(t/peak))
    }else if(boot||palm){
      pos.z+=.075*settle
    }else{
      pos.z+=.035*angle*angle
      pos.x-=sign*(m==="bat"?.04:.18)*settle
      if(peak){pos.z+=.095*(1-smooth(t/peak));pos.y+=.035*(1-smooth(t/peak))}
      if(g)pos.y+=.17*Math.max(0,-Math.sin(angle))
    }
    // Hold a straight tangent across the two samples bracketing the
    // marker. Outside them ease back into the full rotating swing.
    const seconds=t-hit
    const weight=1-smooth((Math.abs(seconds)-1/120)/.018)
    if(weight){
      const normal=Z.clone().applyQuaternion(face).negate()
      if(g){normal.y=0;normal.z=-1/Math.cos(tilt)}
      pos.lerp(contact.addScaledVector(normal,speed*seconds),weight)
      orientation.slerp(base,weight)
    }
    orientation.premultiply(q)
    const point=pos.applyQuaternion(q).add(root)
    return {point,orientation,position:point.clone().add(this.center.clone().applyQuaternion(orientation)).toArray()}
  }
  sample(t:number,b:State,pose:Record<string,Q>){
    const {r,m,sign,physics,rig}=this,{bones}=r.body
    const {point,orientation,position}=this.frame(t)
    const next={position,orientation:orientation.toArray()}
    const ignore=this.handle?[this.handle]:[]
    const filter={ignore,level:b.level,sensors:false,actors:false,test:(h:Handle)=>{
      if(h.generation===b.generation)return false
      const state=physics.read(h)
      return !state||state.mode==='static'||state.mode==='driven'
    }}
    const old=this.last??next
    for(const part of rig.parts){
      const at=(p:Pose)=>{
        const q=rotation(p.orientation)
        return {position:vec(part.offset).sub(this.center).applyQuaternion(q).add(vec(p.position)).toArray(),
          orientation:q.multiply(rotation(part.orientation)).toArray()}
      }
      const obstacle=physics.sweep(part.shape,at(old),at(next),filter)[0]
      if(obstacle&&!(m==='hockey'&&obstacle.normal[1]>.98))throw Error('blocked '+obstacle.body.id+' '+part.id+' at '+t)
    }
    const set=(name:string,q:Q)=>{bones[name].quaternion.copy(q);pose[name]=q}
    const extension=smooth((t-.28)/.36)
    const lean=m==='serve'?.30*extension:m==='hockey'||m==='club'?.86:m==='bat'?.73:m==='paddle'?.69:m==='kick'?0:.39
    set('Spine',rot(X,-lean))
    set('Chest',rot(Z,m==='serve'?sign*.40*extension:0))
    if(m==='kick'){
      const side=r.side,a=bones['Thigh'+side],f=bones['Shin'+side],w=bones['Foot'+side]
      const axis=point.clone().add(new V(-.0047*sign,.0125,.065).applyQuaternion(orientation)).sub(a.getWorldPosition(new V()))
      const u=f.position.length(),v=w.position.length(),d=reach(u,v,axis.length()).distance
      axis.normalize()
      const along=(u*u+d*d-v*v)/(2*d)
      const knee=axis.clone().multiplyScalar(along).addScaledVector(new V(0,0,-1).applyQuaternion(orientation)
        .projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,u*u-along*along)))
      const upper=new Q().setFromUnitVectors(f.position.clone().normalize(),knee.clone().normalize())
      const lower=new Q().setFromUnitVectors(w.position.clone().normalize(),axis.multiplyScalar(d).sub(knee).normalize())
      set('Thigh'+side,a.parent!.getWorldQuaternion(new Q()).invert().multiply(upper))
      set('Shin'+side,upper.invert().multiply(lower))
      set('Foot'+side,lower.invert().multiply(orientation))
    }
    const hands=rig.grips.map((offset,i)=>{
      const side=i?r.side==='L'?'R':'L':r.side
      const goal=offset.clone().applyQuaternion(orientation).add(point)
      const direction=goal.clone().sub(bones['Arm'+side].getWorldPosition(new V())).normalize()
      const distance=goal.distanceTo(bones['Arm'+side].getWorldPosition(new V()))
      const axis=direction.clone().cross(Math.abs(direction.y)<.95?Y:X).normalize()
      direction.applyAxisAngle(axis,Math.PI*smooth((.39-distance)/.27))
      const hand=new Q().setFromUnitVectors(new V(0,-1,0),direction)
      if(m==='palm')hand.copy(orientation).multiply(rot(Y,-sign*Math.PI/2))
      const frame=new Matrix4().makeRotationFromQuaternion(hand).setPosition(goal)
      const fit=fitContact(r.body,{side,frame,object:r.serial,part:m,socket:m==='palm'?'palm':'grip',
        revision:r.revision,level:String(b.level),sweep:(a,z,radius)=>physics.sweep({kind:'sphere',radius},
          {position:a.toArray()},{position:z.toArray()},filter)[0]?.fraction})
      if(fit.status!=='fit')throw Error(side+' '+fit.status+' '+fit.position+' at '+t+' d='+goal.distanceTo(bones['Arm'+side].getWorldPosition(new V())))
      for(const n of ['Arm','Fore','Hand'])pose[n+side]=bones[n+side].quaternion.clone()
      return {side,position:goal.toArray(),error:fit.position,angle:fit.angle}
    })
    if(this.skin){
      if(t>0){
        const from=physics.read(this.skin)
        if(!from){
          // The rig owner withdraws idle shapes outside all moving paths.
          // A later registration has a new generation and cannot score.
          this.last=next
          return {hands,point:point.toArray(),orientation:next.orientation,age:t}
        }
        if(from.mode!=='driven')throw Error('lost skin')
        const q=m==='kick'?orientation:orientation.clone().multiply(rot(Y,-sign*Math.PI/2))
        const drive=physics.drive(this.skin,from,{position,orientation:q.toArray()},(physics.tick+1)*dt)
        if(!drive.ok)throw Error(drive.reason)
      }
    }else if(!this.handle){
      const result=physics.registerBody({...next,owner:'stroke',id:r.serial,mode:'held',parts:rig.parts,
        mass:rig.mass,level:b.level,group:'sportsTool',writePose:p=>r.writeTool?.({
          position:vec(p.position).sub(this.center.clone().applyQuaternion(rotation(p.orientation))).toArray(),orientation:p.orientation})})
      if(!result.ok)throw Error(result.reason)
      this.handle=result.handle
      r.writeTool?.({position:point.toArray(),orientation:next.orientation})
    }else{
      const drive=physics.drive(this.handle,physics.read(this.handle)!,next,(physics.tick+1)/120)
      if(!drive.ok)throw Error(drive.reason)
    }
    this.velocity.copy(vec(position)).sub(vec(old.position)).divideScalar(dt)
    this.spin.copy(angular(rotation(old.orientation),orientation,dt))
    this.last=next
    return {hands,point:point.toArray(),orientation:next.orientation,age:t}
  }
  drop(environment:(b:State)=>Conditions){
    const {physics,handle,rig}=this
    if(!handle||this.m==='kick'||this.m==='palm')return
    const state=physics.read(handle)
    if(!state)return
    const transaction=this.r.serial+'/drop'
    if(!physics.release(handle,{...state,velocity:this.velocity.toArray(),spin:this.spin.toArray(),transaction}).ok)return
    const parts=rig.parts.map(p=>({...p,material:'hard'}))
    physics.replaceParts(handle,parts,state.revision+1)
    const {lobes}=compound(parts,'hard')
    const off=physics.beforeStep(()=>{
      const b=physics.read(handle)
      if(!b||b.mode!=='awake')return
      const e=environment(b)
      if(e.air===false)return
      const v=vec(b.velocity).sub(e.closed?new V():vec(e.wind).clampLength(0,25))
      const speed=v.length()
      if(!speed)return
      const area=silhouette(lobes,v.clone().normalize().applyQuaternion(rotation(b.orientation).invert()))
      const drag=Math.min(60*b.mass,.6*area*speed*(1-unit(e.submerged??0)))
      physics.forceAt(handle,b.position,v.multiplyScalar(-drag).toArray())
    },'tick')
    return {handle,transaction,clear:()=>{off();this.dispose()}}
  }
  dispose(){
    this.untag?.()
    if(this.handle&&!this.skin)this.physics.remove(this.handle)
    this.r.writeTool?.(null)
  }
}
