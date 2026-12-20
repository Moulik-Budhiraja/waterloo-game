import type {Walker,Physics} from '../../physics.ts'
import type {Body} from '../character-animation/rig.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import type {MotionEvent,PlayerController} from '../player-controller/controller.ts'
import type {AirMove,AirTarget} from '../player-controller/step.ts'
import {filter,floorAt,roof} from '../player-controller/support.ts'
import {project,type Vector} from '../player-controller/drive.ts'
import {capsule,span,cast} from '../player-controller/cast.ts'
import {departure,descent,trajectory} from './arc.ts'
import {airborne,unload} from './pose.ts'

type Kind='launch'|'edgeLeave'|'gripMissed'|'gripAccepted'|'waterEntry'|'landingResolved'|'interrupted'|'ready'
type Sample=MotionEvent['after']
export type FlightEvent=Readonly<Pick<Sample,'session'|'generation'|'step'|'flight'|'owner'|'feet'|'velocity'>&{
  actor:'player',kind:Kind,edge:number,fraction:number,lift?:number,drop?:number,closing?:number
}>
type Grip=(request:Readonly<AirMove>)=>Pick<AirMove,'session'|'generation'|'step'|'flight'|'edge'>&{
  token:string,tx:number,ty:number,tz:number
}|undefined

const zero:Vec=[0,0,0]
const motion=trajectory()

// Only committed motion changes the next decision. Previewing the same
// step twice (door revision, suspended stream) spends no grip or gesture.
export class JumpFlight {
  private controller:PlayerController
  private phys:Physics
  private player:Walker
  private body?:Body
  private layer?:ReturnType<typeof airborne>
  private carry:Vec=zero
  private departure?:Vec
  private grip?:Grip
  private current?:FlightEvent
  private listeners=new Set<(event:FlightEvent)=>void>()
  private remove?:()=>void
  private stopped=false

  constructor(controller:PlayerController,player:Walker,phys:Physics,body?:Body){
    this.controller=controller;this.phys=phys;this.player=player;this.body=body
    this.bind()
  }
  bind(){
    if(this.remove||this.stopped)throw Error('Inactive jump binding')
    const unbind=this.controller.bindFlight('jump-and-landing',{
      beforeMove:this.plan,reset:this.reset,
      // Launch only. The existing fall owner keeps every hard contact.
      beforeSupport:()=>undefined
    })
    try{
      const off=this.controller.onMotion(this.observe)
      this.remove=()=>{off();unbind();this.reset()}
    }catch(error){unbind();throw error}
  }
  detach(){
    this.remove?.()
    this.remove=undefined
  }
  stop(){
    if(this.stopped)return
    this.stopped=true
    this.detach()
    this.listeners.clear();this.grip=undefined
  }
  readFlight(actor='player'){
    if(actor!=='player'||this.stopped||!this.current)return
    const {feet,velocity,owner,step,edge,lastJump,airOrigin,heading,floor}=this.controller.readMotion()
    return freeze({...this.current,feet,velocity,owner,step,edge,lastJump,airOrigin,heading,floor})
  }
  onFlight(fn:(event:FlightEvent)=>void){
    if(this.stopped)throw Error('Expired flight')
    this.listeners.add(fn)
    return ()=>{this.listeners.delete(fn)}
  }
  registerGrip(test:Grip){
    if(this.stopped||this.grip)throw Error('Grip unavailable')
    this.grip=test
    return ()=>{if(this.grip===test)this.grip=undefined}
  }
  private reset=()=>{
    unload(this.layer)
    this.layer=this.current=this.departure=undefined
    this.carry=zero
  }
  private purchase(q:AirMove){
    if(!q.reach||!this.grip)return
    let reply:ReturnType<Grip>
    try{reply=this.grip(q)}catch{return}
    if(!reply?.token||reply.generation!==q.generation||reply.session!==q.session||
        reply.flight!==q.flight||reply.edge!==q.edge||reply.step!==q.step)return
    const [x,y,z]=q.feet,{tx,ty,tz}=reply
    if(![tx,ty,tz].every(Number.isFinite)||ty-y<.13||ty-y>1.84||Math.hypot(tx-x,tz-z)>1.2)return
    const above:Vec=[x,ty,z]
    if(!this.controller.canStand([tx,ty,tz]).clear||
       !this.controller.probeMove(capsule,q.feet,above,filter(false)).clear||
       !this.controller.probeMove(capsule,above,[tx,ty,tz],filter(false)).clear)return
    return {x,y,z,tx,ty,tz,start:q.time}
  }
  private plan=(q:Readonly<AirMove>):AirTarget=>{
    const {session,generation,step,edge,flight}=q
    const grip=this.purchase(q)
    let lift=0
    if(!grip&&q.launchAllowed&&edge&&span(q.shape)>=span(capsule)-1e-9){
      const accepted=q.grounded?q.velocity:this.departure??q.velocity
      const [x,y,z]=q.feet
      const planes:Vector[]=[]
      if(accepted[0]||accepted[2]){
        const ahead:Vec=[x+accepted[0]*.0001,y,z+accepted[2]*.0001]
        const hit=this.controller.probeMove(capsule,q.feet,ahead,filter(false)).contact
        if(hit&&hit.fraction<1e-5&&Math.abs(hit.normal[1])<1e-6)
          planes.push({x:hit.normal[0],z:hit.normal[2]})
      }
      lift=departure(q,accepted,planes)
    }
    const carry=q.grounded?zero:this.carry
    return {session,generation,step,edge,flight,lift,grip,
      sweep:carry===zero?motion:trajectory(carry,lift?carry[1]:0)}
  }
  private headroom=()=>{
    const {x,y,z}=this.body?.root?.position??this.player
    const service=this.phys.bodies
    if(!service)return Infinity
    const hit=cast(service,[x,y+1.39,z],[x,y+1.76,z],filter(false),{kind:'sphere',radius:.29})
      .find(h=>h.normal[1]<-.01)
    return Math.min(roof(this.phys,x,y,z),hit?.point[1]??Infinity)-y
  }
  private remaining=()=>{
    const p=this.player,solver=this.phys.bodies
    if(!solver||p.vy>0)return Infinity
    const top=floorAt(this.phys,solver,p)
    return descent(p.vy,Math.max(0,p.y-top.y))
  }
  private observe=(event:MotionEvent)=>{
    const {before,after,kind,landing}=event
    const {session,generation,step,flight,feet,owner,velocity}=after
    const publish=(kind:Kind,extra:Partial<FlightEvent>={})=>{
      const record=this.current=freeze<FlightEvent>({actor:'player',session,generation,step,flight,kind,
        feet,owner,velocity,edge:event.edge??0,fraction:1,...extra})
      for(const listener of [...this.listeners]){
        if(this.listeners.has(listener))try{listener(record)}catch(error){console.error('flight listener',error)}
      }
    }
    if(kind==='transfer'||kind==='repair'){
      this.reset();publish('interrupted');return
    }
    if(kind!=='motion')return
    if(after.state==='supported'||after.slide||owner!=='walker'){
      unload(this.layer);this.layer=undefined
      this.carry=zero;this.departure=undefined
      if(owner==='climb'&&before.owner!=='climb')publish('gripAccepted',{fraction:0})
      else if(owner==='swim'&&before.owner!=='swim')publish('waterEntry')
      else if(landing){
        publish('landingResolved',{fraction:landing.fraction,drop:Math.max(0,landing.origin-landing.floor),
          closing:Math.max(0,(after.floor?.velocity[1]??0)-landing.speed)})
        publish('ready')
      }
      return
    }
    if(before.state==='supported'){
      const carried=before.floor?.velocity
      this.carry=carried?.some(v=>v!==0)?carried:zero
      this.departure=before.relative
      if(!event.launch)publish('edgeLeave')
    }
    if(after.contacts.length&&this.carry!==zero){
      const planes=after.contacts.filter(h=>Math.abs(h.normal[1])<1e-6).map(h=>({x:h.normal[0],z:h.normal[2]}))
      const drift=project({x:this.carry[0],z:this.carry[2]},planes)
      this.carry=[drift.x,this.carry[1],drift.z]
    }
    if(event.launch){
      publish('launch',{fraction:0,lift:event.launch})
      if(this.body&&this.remove)this.layer=airborne(this.body,[session,generation,flight].join('/'),event.time!,
        before.gait==='idle'?0:before.phase,event.launch>5.55,this.remaining,this.headroom)
    }else if(event.edge&&after.edge&&after.edge!==before.edge)publish('gripMissed',{fraction:0})
  }
}
