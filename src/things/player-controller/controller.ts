import {brake,mismatch,type Drift} from '../moving-platform-riding/momentum.ts'
import {Walker,type Physics,type Input} from '../../physics.ts'
import {linkPresentation} from '../../presentation-owner.ts'
import {lerp,smooth} from '../../geo.ts'
import {dt,freeze} from '../physics-and-ragdoll/body.ts'
import type {Filter,PhysicsService,Shape,State,Vec} from '../physics-and-ragdoll/service.ts'
import {capsule,cast,floorAt,solid,travel,type Contact} from './sweep.ts'
import {propose,type Candidate,type Intent,type FlightPlan} from './step.ts'
import {filter,steep,stepLimit} from './support.ts'
import {span,type Posture} from './cast.ts'
import {inspect,obstruction,ready,region,rise,separate} from './safety.ts'
import {anchor,attached,feet,Moving,type Anchor} from './moving.ts'
import {accepted,reject,finite,posture,Profiles,Proposals,type Request,type Attachment,type Destination,type Result,type Coating} from './requests.ts'
import {SoleSupport} from './feet.ts'
import type {Person} from '../../people.ts'
import {dot,legacy,type Gaits} from './drive.ts'

export type Touchdown={
  actor:'player',session:number,generation:number,step:number,flight:number,contact:string,
  fraction:number,origin:number,floor:number,velocity:Vec,surface:Candidate['floor'],
  pointVelocity:Vec,edge:number,pressed:number,riding:boolean,
  time:number,descending:boolean,feet:Vec,heading:number,shape:Posture,normal:Vec
}
export type LandingResolved=Pick<Touchdown,'generation'|'step'|'flight'|'contact'>&{
  outcome:'soft'|'crouch'|'roll'|'hard'|'injury'|'down',consumed?:boolean,edge?:number,session?:number
}
type FlightOwner={
  managed?:()=>boolean,beforeMove?:FlightPlan['beforeMove'],groundMove?:FlightPlan['groundMove'],reset?:()=>void,
  beforeSupport:(event:Readonly<Touchdown>)=>LandingResolved|undefined,
  commit?:(answer:LandingResolved)=>void,discard?:(answer:LandingResolved)=>void
}

let serial=0
const moves=(owner:string,mode:State['mode'])=>mode!=='static'&&mode!=='sensor'&&!owner.startsWith('rig/')
const neutral=():Input=>({forward:0,right:0,jump:false,run:false})
type Kind='repair'|'transfer'|'supportLoss'|'supportGain'|'driveStop'|'step'|'slideStart'|'slideEnd'|'contact'|'launch'|'landing'|'motion'
type Sample=ReturnType<PlayerController['readMotion']>
export type MotionEvent={carriage?:Vec,abort?:string,request?:Candidate['request'],attempt?:{x:number,z:number},driven?:number,metres?:number,kind:Kind,interrupted?:boolean,before:Sample,after:Sample,launch?:number,edge?:number,time?:number,contact?:Contact,landing?:Candidate['landing'],
  fault?:{candidate:Vec,reason:string,limiting?:string},stop?:Moving['stopped'][number]}

export class PlayerController {
  readonly session=++serial
  generation=0
  private service!:PhysicsService
  private p:Walker
  private phys:Physics
  private sample:()=>void
  private remove?:()=>void
  private before?:Candidate
  private doors?:Physics['movingDoors']
  private tick=0
  private active=false
  private offset=0
  private outgoing=legacy.walk
  private intent:Intent={input:neutral(),yaw:0,edge:0}
  private spentGrip=false
  private commands=0
  private buffered=0
  private descendingEdge=0
  private flight=0
  private resolver?:FlightOwner
  private episodes=new Map<string,number>()
  private last?:Sample
  private listeners=new Set<(e:MotionEvent)=>void>()
  private path:Contact[]=[]
  private previous?:Vec
  private displacement:Vec=[0,0,0]
  private stride=0
  private safe?:Vec
  private checkpoint?:{feet:Vec,level:number,region:string,revision:number,part:string,anchor?:Anchor}
  private shape:Posture=capsule
  private anchor?:Anchor
  private riding?: (delta:number)=>void
  private assembly?:(body:Anchor['body'])=>string|undefined
  private ice?:(body:Anchor['body'])=>boolean
  private traction(body?:Anchor['body']){
    return body&&this.ice?.(body)?0:this.coated?.traction??1
  }
  bindRiding(turn:(delta:number)=>void,assembly?:(body:Anchor['body'])=>string|undefined,ice?:(body:Anchor['body'])=>boolean){
    if(this.riding||this.stopped)throw Error('Unavailable riding binding')
    this.ice=ice;this.assembly=assembly
    this.riding=turn
    return ()=>{if(this.riding===turn)this.ice=this.assembly=this.riding=undefined}
  }
  get ridingPhysics(){return this.service}
  private presentedDeck?:Moving['floor']
  private moving?:Moving
  private dynamic=false
  private profiles=new Profiles()
  private proposals=new Proposals()
  private physical=false
  private permit:()=>boolean
  private faulted=false
  private ground?:Candidate['ground']
  private sliding=false
  // The shoe pivot leaves at the seam. The wider collision hemisphere
  // can still ride the departing rim briefly during a free stride.
  private rim?:{body:Anchor['body'],sole:number,vy:number,offset:number,previous:number}
  private walkOff?:NonNullable<Candidate['floor']>
  private drift?:Drift
  private slip=0
  private support?:Candidate['floor']
  private stopped=false
  private separate?:(x:number,z:number)=>void

  private soles?:SoleSupport
  constructor(p:Walker,phys:Physics,service:PhysicsService,sample:()=>void,actor?:Person,permit=()=>true){
    this.permit=permit
    if(actor)this.soles=new SoleSupport(actor)
    this.p=p;this.phys=phys;this.sample=sample
    this.connect(service)
    p.onTeleport=this.reset
    p.standY=this.standY
    p.onClearEdges=this.cancel
  }

  private cancel=()=>{
    this.intent={input:neutral(),yaw:0,edge:0}
    this.before=undefined;this.buffered=this.descendingEdge=0
  }
  private retire=new Set<()=>void>()
  onRetire(fn:()=>void){
    this.retire.add(fn)
    return ()=>{this.retire.delete(fn)}
  }
  reset=()=>{
    for(const fn of [...this.retire])fn()
    this.spentGrip=false
    this.resolver?.reset?.()
    this.soles?.clear()
    this.generation++
    this.proposals.clear();this.profiles.clear();this.presentedDeck=this.anchor=this.moving=this.checkpoint=undefined
    this.shape=capsule;this.faulted=false;this.physical=false
    this.cancel()
    this.tick=this.service.tick
    this.outgoing=legacy.walk
    this.episodes.clear();this.doors=undefined
    this.active=false
    this.path=[];this.previous=this.safe=undefined
    this.displacement=[0,0,0];this.stride=0;this.support=null;this.ground=undefined;this.sliding=false;this.slip=0;this.drift=undefined;this.rim=undefined
    this.walkOff=undefined
    this.last=undefined
  }
  connect(service:PhysicsService){
    if(this.service===service||this.stopped)return
    const start=(states:readonly State[]|undefined,step:number)=>{
      if(this.service!==service)return
      const dynamic=states?states.some(b=>moves(b.owner,b.mode)):service.someBody(moves)
      this.proposals.flush()
      this.dynamic=dynamic
      this.doors=this.phys.movingDoors
      this.before=this.stage(step)
    }
    const finish=(step:number)=>{
      if(this.service!==service)return
      if(service.falls?.player){
        if(!this.physical){this.reset();this.physical=true}
        return
      }
      if(this.physical){
        this.reset()
        const p=this.p
        this.tick=step;this.previous=feet(p)
        this.phys.walkY=p.y
        if(p.grounded&&!p.swimming){
          const floor=floorAt(this.phys,service,p)
          this.ground=floor;this.support=floor.hit
          if(floor.hit)this.anchor=attached(service,floor.hit.body,p)
          if(this.anchor){
            const [x,y,z]=this.anchor.velocity
            p.vx-=x;p.vy-=y;p.vz-=z
          }
          if(Math.abs(p.y-floor.y)<=.001&&!steep(floor)&&!floor.invalid)this.remember()
        }
        return
      }
      // A suspended step can resume without another beforeStep call.
      // A hinge can have accepted a new endpoint in its own pre-step
      // callback. The door owner sweeps its arc against the old body.
      // Recheck our path against the solved leaf before committing.
      // A blocker can leave as well as enter during this solve.
      const recheck=this.p.mantle?.stroke||this.before?.p.mantle?.stroke||
        this.resolver?.managed?.()&&!this.p.grounded&&(this.p.catchUntil>=0||this.intent.input.jump||this.intent.input.jumpHeld)
      const q=this.before&&!recheck&&!this.moving?.restage&&this.doors===this.phys.movingDoors?this.before:this.stage(step)
      this.before=undefined
      if(!q&&this.allowed())this.fault(feet(this.p),'nonfinite')
      if(q&&this.allowed()){
        this.moving?.apply(q,this.traction(q.floor?.body))
        this.commit(q,step)
      }
      this.moving=undefined
    }
    const detach=service.beforeStep(start,'tick')
    let off:()=>void
    try{off=service.afterStep(finish)}catch(error){detach();throw error}
    this.remove?.()
    const bridge:NonNullable<PhysicsService['movement']>={
      canStep:()=>this.allowed()&&(!this.anchor||!service.location(this.anchor.body)?.suspended)&&
        ready(service,this.p.x,this.p.z,true),
      prepare:(bodies,step)=>{
        if(!this.allowed())return
        if(!this.before||this.before.initial?.hit&&!service.read(this.before.initial.hit.body)||this.doors!==this.phys.movingDoors){
          this.doors=this.phys.movingDoors
          this.before=this.stage(step)
        }
        if(!this.before||!this.dynamic)return
        const now=(step-1)*dt
        this.moving=new Moving(bodies,this.before,now)
        return this.moving.reserve(service,this.p,this.before,this.shape,now,this.assembly)
      },
      approveRise:(token,from,to,normal,low)=>this.approveRise(token,to,[from],normal,low)
    }
    service.movement=bridge
    this.remove=()=>{detach();off();if(service.movement===bridge)service.movement=undefined}
    this.service=service
    this.reset()
    // The empty-field timing fixture calls the very same hooks with a
    // fresh cursor. No idle world solve or unrelated subscribers run.
    return (step:number)=>{
      if(this.service!==service||this.stopped)throw Error('Expired movement binding')
      start([],step)
      bridge.prepare([],step)
      finish(step)
    }
  }
  dispose(){
    if(this.stopped)return
    this.stopped=true
    this.remove?.()
    if(this.p.standY===this.standY)this.p.standY=undefined
    if(this.p.onTeleport===this.reset)this.p.onTeleport=undefined
    if(this.p.onClearEdges===this.cancel)this.p.onClearEdges=undefined
    this.listeners.clear();this.resolver=undefined;this.reset()
  }

  // Life runs its interruption, seating and hand checks first. The outer
  // gameplay clock advances once even in frames with no complete solve.
  collect=(seconds:number,input:Input,yaw:number)=>{
    const service=this.phys.bodies
    if(service)this.connect(service)
    if(!this.active)this.offset=this.p.elapsed-this.service.time
    this.active=true
    if(input.jump&&!this.p.mantle?.stroke)this.spentGrip=false
    const edge=input.jump?++this.commands:this.intent.edge
    // A sub-tick frame may finish before the first solver dispatch.
    // Timestamp once, before Life's subdivisions advance the outer clock.
    if(input.jump)this.descendingEdge=!this.p.grounded&&this.p.vy<0?edge:0
    const pressed=input.jump?this.service.time+this.offset:this.intent.pressed
    this.intent={input:{...input,jump:!!edge,jumpHeld:this.spentGrip?false:input.jumpHeld},yaw,edge,pressed}
    input.jump=false
    this.p.elapsed+=seconds
  }
  frame(separate?:(x:number,z:number)=>void){
    this.active=false;this.separate=separate
  }
  get pending(){return this.active}
  private allowed(){
    return this.active&&!this.stopped&&this.phys.bodies===this.service&&
      !this.service.falls?.player&&(!this.p.mantle||!!this.p.mantle.stroke)&&!this.p.swimming
  }
  private stage(step:number){
    if(!this.allowed())return
    if(!finite(feet(this.p))||![this.p.vx,this.p.vy,this.p.vz,this.p.heading].every(Number.isFinite))return
    const owner=this.resolver
    const plan:FlightPlan|undefined=owner?.beforeMove?{
      session:this.session,generation:this.generation,step,flight:this.flight,edge:this.intent.edge||this.buffered,
      walkOff:this.walkOff,managed:owner.managed?.(),beforeMove:request=>owner.beforeMove!(request),groundMove:owner.groundMove
    }:undefined
    const p=this.p
    let source=p
    const drift=this.drift&&{...this.drift,traction:this.traction(this.anchor?.body)}
    const u=this.anchor?.velocity
    const carriage:Vec|undefined=u||drift?[(u?.[0]??0)+(drift?.x??0),u?.[1]??0,(u?.[2]??0)+(drift?.z??0)]:undefined
    if(this.anchor&&!this.service.read(this.anchor.body)){
      const [x,y,z]=carriage!
      source=Object.assign(new Walker(),p,{grounded:false,lastGround:-1,vx:p.vx+x,vy:p.vy+y,vz:p.vz+z})
    }
    const gaits=this.profiles.read(this.checkpoint?.part,this.checkpoint?.revision)
    return propose(source,this.phys,this.service,Math.max(0,(step-1)*dt+this.offset),
      this.intent,this.outgoing,gaits,this.sliding,this.slip,plan,this.shape,drift,carriage)
  }

  // Dispatch only after the real solve, never from a suspended or
  // restaged door preview. A stale answer cannot spend the next edge.
  bindFlight(owner:'jump-and-landing',callbacks:FlightOwner){
    if(this.stopped||this.resolver||owner!=='jump-and-landing')throw Error('Flight owner unavailable')
    this.resolver=callbacks
    return ()=>{if(this.resolver===callbacks){this.resolver=undefined;this.before=undefined}}
  }
  private coast(q:Candidate,fraction:number,{gaits,drive}:NonNullable<Candidate['coast']>){
    if(!q.ground||this.phys.riding||this.moving?.carried||this.moving?.stopped.length)return
    // Air steering already chose this step's velocity. Sweep its unused
    // time on the receiving floor, keeping the first contact immutable.
    const p=Object.assign(new Walker(),q.p)
    const v={x:p.vx,z:p.vz}
    const path=travel(p,this.phys,this.service,v,q.outgoing,q.outgoing,dt*(1-fraction),q.ground,this.shape,1,gaits.stride)
    const floor=path.floor
    if(!floor||floor.hit?.body!==q.floor?.body||floor.hit?.part!==q.floor?.part||
       this.phys.swimmable(p.x,p.z)||!inspect(this.phys,this.service,feet(p),this.shape,true).clear)return
    p.speed=Math.hypot(p.vx,p.vy,p.vz)
    p.running=smooth(2.3,5.4,p.speed);p.moving=smooth(.04,1.28,p.speed)
    p.phase+=2*Math.PI*(gaits.stride?path.cycles:path.distance/lerp(gaits.walkSpan??1.62,gaits.runSpan??3.79,p.running))
    if(!Number.isFinite(p.phase)||!Number.isFinite(p.speed))return
    q.p=p;q.ground=floor;q.floor=floor.hit
    q.distance=path.distance;q.attempt=path.attempt
    if(dot(v,drive)>0){q.driven=path.driven;q.metres=path.metres}
    for(const hit of path.contacts)q.contacts.push({...hit,fraction:fraction+(1-fraction)*hit.fraction})
  }
  private resolve(q:Candidate,step:number){
    const owner=this.resolver,landing=q.landing
    if(!owner||!landing)return
    const {generation,session,flight}=this
    const contact=[session,generation,flight,step,q.floor?.part??'floor'].join('/')
    // A newly reached driven top was not under the departing feet when
    // Moving staged its sweep. Read the point velocity on that top now.
    const frame=this.anchor??(q.floor?attached(this.service,q.floor.body,q.p):undefined)
    const event:Touchdown={actor:'player',session,generation,step,flight,contact,fraction:landing.fraction,
      time:q.p.elapsed+landing.fraction*dt,feet:feet(q.p),heading:q.p.heading,shape:this.shape,
      descending:this.buffered!==0&&this.buffered===this.descendingEdge,normal:q.ground?.normal??[0,1,0],
      origin:landing.origin,floor:q.ground?.sole??landing.floor,velocity:[q.p.vx,landing.speed,q.p.vz],
      surface:q.ground?.contact??q.floor,pointVelocity:frame?.velocity??[0,0,0],edge:this.buffered,pressed:q.p.lastJump,riding:!!this.phys.riding}
    const answer=owner.beforeSupport(freeze(event))
    if(!answer)return
    if(this.resolver!==owner||this.generation!==generation||answer.generation!==generation||answer.step!==step||
        answer.session!==undefined&&answer.session!==session||answer.edge!==undefined&&answer.edge!==event.edge||
        !['soft','crouch','roll','hard','injury','down'].includes(answer.outcome)||
        answer.contact!==contact||answer.flight!==flight){owner.discard?.(answer);return}
    if(answer.consumed||answer.outcome!=='soft')q.p.lastJump=q.p.catchUntil=-1
    this.anchor=frame
    q.p.launchY=event.floor
    if(answer.outcome==='injury'||answer.outcome==='down'){
      // Damage may synchronously release the existing rig, even for a
      // standing injury that depletes HP. Give it the exact incoming
      // velocity. Only the upright branch will commit the stopped pose.
      ;[this.p.vx,this.p.vy,this.p.vz]=event.velocity
    }
    if(answer.outcome==='hard'||answer.outcome==='roll'||answer.outcome==='injury'||answer.outcome==='down'){
      q.p.vx=q.p.vy=q.p.vz=q.p.speed=q.p.running=q.p.moving=0
    }else if(frame||q.carriage?.some(Boolean)){
      // Flight ends at contact. Spend the rest of this tick on the new
      // floor, preserving just the difference between the two frames.
      const incoming=q.carriage??[0,0,0]
      const rest=dt*(1-landing.fraction)
      const v=event.pointVelocity
      const d=brake(mismatch(incoming,v,event.normal,this.traction(frame?.body)),rest)
      q.p.vx-=incoming[0];q.p.vz-=incoming[2]
      const from=feet(q.p),to:Vec=[from[0]+v[0]*rest+d.move.x,from[1],from[2]+v[2]*rest+d.move.z]
      const hit=cast(this.service,from,to,filter(false),this.shape)[0]
      const f=hit?.fraction??1
      q.p.x+=(to[0]-from[0])*f;q.p.z+=(to[2]-from[2])*f
      if(!hit)q.drift=d.end
      if(frame)this.anchor=attached(this.service,frame.body,q.p)
    }else if(q.coast)this.coast(q,landing.fraction,q.coast)
    q.p.land=Math.min(1,Math.max(0,event.pointVelocity[1]-landing.speed)/5)
    landing.hard=false
    owner.commit?.(answer)
  }
  // A correction can cross a platform seam after the ordinary stride.
  // Keep the support velocity and local point at the final planted feet.
  private updateAnchor(p:Walker,floor:Candidate['floor'],ground:Candidate['ground'],deck:Moving['floor']){
    this.anchor=deck&&floor?.body===deck.handle?anchor(deck,p,ground?.sole):undefined
    if(!this.anchor&&floor&&p.grounded)this.anchor=attached(this.service,floor.body,p)
    this.presentedDeck=this.anchor?.body===deck?.handle?deck:undefined
  }
  private commit(q:Candidate,step:number){
    const p=this.p,phys=this.phys
    const before=this.listeners.size?this.last??this.readMotion():undefined
    const start=feet(p),phase=p.phase
    if(!this.valid(q,step))return
    this.faulted=false
    this.updateAnchor(q.p,q.floor,q.ground,this.moving?.floor)
    this.previous=start
    this.path=q.contacts
    this.outgoing=q.outgoing
    this.tick=step
    if(q.p.mantle?.stroke)this.spentGrip=true
    if(q.abort){this.intent.edge=0;this.intent.input.jump=this.intent.input.jumpHeld=false}
    if(this.intent.edge===q.edge){this.intent.edge=0;this.intent.input.jump=false}
    if(q.edge)this.buffered=q.edge
    if(q.p.lastJump<0)this.buffered=0
    if((p.grounded||this.sliding||q.abort&&p.mantle&&q.p.elapsed-p.mantle.start>=.1-1e-9)&&!q.p.grounded&&!q.sliding)this.flight++
    const generation=this.generation
    this.resolve(q,step)
    if(generation!==this.generation||!this.allowed())return
    if(q.p.grounded||q.launch||q.sliding||q.p.swimming||q.p.mantle)this.walkOff=undefined
    else if(p.grounded){
      const hit=q.initial?.hit
      this.walkOff=hit&&q.p.lastGround>=0&&!q.startDrift&&q.split===undefined&&
        this.service.read(hit.body)?.mode==='static'?hit:undefined
    }
    if(q.p.lastJump<0)this.buffered=0
    const {elapsed}=p
    Object.assign(p,q.p,{elapsed})
    if(this.anchor&&this.moving?.yaw&&this.riding){
      this.intent.yaw+=this.moving.yaw
      this.riding(this.moving.yaw)
    }
    if(q.landing?.hard){
      p.vy=q.landing.speed
      p.hardLanding?.(q.landing.origin-q.landing.floor,-q.landing.speed)
      if(this.service.falls?.player){this.reset();return}
      p.vy=0
    }
    if(this.separate){
      const end=feet(p)
      this.separate(start[0],start[2])
      if(p.x!==end[0]||p.z!==end[2]){
        const hit=cast(this.service,end,feet(p),filter(!!q.ground?.terrain),this.shape)[0],f=hit?.fraction??1
        p.x=end[0]+(p.x-end[0])*f;p.z=end[2]+(p.z-end[2])*f
        const next=floorAt(phys,this.service,p)
        if(Math.abs(next.y-end[1])>stepLimit||steep(next)||
            !inspect(phys,this.service,[p.x,next.y,p.z],this.shape,p.grounded).clear){
          ;[p.x,p.y,p.z]=end
        }else if(p.grounded){
          p.y=next.y;q.ground=next;q.floor=next.hit
          this.updateAnchor(p,q.floor,q.ground,this.moving?.floor)
        }
        if(q.request&&q.distance){
          const dx=end[0]-start[0],dz=end[2]-start[2]
          const kept=Math.max(0,Math.min(1,((p.x-start[0])*dx+(p.z-start[2])*dz)/(dx*dx+dz*dz||1)))
          q.driven=(q.driven??0)*kept;q.metres=(q.metres??0)*kept
          q.distance*=kept;p.phase=phase+(p.phase-phase)*kept
        }
        if(p.x===start[0]&&p.z===start[2]){
          p.phase=phase
          q.distance=p.vx=p.vz=p.speed=p.moving=p.running=0
        }
      }
    }
    if(p.grounded||q.launch||p.swimming||p.mantle)this.rim=undefined
    else if(q.split!==undefined&&q.initial?.hit&&q.carriage){
      const t=dt*(1-q.split),vy=q.carriage[1]
      const sole=q.initial.sole+(vy-7.9*t)*t
      this.rim={body:q.initial.hit.body,sole,vy:vy-15.8*t,offset:Math.max(0,p.y-sole),previous:0}
    }else if(this.rim){
      const r=this.rim
      r.previous=r.offset
      r.sole+=(r.vy-7.9*dt)*dt
      r.vy-=15.8*dt
      // Keep the visual root above real lower floors. Bound flexion
      // while the cap rolls off, then recover as the feet clear.
      const floor=floorAt(phys,this.service,p)
      const gap=p.y-Math.max(floor.sole,r.sole)
      const touching=cast(this.service,feet(p),[p.x,p.y-.001,p.z],filter(false),this.shape)
        .some(h=>h.body===r.body&&h.normal[1]>0)
      r.offset=Math.max(0,Math.min(gap,.015,touching?Infinity:r.previous-.001))
      if(!r.offset&&!r.previous)this.rim=undefined
    }
    this.stride=q.distance
    this.displacement=[p.x-start[0],p.y-start[1],p.z-start[2]]
    const wasSliding=this.sliding,was=this.ground
    this.ground=q.ground;this.sliding=!!q.sliding;this.slip=q.slip??0
    this.drift=p.grounded&&q.drift&&Math.hypot(q.drift.x,q.drift.z)>1e-10?q.drift:undefined
    this.support=q.floor
    if(!p.grounded)this.profiles.clear()
    phys.walkY=p.y
    const surfaces=phys.plan.terrain.surfaces
    if(surfaces){
      const hit=p.grounded&&!p.support&&!phys.current&&!q.floor?surfaces.contactAt(p.x,p.z,this.ground?.sole??p.y):null
      surfaces.commitContact(p,hit,step)
    }
    if(p.grounded)this.remember()
    this.sample()
    const begin:Contact[]=[]
    if(this.episodes.size||q.contacts.length){
      const key=({body,part}:Pick<Contact,'body'|'part'>)=>JSON.stringify([body.owner,body.id,body.generation,part])
      const touching=new Set<string>()
      for(const hit of q.contacts){
        const id=key(hit)
        if(!this.episodes.has(id))begin.push(hit)
        this.episodes.set(id,0);touching.add(id)
      }
      // This shell only times contactEnd. It never changes clearance.
      if(touching.size<this.episodes.size){
        for(const hit of this.service.overlap({...this.shape,radius:this.shape.radius+.002},
          {position:[p.x,p.y+span(this.shape)/2,p.z]},{...solid,test:(body,part)=>this.episodes.has(key({body,part}))}))
          touching.add(key(hit))
        for(const [id,age] of this.episodes){
          if(touching.has(id))this.episodes.set(id,0)
          else if(age)this.episodes.delete(id)
          else this.episodes.set(id,1)
        }
      }
    }
    if(!before)return
    const after=this.last=this.readMotion()
    const send=(kind:Kind,contact?:Contact)=>{
      const event=freeze({kind,before,after,carriage:q.carriage,abort:q.abort,request:q.request,attempt:q.attempt,driven:q.driven,metres:q.metres,contact,interrupted:q.interrupted,landing:q.landing,launch:q.lift,edge:q.edge||before!.edge,time:q.p.elapsed})
      this.dispatch(event)
    }
    for(const hit of begin)send('contact',hit)
    for(const stop of this.moving?.stopped??[])this.dispatch({kind:'driveStop',before,after,stop})
    const a=before.floor?.body,b=after.floor?.body
    if(before.floor?.part!==after.floor?.part||before.level!==after.level||
        a!==b&&(a?.owner!=='world'||b?.owner!=='world')){
      if(before.floor)send('supportLoss')
      if(after.floor)send('supportGain')
    }
    if(wasSliding!==this.sliding)send(this.sliding?'slideStart':'slideEnd')
    if(was&&q.ground&&!this.sliding&&!wasSliding&&
       Math.abs((was.stone??was.sole)-(q.ground.stone??q.ground.sole))>.06)send('step')
    if(q.launch)send('launch')
    if(q.landing)send('landing')
    send('motion')
  }

  onMotion(listener:(event:MotionEvent)=>void){
    this.listeners.add(listener)
    return ()=>{this.listeners.delete(listener)}
  }
  readMotion(){
    const p=this.p,phys=this.phys
    const hit=phys.plan.terrain.surfaces?.groundContact(p)
    const normal=this.ground?.normal,down=normal&&Math.hypot(normal[0],normal[2])
    const slide=this.sliding&&normal&&down?[normal[0]*normal[1]/down,-down,normal[2]*normal[1]/down]:null
    const residual:Vec=[this.drift?.x??0,0,this.drift?.z??0]
    const relative:Vec=[p.vx+residual[0],p.vy,p.vz+residual[2]]
    const v=this.anchor?.velocity
    const velocity:Vec=v?[relative[0]+v[0],p.vy+v[1],relative[2]+v[2]]:relative
    return freeze({session:this.session,generation:this.generation,step:this.tick,
      fraction:this.path[0]?.fraction??1,contacts:this.path,actor:'player',
      owner:this.service.falls?.player?'physics':p.swimming?'swim':p.mantle?'climb':'walker',
      state:p.grounded?'supported':'airborne',feet:feet(p),heading:p.heading,shape:this.shape,
      velocity,relative,residual,displacement:this.displacement,stride:this.stride,phase:p.phase,
      speed:p.speed,gait:!p.moving?'idle':p.running?'running':'walking',moving:p.moving,running:p.running,
      level:this.support?.level??phys.upper??0,slide,sole:this.rim?p.y-this.rim.offset:this.ground?.sole,normal,stone:this.ground?.stone,airOrigin:p.launchY,lastGround:p.lastGround,
      lastJump:p.lastJump,edge:this.intent.edge||this.buffered,flight:this.flight,lastSafe:this.safe,history:this.checkpoint,land:p.land,
      floor:!p.grounded&&!this.sliding?null:{part:this.support?.part??hit?.part??'floor',
        region:region(p.x,p.z),revision:this.anchor?.revision??hit?.revision??0,body:this.support?.body,transform:this.anchor,
        point:this.ground?.contact?.point??this.support?.point??feet(p),velocity:v??[0,0,0]}})
  }
  presentation(){
    if(!this.active||this.service.falls?.player)return this.p
    const [x,y,z]=this.interpolatedFeet()
    // Keep the lifted lower hemisphere out of the animation root.
    // A sliding shoe follows the plane but grants no gameplay support.
    const q=this.ground,r=this.rim
    const offset=r?r.previous+(r.offset-r.previous)*Math.min(1,this.service.remaining/dt):
      q&&!q.edge&&!q.flight?q.y-q.sole:0
    const pose=Object.assign(new Walker(),this.p,{x,y:y-offset,z,grounded:this.p.grounded||this.sliding})
    linkPresentation(pose,this.p)
    this.soles?.prepare(pose,this.phys,this.service,this.ground,this.deckPose())
    return pose
  }
  deckPose(){
    const deck=this.presentedDeck
    if(deck&&deck.handle===this.anchor?.body&&deck.revision===this.anchor.revision)
      return deck.interpolate(this.service.remaining)
  }
  interpolatedFeet():Vec{
    let from=this.previous,t=0
    const to=feet(this.p),alpha=Math.min(1,this.service.remaining/dt)
    if(!from||this.service.falls?.player)return to
    const mix=(a:Vec,b:Vec,f:number):Vec=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
    for(const hit of this.path){
      if(hit.fraction>alpha)return mix(from,hit.at,(alpha-t)/(hit.fraction-t))
      t=hit.fraction;from=hit.at
    }
    return t<1?mix(from,to,(alpha-t)/(1-t)):to
  }
  probeMove(shape:Shape,from:Vec,to:Vec,filter:Filter={}){
    if(!finite(from)||!finite(to))
      return freeze({clear:false,contact:null,support:null,fraction:0,reason:'nonfinite'})
    if(!ready(this.service,to[0],to[2]))
      return freeze({clear:false,contact:null,support:null,fraction:0,reason:'unloaded'})
    const contact=cast(this.service,from,to,filter,shape)[0]??null
    const t=contact?.fraction??1
    const [x,y,z]=from.map((v,i)=>v+(to[i]-v)*t)
    const support=floorAt(this.phys,this.service,Object.assign(new Walker(),{x,y,z}))
    return freeze({clear:!contact,contact,support,fraction:t,reason:contact?'blocked':null})
  }
  // Non-reserving clearance query for level placements. Do not change
  // Physics.walkY or publish a ground contact on a speculative query.
  canStand(at:Vec,shape:Shape=capsule,level?:number){
    if(shape.kind!=='capsule'||!posture(shape))
      return freeze({clear:false,contact:null,support:null,fraction:0,reason:'shape'})
    return freeze(inspect(this.phys,this.service,at,shape,true,level))
  }

  private standY=(x:number,y:number,z:number)=>{
    if(this.stopped||this.service.falls?.player||![x,y,z].every(Number.isFinite)||!ready(this.service,x,z))return
    const floor=floorAt(this.phys,this.service,Object.assign(new Walker(),{x,y,z}))
    if(Math.abs(floor.sole-y)>stepLimit||!this.canStand([x,floor.y,z]).clear)return
    return floor.y
  }
  arrivalY(x:number,z:number){
    if(this.stopped||![x,z].every(Number.isFinite))return
    // Query the exterior destination without changing the old room,
    // current deck or the live walkY used by the camera.
    const phys=Object.assign(Object.create(this.phys) as Physics,{current:undefined,upper:undefined,
      passage:undefined,stairs:[],exits:[],elevation:0,carFloor:undefined,riding:false,interiorHeight:undefined,walkY:this.phys.plan.floor(x,z)})
    const y=phys.height(x,z)
    const floor=floorAt(phys,this.service,Object.assign(new Walker(),{x,y,z}))
    if(Math.abs(floor.sole-y)<=stepLimit&&inspect(phys,this.service,[x,floor.y,z],capsule,true).clear)return floor.y
  }
  private remember(){
    const p=this.p,hit=this.phys.plan.terrain.surfaces?.groundContact(p)
    this.safe=feet(p)
    this.checkpoint={feet:this.safe,region:region(p.x,p.z),part:this.support?.part??hit?.part??'floor',
      revision:this.anchor?.revision??hit?.revision??0,level:this.support?.level??this.phys.upper??0,anchor:this.anchor}
  }
  private dispatch(event:MotionEvent){
    this.proposals.dispatching=true
    try{
      freeze(event)
      for(const listener of this.listeners)try{listener(event)}catch(error){console.error('player motion listener',error)}
    }finally{this.proposals.dispatching=false}
  }

  // Rejected candidates never replace the last valid root. If the root
  // itself was damaged by an owner, revalidate history on this level first.
  private fault(candidate:Vec,reason:string,limiting?:string){
    const p=this.p,history=this.checkpoint
    const before=this.last??this.readMotion()
    const at=feet(p)
    const current=inspect(this.phys,this.service,at,this.shape,p.grounded)
    const shallow=current.contact&&separate(this.phys,this.service,at,this.shape,p.grounded)
    if(shallow){
      ;[p.x,p.y,p.z]=shallow
      this.phys.walkY=p.y
      if(p.grounded)this.remember()
    }else if(!current.clear&&history&&history.level===(this.support?.level??this.phys.upper??0)){
      const previous=history.feet
      // Discard the corrupt sample. The last committed side is the
      // origin, so no segment starts inside the rejected solid.
      if(this.canStand(previous,this.shape,history.level).clear){
        ;[p.x,p.y,p.z]=previous
        p.grounded=true
      }
    }
    p.vx=p.vy=p.vz=p.speed=p.running=p.moving=0
    p.lastJump=p.lastGround=p.catchUntil=-1
    if(!Number.isFinite(p.heading))p.heading=before.heading||0
    this.cancel()
    this.walkOff=undefined
    this.previous=feet(p);this.path=[];this.stride=0;this.displacement=[0,0,0]
    const after=this.last=this.readMotion()
    if(!this.faulted)this.dispatch({kind:'repair',fault:{candidate,reason,limiting},before,after})
    this.faulted=true
    return false
  }
  // Also used by external owners before publishing a supported pose.
  validateCandidate(candidate:Vec,grounded:boolean){
    const probe=inspect(this.phys,this.service,candidate,this.shape,grounded)
    if(!probe.clear)this.fault([...candidate],probe.reason!,probe.contact?.part)
    return probe.clear
  }
  private valid(q:Candidate,step:number){
    const p=q.p,at=feet(p)
    if(!finite(at)||![p.vx,p.vy,p.vz,p.heading,p.phase].every(Number.isFinite))
      return this.fault(at,'nonfinite')
    if(q.initial&&this.checkpoint&&this.p.grounded&&Math.abs(this.p.y-q.initial.y)>.001&&
      !this.phys.riding&&this.anchor===undefined&&this.safe&&Math.abs(this.p.y-this.safe[1])>.001)
      return this.fault(feet(this.p),'unsupported origin')
    if(!ready(this.service,p.x,p.z,true)){
      this.tick=step
      this.p.vx=this.p.vy=this.p.vz=this.p.speed=this.p.running=this.p.moving=0
      this.cancel()
      return false
    }
    if(p.swimming||p.mantle)return true
    if(this.moving?.carried||this.moving?.floor){
      if(p.grounded){
        const floor=floorAt(this.phys,this.service,p)
        if(this.moving.carried&&!floor.edge&&Math.abs(floor.sole-p.y)<1e-6){
          p.y=at[1]=floor.y
        }
        if(floor.hit?.body!==q.floor?.body||Math.abs(floor.y-p.y)>.001)return this.fault(at,'support changed')
        q.ground=floor;q.floor=floor.hit
      }
    }
    if(p.grounded&&(!q.ground||q.ground.invalid||steep(q.ground)||!(Math.abs(q.ground.y-p.y)<=.001)))
      return this.fault(at,'unsupported')
    // Do not use a prior broad-phase list here. An owner may publish
    // a different barrier or static fixture between stage and commit.
    const hit=obstruction(this.phys,this.service,at,this.shape,q.ground)
    if(hit)return this.fault(at,'overlap',hit.part)
    return true
  }
  approveRise(token:string,site:Vec,path:Vec[],normal:Vec=[0,1,0],low=false){
    if(this.stopped||!token||this.service.falls?.player?.token.id!==token||!path.length)return false
    for(let i=0;i<path.length;i++)
      if(!rise(this.service,this.phys,path[i],path[i+1]??site,normal,low))return false
    return true
  }
  private authorized(){
    return !this.stopped&&this.phys.bodies===this.service&&!this.service.falls?.player&&this.permit()
  }
  private accept(r:Request){
    return this.proposals.check(r,{session:this.session,generation:this.generation,step:this.tick},this.authorized())
  }
  private command(r:Request,fn:()=>Result){
    const accepted=this.accept(r)
    if(!accepted.ok)return accepted
    if(this.proposals.dispatching){
      this.proposals.enqueue(()=>{if(this.authorized()&&this.generation===r.generation)fn()})
      return accepted
    }
    return fn()
  }
  bindGaits(owner:'locomotion-gaits',profile:Gaits){return this.profiles.bind(owner,profile)}
  coating(r:Request&Coating){
    return this.command(r,()=>r.part===this.checkpoint?.part&&r.revision===this.checkpoint.revision?
      this.profiles.apply(r):reject('wrong contact'))
  }
  // The coating that decides the present contact, if any.
  get coated(){return this.profiles.winner(this.checkpoint?.part,this.checkpoint?.revision).winner}
  // Takes back an owner's coatings before the next step, after any it sent.
  uncoat(owner:Coating['owner']){this.proposals.enqueue(()=>this.profiles.drop(owner))}
  resize(r:Request&{shape:Posture}){
    return this.command(r,()=>{
      if(!posture(r.shape))return reject('shape')
      // With a fixed sole and radius these volumes are nested. The
      // largest contains every intermediate capsule, including its crown.
      const largest=span(this.shape)>span(r.shape)?this.shape:r.shape
      const check=this.canStand(feet(this.p),largest)
      if(!check.clear)return reject(check.reason!)
      this.shape=freeze({...r.shape})
      this.before=undefined
      return accepted
    })
  }
  attach(r:Attachment){
    return this.command(r,()=>{
      const check=this.canStand(feet(this.p),this.shape)
      const hit=check.support?.hit
      if(!check.clear||!hit||hit.body!==r.body||hit.part!==r.part||!this.service.read(r.body))
        return reject('missing support')
      this.support=hit;this.ground=check.support!
      this.anchor=attached(this.service,hit.body,this.p)
      this.remember()
      return accepted
    })
  }
  requestMove(r:Request&{delta:Vec}){
    return this.command(r,()=>{
      const p=this.p,from=feet(p),d=r.delta
      if(!finite(d)||!p.grounded)return reject('invalid move')
      const to:Vec=[p.x+d[0],p.y+d[1],p.z+d[2]]
      const check=this.canStand(to,this.shape,this.checkpoint?.level)
      if(!check.clear)return reject(check.reason!)
      if(cast(this.service,from,to,filter(false),this.shape).some(h=>h.fraction<1-1e-9))return reject('blocked')
      const count=Math.ceil(Math.hypot(...d)/.1)
      if(count>128)return reject('use transfer')
      for(let i=1;i<count;i++){
        const t=i/count
        if(!this.canStand([p.x+t*d[0],p.y+t*d[1],p.z+t*d[2]],this.shape,this.checkpoint?.level).clear)
          return reject('gap')
      }
      ;[p.x,p.y,p.z]=to
      this.phys.walkY=p.y
      this.ground=check.support!;this.support=check.support!.hit
      this.updateAnchor(p,this.support,this.ground,this.presentedDeck)
      this.remember()
      this.before=undefined
      return accepted
    })
  }
  transfer(r:Request&Destination){
    const allowed=this.accept(r)
    if(!allowed.ok)return allowed
    const {heading,level,swim}=r,to:Vec=[...r.feet],v:Vec=r.velocity?[...r.velocity]:[0,0,0]
    if(!finite(to)||!Number.isFinite(heading)||!finite(v))return reject('nonfinite')
    const check=()=>{
      if(!swim)return this.canStand(to,capsule,level).clear
      if(!ready(this.service,to[0],to[2]))return false
      // The swim owner sets its own surface height. Probe that pose,
      // not the depth of the incoming player below the waterline.
      const preview=Object.assign(new Walker(),{elapsed:this.p.elapsed,heading})
      return preview.acceptSwim(this.phys,...to,v[0],v[2])&&
        !obstruction(this.phys,this.service,feet(preview),capsule)
    }
    if(!r.defer&&!check())return reject('blocked')
    const generation=this.generation
    return this.proposals.reserve(r,()=>{
      if(generation!==this.generation||!this.authorized())return reject('stale')
      if(!check())return reject('blocked')
      const p=this.p,before=this.readMotion()
      if(swim){
        if(!p.acceptSwim(this.phys,...to,v[0],v[2]))return reject('depth')
        p.heading=heading
      }else{
        p.teleport(...to,heading)
        this.ground=floorAt(this.phys,this.service,p);this.support=this.ground.hit
        if(this.support)this.anchor=attached(this.service,this.support.body,p)
        this.remember()
      }
      this.previous=feet(p)
      this.phys.walkY=p.y
      this.sample()
      const after=this.last=this.readMotion()
      this.dispatch({kind:'transfer',before,after})
      return accepted
    })
  }
}
