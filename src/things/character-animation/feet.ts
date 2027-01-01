import {Bone,Matrix4,Quaternion,Vector3 as V} from 'three'
import {cardinal,sides,sole,type Side,type Marker} from './rig.ts'
import {smooth,clamp,lerp} from '../../geo.ts'
import type {Person,Pose} from '../../people.ts'

export type Surface={height:number,part:string,revision:number,level:string,frame:Matrix4,normal?:V,blocked?:boolean}
export type Probe=(x:number,z:number,side:Side)=>Surface|undefined
export type Support={probe:Probe,swing?:Partial<Record<Side,number>>,direction?:V,entry?:number}
type Lock={point:V,part:string,revision:number,level:string,time:number,pivot:number,heading:V}
const identity=new Matrix4(),ankle=new Quaternion()
const up=new V(0,1,0),across=new V(1,0,0)
const world=(b:Bone)=>b.getWorldPosition(new V())
const rotation=(b:Bone)=>b.getWorldQuaternion(new Quaternion())
const same=(a:Surface|Lock,b:Surface)=>a.level===b.level&&a.part===b.part&&a.revision===b.revision
const wrap=(v:number)=>v-Math.floor(v+1e-10)+(Math.abs(v-Math.round(v))<1e-10?Math.round(v)-v:0)
export function reach(a:number,b:number,d:number,limit=2.79){
  const min=Math.abs(a-b)+.001,max=a+b-.004
  if(!(a>0&&b>0&&max>=min&&Number.isFinite(d)))throw Error('invalid limb')
  const raw=clamp(d,min,max)
  return {raw,distance:Math.max(raw,Math.sqrt(a*a+b*b+2*a*b*Math.cos(limit))),max}
}
function aim(b:Bone,axis:V,direction:V){
  const parent=b.parent!.getWorldQuaternion(new Quaternion()).invert()
  b.quaternion.setFromUnitVectors(axis.clone().normalize(),direction.normalize().applyQuaternion(parent))
  b.updateWorldMatrix(true,false)
}
function solve(thigh:Bone,shin:Bone,foot:Bone,target:V,q:Quaternion,pole:V,scale:number){
  const start=world(thigh),axis=target.clone().sub(start),a=shin.position.length()*scale,b=foot.position.length()*scale
  const {distance:d}=reach(a,b,axis.length())
  if(!axis.lengthSq())axis.set(0,-1,0)
  axis.normalize()
  pole.projectOnPlane(axis)
  if(pole.lengthSq()<1e-10)pole.copy([across,up,new V(0,0,1)].sort((a,b)=>Math.abs(a.dot(axis))-Math.abs(b.dot(axis)))[0]).projectOnPlane(axis)
  const x=(a*a+d*d-b*b)/(2*d)
  const knee=axis.clone().multiplyScalar(x).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,a*a-x*x)))
  aim(thigh,shin.position,knee.clone())
  aim(shin,foot.position,axis.multiplyScalar(d).sub(knee))
  foot.quaternion.copy(rotation(shin).invert().multiply(q))
  foot.updateWorldMatrix(true,false)
}
export type StepPlan={yaw?:number,pivot?:number,planted:boolean,u:number,travel:number,lift:number,roll:number}
export class Feet {
  // Temporary math belongs to this actor. Foot locks, events, tangent
  // planes and accepted ankle poses must survive the next leg and frame.
  private readonly work={
    direction:new V(),right:new V(),inverse:new Quaternion(),hipQ:new Quaternion(),
    offset:new V(),anchor:new V(),sole:sole.map(()=>new V()),pitch:new Quaternion(),
    forward:new V(),across:new V(),yaw:new Quaternion(),basis:new Matrix4(),point:new V(),
    axis:new V(),pole:new V(),unit:new V(),rotation:new Quaternion()
  }
  gaitDirection?:V
  gait?:()=>Record<Side,StepPlan>|undefined
  plan?:Record<Side,StepPlan>
  private planes:Partial<Record<Side,{point:V,normal:V}>>={}
  private planted:Partial<Record<Side,{target:V,q:Quaternion}>>={}
  // The satchel owner bends the hips after the gait sample. Reuse the
  // accepted ankle frames without advancing the belt or emitting markers.
  refit(actor:Person){
    const b=actor.bones
    for(const side of sides){
      const plan=this.planted[side],lock=this.locks[side]
      if(!plan||!lock)continue
      solve(b['Thigh'+side],b['Shin'+side],b['Foot'+side],plan.target,plan.q,lock.heading.clone(),actor.group.scale.y)
    }
  }
  locks:Partial<Record<Side,Lock>>={}
  events:Marker[]=[]
  sequence=0
  last?:V
  grounded?:boolean
  time=-1
  start?:number
  moving=false
  previousPhase=0
  // Until this time the hips move at 2 m/s at most, so a hand joined to someone
  // else stays steady. Kept through a reset, which can begin with the body low.
  steady=-Infinity
  private sunk=0
  private posed=0
  support?:Support
  reset(){
    this.planes={};this.planted={};this.locks={};this.events=[];this.start=undefined;this.moving=false;this.previousPhase=0;this.last=undefined;this.grounded=undefined;this.time=-1;this.sequence=0
  }
  fit(actor:Person,p:Pose,floor:(x:number,z:number)=>number){
    const {group,bones:b}=actor,t=p.elapsed,root=group.position.clone(),scale=group.scale.y
    if(t<this.time||this.last&&this.last.distanceTo(root)>1)this.reset()
    const w=this.work
    const delta=this.last?w.direction.copy(root).sub(this.last):w.direction.set(0,0,0)
    const prior=this.time
    this.time=t;this.last=root;this.events=[]
    const probe:Probe=this.support?.probe??((x,z)=>({height:floor(x,z),part:'ground',level:'current',revision:0,frame:identity}))
    const forward=new V(0,0,-1).applyQuaternion(group.quaternion)
    // Presentation may interpolate behind the last committed plant.
    const travelDirection=(this.plan&&this.gaitDirection)??this.support?.direction
    const direction=travelDirection?delta.copy(travelDirection):delta.setY(0)
    if(direction.lengthSq()<1e-12)direction.copy(forward)
    direction.normalize()
    if(direction.dot(forward)<.999999999){
      const right=w.right.crossVectors(forward,up)
      const [f,r,back,l]=cardinal(Math.atan2(direction.dot(right),direction.dot(forward)))
      direction.copy(forward).multiplyScalar(f-back).addScaledVector(right,r-l).normalize()
    }
    const landing=this.grounded===false&&p.grounded
    this.grounded=p.grounded
    const change=(type:string,side:Side,l:Lock,cause:string)=>{
      if(prior<0)return
      this.events.push({type,actor:actor.body?.id??'student',generation:actor.body?.generation??1,side,time:t,
        sequence:++this.sequence,landing:landing&&type==='plant'&&!this.events.some(e=>e.landing),part:l.part,cause,position:l.point.toArray()})
    }
    const release=(s:Side,cause:string)=>{
      const l=this.locks[s]
      if(l)change(cause==='swing'||cause==='air'?'lift':'lost',s,l,cause)
      this.locks[s]=undefined;this.planted[s]=undefined
    }
    if(!p.grounded){this.start=undefined;this.moving=false;for(const s of sides)release(s,'air');return}

    // At rest both ankles are under the hips, unlike the split stance
    // at phase zero in a cyclic clip. Shorten the first swing and return
    // to the supplied markers using accepted distance alone.
    const cycles=p.phase/(2*Math.PI)
    if(!this.support&&!this.moving&&p.moving&&this.locks.L&&this.locks.R)this.start=this.previousPhase
    this.previousPhase=cycles
    this.moving=p.moving>0
    if(!this.moving||this.support)this.start=undefined
    const age=this.start===undefined?Infinity:cycles-this.start
    const lead=this.start===undefined?0:.5-.30/1.1-wrap(this.start*2)/2
    const offset=lead*(1-smooth(.3,4,age))
    // Work in the owner's frame. A passenger's parent can itself be moving.
    // The hip transform is common to both chains and only its height changes.
    const inverse=w.inverse.copy(group.quaternion).invert()
    const pelvis=b.Hips,hipQ=w.hipQ.copy(pelvis.quaternion).invert()
    let drop=0,hold=0
    const plans=sides.map((s,j)=>{
      const sign=j?1:-1,phase=wrap(cycles+offset+j*.5),stance=lerp(.575,.318,p.running)-Math.max(0,lead)*.18*smooth(.3,.8,age)*(1-smooth(3.5,4,age))
      const swing=this.support?.swing?.[s]
      const plan=this.plan?.[s]
      const planted=plan?.planted??(swing===undefined?(!p.moving||phase<stance):swing>=1)
      const entry=smooth(0,1,this.support?.entry??Math.min(1,age/(.30/1.1)))
      const u=plan?.u??swing??(planted?phase/stance:(phase-stance)/(1-stance))
      const stride=lerp(.407,.45,p.running),span=lerp(1.62,3.79,p.running)
      const travel=planted?stride-phase*span:lerp(stride-stance*span,stride,smooth(0,1,u))
      const basis=plan?.yaw===undefined?group.quaternion:w.yaw.setFromAxisAngle(up,plan.yaw)
      const side=w.offset.set(sign*(plan?.106:.109),0,plan?0:.008).multiplyScalar(scale).applyQuaternion(basis)
      const roll=plan?.roll??entry*p.moving*(planted?.175*(1-smooth(0,.22,u))-.43*smooth(.74,1,u):-.43-.24*Math.sin(u*Math.PI)+.605*smooth(.49,.95,u))
      const pitch=w.pitch.setFromAxisAngle(across,roll)
      const lift=plan?.lift??(planted?0:entry*Math.sin(u*Math.PI)*(.13+.32*p.running))
      const local=w.sole
      for(let i=0;i<sole.length;i++)local[i].set(sign*.004,-.094,sole[i]).multiplyScalar(scale)
      const pivot=plan?.pivot??((plan?plan.roll>0:p.moving&&u<.22)?0:1)
      let lock=this.locks[s]
      if(!planted){release(s,'swing');lock=undefined}
      const heading=lock?.heading??new V(0,0,-1).applyQuaternion(basis)
      const pinned=this.support?undefined:lock
      const anchor=pinned?w.anchor.copy(pinned.point):w.anchor.copy(root).add(side)
        .addScaledVector(direction,plan?.travel??travel*p.moving*scale*entry)
        .add(w.offset.set(0,0,sole[pivot]*scale).applyQuaternion(basis))
      let hit=probe(anchor.x,anchor.z,s)
      if(lock&&!pinned&&hit){
        anchor.copy(lock.point).applyMatrix4(hit.frame)
        hit=probe(anchor.x,anchor.z,s)
      }
      const valid=(h:Surface|undefined)=>h&&!h.blocked&&Math.abs(h.height-p.y)<=.25
      if(!valid(hit)||!hit||lock&&!same(lock,hit)){
        release(s,'surface')
        return
      }
      anchor.y=hit.height
      if(swing!==undefined&&!planted)anchor.y=lerp(p.y,hit.height,smooth(0,1,u))
      const h=hit
      const sample=(x:number,z:number)=>{
        if(!this.support)return floor(x,z)
        const a=probe(x,z,s)
        return a&&valid(a)&&same(a,h)?a.height:undefined
      }
      // Reuse a tangent only while the root and pivot still lie on it.
      // All three sole points are sampled on every solve, including at rest.
      const plane=!this.support?this.planes[s]:undefined
      const onPlane=(point:V,normal:V,v:V)=>Math.abs((v.x-point.x)*normal.x+(v.y-point.y)*normal.y+(v.z-point.z)*normal.z)<1e-6
      let normal=h.normal?.clone().normalize()
      if(!normal&&plane&&onPlane(plane.point,plane.normal,anchor)&&onPlane(plane.point,plane.normal,root))normal=plane.normal
      if(!normal){
        const dx=sample(anchor.x+.01,anchor.z),dz=sample(anchor.x,anchor.z+.01)
        normal=new V(h.height-(dx??h.height),.01,h.height-(dz??h.height)).normalize()
        if(!this.support)this.planes[s]={point:anchor.clone(),normal}
      }
      const z=w.forward.copy(heading).negate().projectOnPlane(normal).normalize()
      const axes=w.basis.makeBasis(w.across.crossVectors(normal,z),normal,z)
      const q=new Quaternion().setFromRotationMatrix(axes).multiply(pitch)
      if(lock&&lock.pivot!==pivot){
        const flat=w.rotation.copy(q).multiply(pitch.invert())
        anchor.add(w.offset.copy(local[pivot]).sub(local[lock.pivot]).applyQuaternion(flat))
        lock.pivot=pivot;lock.point.copy(anchor).applyMatrix4(h.frame.clone().invert())
      }
      const target=anchor.clone().sub(w.offset.copy(local[pivot]).applyQuaternion(q))
      let clearance=0
      for(const offset of local){
        if(offset===local[pivot]&&swing===undefined)continue
        const point=w.point.copy(offset).applyQuaternion(q).add(target),height=sample(point.x,point.z)
        if(height!==undefined&&Number.isFinite(height)){
          clearance=Math.max(clearance,height-point.y)
          if(!this.support&&!onPlane(anchor,normal,point.setY(height)))this.planes[s]=undefined
        }
      }
      target.y+=swing!==undefined&&!planted?lift:clearance+lift
      const thigh=b['Thigh'+s],shin=b['Shin'+s],foot=b['Foot'+s],start=w.point.copy(thigh.position).applyQuaternion(pelvis.quaternion).add(pelvis.position).multiply(group.scale).applyQuaternion(group.quaternion).add(root)
      const max=reach(shin.position.length()*scale,foot.position.length()*scale,1).max
      const horizontal=(start.x-target.x)**2+(start.z-target.z)**2
      const correction=target.y+Math.sqrt(Math.max(0,max*max-horizontal))-start.y
      if(planted&&correction<-.130001){release(s,'reach');return}
      if(planted&&!lock){
        lock=this.locks[s]={point:this.support?anchor.clone().applyMatrix4(h.frame.clone().invert()):anchor.clone(),part:h.part,revision:h.revision,level:h.level,time:t,pivot,heading}
        change('plant',s,lock,'support')
      }
      if(planted)this.planted[s]={target,q}
      drop=Math.min(drop,correction)
      if(planted)hold=Math.min(hold,correction)
      return {thigh,shin,foot,target,q,j}
    })
    // A wide stance holds the hips down, and they spring back in one frame as a
    // foot lifts or lets go. A planted foot always gets its full reach.
    const step=t<this.steady?2*Math.max(0,t-this.posed):Infinity
    this.sunk=Math.min(Math.max(-.13,hold),this.sunk+step,Math.max(-.13,drop,this.sunk-step))
    this.posed=t
    b.Hips.position.y+=this.sunk/scale
    for(const plan of plans)if(plan){
      const {thigh,shin,foot,target,q,j}=plan
      const point=w.point.copy(target).sub(root).applyQuaternion(inverse).divide(group.scale)
      const axis=w.axis.copy(point).sub(pelvis.position).applyQuaternion(hipQ).sub(thigh.position)
      const a=shin.position.length(),b=foot.position.length(),d=reach(a,b,axis.length()).distance
      if(!axis.lengthSq())axis.set(0,-1,0)
      axis.normalize()
      const pole=w.pole.set(0,0,-1).applyQuaternion(hipQ).projectOnPlane(axis)
      if(pole.lengthSq()<1e-10)pole.copy(Math.abs(axis.x)<.9?across:up).projectOnPlane(axis)
      const x=(a*a+d*d-b*b)/(2*d)
      const knee=pole.normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-x*x))).addScaledVector(axis,x)
      thigh.quaternion.setFromUnitVectors(w.unit.copy(shin.position).normalize(),w.offset.copy(knee).normalize())
      const inv=w.rotation.copy(thigh.quaternion).invert()
      shin.quaternion.setFromUnitVectors(w.unit.copy(foot.position).normalize(),axis.multiplyScalar(d).sub(knee).normalize().applyQuaternion(inv))
      // The joint updates its Euler angles on every write. Compose off the rig.
      ankle.copy(shin.quaternion).invert().multiply(inv).multiply(hipQ).multiply(inverse).multiply(q)
      foot.quaternion.copy(ankle)
      actor.shadow[j].position.set(point.x,point.y-.075,point.z-.034)
    }

  }
}
