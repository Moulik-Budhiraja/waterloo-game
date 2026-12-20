import {Walker,type Physics,type Input} from '../../physics.ts'
import {dt,freeze} from '../physics-and-ragdoll/body.ts'
import type {Filter,PhysicsService,Shape,Vec} from '../physics-and-ragdoll/service.ts'
import {capsule,cast,floorAt,solid,type Contact} from './sweep.ts'
import {propose,type Candidate,type Intent,type FlightPlan} from './step.ts'
import {steep} from './support.ts'
import {SoleSupport} from './feet.ts'
import type {Person} from '../../people.ts'
import {legacy} from './drive.ts'

export type Touchdown={
  actor:'player',session:number,generation:number,step:number,flight:number,contact:string,
  fraction:number,origin:number,floor:number,velocity:Vec,surface:Candidate['floor'],
  pointVelocity:Vec,edge:number,pressed:number,riding:boolean
}
export type LandingResolved=Pick<Touchdown,'generation'|'step'|'flight'|'contact'>&{
  outcome:'soft'|'crouch'|'roll'|'hard'|'injury'|'down',consumed?:boolean,edge?:number,session?:number
}
type FlightOwner={
  beforeMove?:FlightPlan['beforeMove'],
  beforeSupport:(event:Readonly<Touchdown>)=>LandingResolved|undefined,
  commit?:(answer:LandingResolved)=>void,discard?:(answer:LandingResolved)=>void
}

let serial=0
const feet=(p:Walker):Vec=>[p.x,p.y,p.z]
const neutral=():Input=>({forward:0,right:0,jump:false,run:false})
type Kind='step'|'slideStart'|'slideEnd'|'contact'|'launch'|'landing'|'motion'
type Sample=ReturnType<PlayerController['readMotion']>
export type MotionEvent={kind:Kind,before:Sample,after:Sample,contact?:Contact,landing?:Candidate['landing']}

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
  private commands=0
  private buffered=0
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
  private ground?:Candidate['ground']
  private sliding=false
  private slip=0
  private support?:Candidate['floor']
  private stopped=false
  private separate?:(x:number,z:number)=>void

  private soles?:SoleSupport
  constructor(p:Walker,phys:Physics,service:PhysicsService,sample:()=>void,actor?:Person){
    if(actor)this.soles=new SoleSupport(actor)
    this.p=p;this.phys=phys;this.sample=sample
    this.connect(service)
    p.onTeleport=this.reset
    p.onClearEdges=this.cancel
  }

  private cancel=()=>{
    this.intent={input:neutral(),yaw:0,edge:0}
    this.before=undefined;this.buffered=0
  }
  reset=()=>{
    this.soles?.clear()
    this.generation++
    this.cancel()
    this.tick=this.service.tick
    this.outgoing=legacy.walk
    this.episodes.clear();this.doors=undefined
    this.active=false
    this.path=[];this.previous=this.safe=undefined
    this.displacement=[0,0,0];this.stride=0;this.support=null;this.ground=undefined;this.sliding=false;this.slip=0
    this.last=undefined
  }
  connect(service:PhysicsService){
    if(this.service===service||this.stopped)return
    const detach=service.beforeStep((_,step)=>{
      if(this.service!==service)return
      this.doors=this.phys.movingDoors
      this.before=this.stage(step)
    })
    let off:()=>void
    try{
      off=service.afterStep(step=>{
        if(this.service!==service)return
        // A suspended step can resume without another beforeStep call.
        // A hinge can have accepted a new endpoint in its own pre-step
        // callback. The door owner sweeps its arc against the old body.
        // Recheck our path against the solved leaf before committing.
        const q=this.before&&this.doors===this.phys.movingDoors?this.before:this.stage(step)
        this.before=undefined
        if(q&&this.allowed())this.commit(q,step)
      })
    }catch(error){detach();throw error}
    this.remove?.()
    this.remove=()=>{detach();off()}
    this.service=service
    this.reset()
  }
  dispose(){
    if(this.stopped)return
    this.stopped=true
    this.remove?.()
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
    const edge=input.jump?++this.commands:this.intent.edge
    this.intent={input:{...input,jump:!!edge},yaw,edge}
    input.jump=false
    this.p.elapsed+=seconds
  }
  frame(separate?:(x:number,z:number)=>void){
    this.active=false;this.separate=separate
  }
  get pending(){return this.active}
  private allowed(){
    return this.active&&!this.stopped&&this.phys.bodies===this.service&&
      !this.service.falls?.player&&!this.p.mantle&&!this.p.swimming
  }
  private stage(step:number){
    if(!this.allowed())return
    const owner=this.resolver
    const plan:FlightPlan|undefined=owner?.beforeMove?{
      session:this.session,generation:this.generation,step,flight:this.flight,edge:this.intent.edge||this.buffered,
      beforeMove:request=>owner.beforeMove!(request)
    }:undefined
    return propose(this.p,this.phys,this.service,Math.max(0,(step-1)*dt+this.offset),
      this.intent,this.outgoing,legacy,this.sliding,this.slip,plan)
  }

  // Dispatch only after the real solve, never from a suspended or
  // restaged door preview. A stale answer cannot spend the next edge.
  bindFlight(owner:'jump-and-landing',callbacks:FlightOwner){
    if(this.stopped||this.resolver||owner!=='jump-and-landing')throw Error('Flight owner unavailable')
    this.resolver=callbacks
    return ()=>{if(this.resolver===callbacks){this.resolver=undefined;this.before=undefined}}
  }
  private resolve(q:Candidate,step:number){
    const owner=this.resolver,landing=q.landing
    if(!owner||!landing)return
    const {generation,session,flight}=this
    const contact=[session,generation,flight,step,q.floor?.part??'floor'].join('/')
    const event:Touchdown={actor:'player',session,generation,step,flight,contact,fraction:landing.fraction,
      origin:landing.origin,floor:landing.floor,velocity:[q.p.vx,landing.speed,q.p.vz],
      surface:q.ground?.contact??q.floor,pointVelocity:[0,0,0],edge:this.buffered,pressed:q.p.lastJump,riding:!!this.phys.riding}
    const answer=owner.beforeSupport(freeze(event))
    if(!answer)return
    if(this.resolver!==owner||this.generation!==generation||answer.generation!==generation||answer.step!==step||
        answer.session!==undefined&&answer.session!==session||answer.edge!==undefined&&answer.edge!==event.edge||
        !['soft','crouch','roll','hard','injury','down'].includes(answer.outcome)||
        answer.contact!==contact||answer.flight!==flight){owner.discard?.(answer);return}
    if(answer.consumed||answer.outcome!=='soft')q.p.lastJump=q.p.catchUntil=-1
    landing.hard=false
    owner.commit?.(answer)
  }
  private commit(q:Candidate,step:number){
    const p=this.p,phys=this.phys
    const before=this.listeners.size?this.last??this.readMotion():undefined
    const start=feet(p),phase=p.phase
    this.previous=start
    this.path=q.contacts
    this.outgoing=q.outgoing
    this.tick=step
    if(this.intent.edge===q.edge){this.intent.edge=0;this.intent.input.jump=false}
    if(q.edge)this.buffered=q.edge
    if(q.p.lastJump<0)this.buffered=0
    if((p.grounded||this.sliding)&&!q.p.grounded&&!q.sliding)this.flight++
    const generation=this.generation
    this.resolve(q,step)
    if(generation!==this.generation||!this.allowed())return
    if(q.p.lastJump<0)this.buffered=0
    const {elapsed}=p
    Object.assign(p,q.p,{elapsed})
    if(q.landing?.hard){
      p.vy=q.landing.speed
      p.hardLanding?.()
      if(this.service.falls?.player){this.reset();return}
      p.vy=0
    }
    if(this.separate){
      const end=feet(p)
      this.separate(start[0],start[2])
      if(p.x!==end[0]||p.z!==end[2]){
        const hit=cast(this.service,end,feet(p))[0],f=hit?.fraction??1
        p.x=end[0]+(p.x-end[0])*f;p.z=end[2]+(p.z-end[2])*f
        if(p.grounded)p.y=floorAt(phys,this.service,p).y
        if(p.x===start[0]&&p.z===start[2]){
          p.phase=phase
          q.distance=p.vx=p.vz=p.speed=p.moving=p.running=0
        }
      }
    }
    this.stride=q.distance
    this.displacement=[p.x-start[0],p.y-start[1],p.z-start[2]]
    const wasSliding=this.sliding,was=this.ground
    this.ground=q.ground;this.sliding=!!q.sliding;this.slip=q.slip??0
    this.support=q.floor
    if(p.grounded)this.safe=feet(p)
    phys.walkY=p.y
    const surfaces=phys.plan.terrain.surfaces
    if(surfaces){
      const hit=p.grounded&&!p.support&&!phys.current&&!q.floor?surfaces.contactAt(p.x,p.z,this.ground?.sole??p.y):null
      surfaces.commitContact(p,hit,step)
    }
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
        for(const hit of this.service.overlap({...capsule,radius:capsule.radius+.002},
          {position:[p.x,p.y+.87,p.z]},{...solid,test:(body,part)=>this.episodes.has(key({body,part}))}))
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
      const event=freeze({kind,before,after,contact,landing:q.landing})
      for(const listener of this.listeners)try{listener(event)}catch(error){console.error('player motion listener',error)}
    }
    for(const hit of begin)send('contact',hit)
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
    const velocity:Vec=[p.vx,p.vy,p.vz]
    return freeze({session:this.session,generation:this.generation,step:this.tick,
      fraction:this.path[0]?.fraction??1,contacts:this.path,actor:'player',
      owner:this.service.falls?.player?'physics':p.swimming?'swim':p.mantle?'climb':'walker',
      state:p.grounded?'supported':'airborne',feet:feet(p),heading:p.heading,shape:capsule,
      velocity,relative:velocity,displacement:this.displacement,stride:this.stride,phase:p.phase,
      speed:p.speed,gait:!p.moving?'idle':p.running?'running':'walking',moving:p.moving,running:p.running,
      level:this.support?.level??phys.upper??0,slide,sole:this.ground?.sole,normal,stone:this.ground?.stone,airOrigin:p.launchY,lastGround:p.lastGround,
      lastJump:p.lastJump,edge:this.intent.edge||this.buffered,flight:this.flight,lastSafe:this.safe,land:p.land,
      floor:!p.grounded&&!this.sliding?null:{part:this.support?.part??hit?.part??'floor',
        region:Math.floor(p.x/256)+'_'+Math.floor(p.z/256),revision:hit?.revision??0,
        point:this.ground?.contact?.point??this.support?.point??feet(p),velocity:[0,0,0]}})
  }
  presentation(){
    if(!this.active||this.service.falls?.player)return this.p
    const [x,y,z]=this.interpolatedFeet()
    // Keep the lifted lower hemisphere out of the animation root.
    // A sliding shoe follows the plane but grants no gameplay support.
    const q=this.ground,offset=q&&!q.edge&&!q.flight?q.y-q.sole:0
    const pose=Object.assign(new Walker(),this.p,{x,y:y-offset,z,grounded:this.p.grounded||this.sliding})
    this.soles?.prepare(pose,this.phys,this.service,this.ground)
    return pose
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
    if(!from.every(Number.isFinite)||!to.every(Number.isFinite))
      return freeze({clear:false,contact:null,fraction:0,reason:'nonfinite'})
    const contact=cast(this.service,from,to,filter,shape)[0]??null
    return freeze({clear:!contact,contact,fraction:contact?.fraction??1,reason:contact?'blocked':null})
  }
  // Non-reserving clearance query for level placements. Do not change
  // Physics.walkY or publish a ground contact on a speculative query.
  canStand(at:Vec,shape:Shape=capsule,level?:number){
    const probe=this.probeMove(shape,at,at)
    if(!probe.clear)return freeze({...probe,support:null})
    const [x,y,z]=at
    const test=Object.assign(new Walker(),{x,y,z})
    const floor=floorAt(this.phys,this.service,test)
    const top=shape.kind==='capsule'?2*(shape.radius+shape.halfLength):0
    const ceiling=Math.min(this.phys.roof(x,z,y),this.phys.soffit?.(x,z,y)??Infinity)
    const reason=y+top>ceiling+1e-9?'ceiling':steep(floor)||floor.invalid||Math.abs(floor.y-y)>.001?'unsupported':
      level!==undefined&&floor.hit&&floor.hit.level!==level?'level':null
    return freeze({...probe,support:floor,reason,clear:!reason,fraction:reason?0:1})
  }
}
