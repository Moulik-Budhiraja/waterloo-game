import {supported,type Walker,type Physics} from '../../physics.ts'
import type {Body} from '../character-animation/rig.ts'
import {dt,freeze} from '../physics-and-ragdoll/body.ts'
import type {Vec,Event as BodyEvent} from '../physics-and-ragdoll/service.ts'
import type {MotionEvent,PlayerController,Touchdown,LandingResolved} from '../player-controller/controller.ts'
import type {AirMove,AirTarget} from '../player-controller/step.ts'
import {filter,floorAt,roof} from '../player-controller/support.ts'
import {project,type Vector} from '../player-controller/drive.ts'
import {capsule,span,cast} from '../player-controller/cast.ts'
import {departure,descent,trajectory} from './arc.ts'
import {airborne,unload} from './pose.ts'
import {markLanding} from '../damage-model/impacts.ts'
import type {DamageModel,Receipt} from '../damage-model/model.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {align,corridor,direction,duration,grade,loadedLeg,type Leg,producer,receipt,rollSpeed,turn,weight,type Outcome,type Response} from './landing.ts'

type Services={damage?:DamageModel,activity?:PlayerActivity,notify?:(leg:Leg,loss:number,hp:number)=>void,returned?:()=>void,shoe?:(weight:number)=>void}
type Decision=LandingResolved&{q:Touchdown,outcome:Outcome,drop:number,closing:number,direction:number}

type Kind='launch'|'edgeLeave'|'gripMissed'|'gripAccepted'|'waterEntry'|'landingResolved'|'interrupted'|'ready'|'shoulder'|'exhale'|'breath'|'pain'
type Sample=MotionEvent['after']
export type FlightEvent=Readonly<Pick<Sample,'session'|'generation'|'step'|'flight'|'owner'|'feet'|'velocity'>&{
  actor:'player',kind:Kind,edge:number,fraction:number,lift?:number,drop?:number,closing?:number,
  outcome?:Outcome,contact?:string,incoming?:Touchdown,resolvedDrop?:number,receipt?:Receipt,weight?:number,refused?:boolean,leg?:Leg
}>
type Stamp=Pick<AirMove,'session'|'generation'|'step'|'flight'|'edge'>
type Grip=(request:Readonly<AirMove>)=>Stamp&{
  stroke?:NonNullable<Walker["mantle"]>["stroke"],token:string,tx:number,ty:number,tz:number
}|undefined

type Dive=(request:Readonly<AirMove>)=>Stamp&{
  token:string,lift:number,range:readonly [number,number]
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
  private managed=false
  private grip?:Grip
  private dive?:Dive
  private current?:FlightEvent
  private listeners=new Set<(event:FlightEvent)=>void>()
  private remove?:()=>void
  private stopped=false
  private services:Services
  private contact?:Decision
  private dose?:Receipt
  private response?:Response
  private action?:string
  private releaseReturn?:()=>void
  get reception(){return this.response as Readonly<Response>|undefined}

  constructor(controller:PlayerController,player:Walker,phys:Physics,body?:Body,services:Services={}){
    this.services=services
    this.controller=controller;this.phys=phys;this.player=player;this.body=body
    this.bind()
  }
  bind(){
    if(this.remove||this.stopped)throw Error('Inactive jump binding')
    const unbind=this.controller.bindFlight('jump-and-landing',{
      managed:()=>this.managed,beforeMove:this.plan,reset:this.reset,
      beforeSupport:this.resolve,commit:this.commit,groundMove:this.motor
    })
    try{
      const off=this.controller.onMotion(this.observe)
      this.remove=()=>{off();unbind();this.reset()}
    }catch(error){unbind();throw error}
  }
  detach(){
    this.releaseReturn?.()
    this.remove?.()
    this.remove=undefined
  }
  stop(){
    if(this.stopped)return
    this.stopped=true
    this.detach()
    this.listeners.clear();this.grip=this.dive=undefined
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
  registerGrip(test:Grip,managed=false){
    if(this.stopped||this.grip)throw Error('Grip unavailable')
    this.managed=managed
    this.grip=test
    return ()=>{if(this.grip===test){this.grip=undefined;this.managed=false}}
  }
  registerDive(test:Dive){
    if(this.stopped||this.dive)throw Error('Dive unavailable')
    this.dive=test
    return ()=>{if(this.dive===test)this.dive=undefined}
  }
  private bounce(q:Readonly<AirMove>){
    if(!this.dive||!q.grounded)return
    let answer:ReturnType<Dive>
    try{answer=this.dive(q)}catch{return}
    if(!answer?.token||answer.generation!==q.generation||answer.session!==q.session||
       answer.flight!==q.flight||answer.edge!==q.edge||answer.step!==q.step||!Array.isArray(answer.range))return
    const [min,max]=answer.range,{lift}=answer
    if([min,max,lift].every(Number.isFinite)&&min>0&&lift>=min&&lift<=max&&lift<=6.32)return lift
  }
  private finish(){
    if(this.action)this.services.activity?.finish(this.action)
    this.action=this.response=this.contact=this.dose=undefined
  }
  private reset=()=>{
    this.finish()
    unload(this.layer)
    this.layer=this.current=this.departure=undefined
    this.carry=zero
  }
  private resolve=(q:Touchdown):Decision|undefined=>{
    if(q.riding)return
    const drop=Math.max(0,q.origin-q.floor),closing=Math.max(0,q.pointVelocity[1]-q.velocity[1])
    const yaw=direction(q.velocity,q.pointVelocity,q.heading)
    const outcome=grade(drop,closing,q.time-q.pressed,q.descending&&!!q.edge&&q.pressed>=0,()=>{
      const state=this.services.activity?.read()
      return !state?.hands&&!state?.action&&!state?.status.sliding&&span(q.shape)>=span(capsule)&&
        corridor(this.phys,this.player,q.feet,yaw,rollSpeed)
    })
    if(!outcome||drop>=9&&!this.services.damage)return
    const {session,generation,step,flight,contact,edge}=q
    return {session,generation,step,flight,contact,edge,outcome,drop,closing,direction:yaw,q}
  }
  private commit=(answer:LandingResolved)=>{
    const d=answer as Decision
    const {damage,notify}=this.services,q=d.q
    this.contact=d
    this.dose=undefined
    if(!damage)return
    // The damage owner's synchronous state listener owns the normal
    // playerDown(true) bridge. A rejected handoff keeps its original due
    // time. Never start a second Recovery episode or retry the transfer.
    try{this.dose=receipt(damage,q,d.outcome==='roll'?0:d.drop,d.closing)}
    catch(error){console.error('Landing receipt',error)}
    const hit=this.dose?.results[0]
    if(hit?.loss){
      if(hit.state!=='standing')d.outcome='down'
      try{notify?.(loadedLeg(q),hit.loss,hit.after)}catch(error){console.error('Landing notice',error)}
    }
    if(d.outcome!=='down')return
    const solver=this.phys.bodies
    // Grace or a failed receipt can leave the model standing. In that
    // case there was no state transition to request the physical fall.
    if(!damage.incapacitated&&!solver?.falls?.player)solver?.falls?.playerDown(true)
    const fall=solver?.falls?.player
    if(!solver||!fall)return
    // Accepted physics ownership suppresses the upright motion event.
    // Publish the reserved contact here while its generation is still live.
    this.contact=undefined
    if(q.surface)markLanding(fall.token,q.surface)
    this.watchReturn(d,fall.token.id)
    this.landed(d,true)
  }
  private emit(event:FlightEvent){
    const record=this.current=freeze(event)
    for(const listener of [...this.listeners]){
      if(this.listeners.has(listener))try{listener(record)}catch(error){console.error('flight listener',error)}
    }
  }
  private landed(d:Decision,physical:boolean){
    const {q,drop,closing,outcome}=d
    const {session,generation,step,flight,feet,velocity,edge,fraction,contact}=q
    const record:FlightEvent={actor:'player',session,generation,step,flight,feet,velocity,edge,fraction,
      kind:'landingResolved',owner:physical?'physics':'walker',outcome,incoming:q,drop,closing,contact,
      resolvedDrop:outcome==='roll'?0:drop,receipt:this.dose,weight:physical?undefined:weight[outcome],
      leg:loadedLeg(q),refused:outcome==='down'&&!physical}
    this.emit(record)
    if(record.receipt?.results[0]?.loss)this.emit({...record,kind:'pain'})
  }
  private watchReturn({q}:Decision,token?:string){
    this.releaseReturn?.()
    const solver=this.phys.bodies!,model=this.services.damage!
    const off:(()=>void)[]=[]
    const clear=this.releaseReturn=()=>{
      for(const stop of off.splice(0))stop()
      if(this.releaseReturn===clear)this.releaseReturn=undefined
    }
    const returned=(event?:BodyEvent)=>{
      if(this.stopped||solver!==this.phys.bodies||this.releaseReturn!==clear){clear();return}
      if(event&&(event.a.id!=='player'||event.transaction!==token))return
      clear()
      if(event)try{this.services.returned?.()}catch(error){console.error('Return audio',error)}
      const {feet,velocity}=this.controller.readMotion()
      this.emit({actor:'player',session:q.session,generation:q.generation,step:event?.step??solver.tick,
        flight:q.flight,feet,velocity,edge:0,fraction:1,kind:'ready',outcome:'down',
        owner:event?.kind==='low'?'physics':'walker',contact:q.contact})
    }
    if(token)off.push(solver.on('recovered',returned),solver.on('low',returned),solver.on('interrupted',e=>{
      if(e.a.id!=='player'||!e.transaction||e.transaction!==solver.falls?.player?.token.id||
        solver!==this.phys.bodies||this.releaseReturn!==clear)return
      // A new blow during rise invalidates the old animation token.
      token=e.transaction
      const {feet,velocity}=this.controller.readMotion()
      this.emit({actor:'player',session:q.session,generation:q.generation,step:e.step,flight:q.flight,feet,velocity,
        edge:0,fraction:1,kind:'interrupted',outcome:'down',owner:'physics',contact:q.contact})
    }))
    else off.push(model.subscribe(events=>{
      if(events.some(e=>e.kind==='bodyStateChanged'&&e.target==='player'&&e.after.state==='standing'))returned()
    }))
  }
  private motor=(time:number)=>{
    const r=this.response,p=this.player
    if(!r||r.outcome==='soft'||r.outcome==='crouch')return
    const age=time-r.start
    if(r.outcome!=='roll'||r.interrupted!==undefined)return {x:0,z:0,heading:p.heading}
    const heading=align(r,age+dt)
    if(!corridor(this.phys,p,[p.x,p.y,p.z],r.direction,rollSpeed*(1-age)))
      return {x:0,z:0,heading:p.heading,interrupted:true}
    return {x:-rollSpeed*Math.sin(r.direction),z:-rollSpeed*Math.cos(r.direction),heading}
  }
  private purchase(q:AirMove){
    if(!q.reach||!this.grip)return
    let reply:ReturnType<Grip>
    try{reply=this.grip(q)}catch{return}
    if(!reply?.token||reply.generation!==q.generation||reply.session!==q.session||
        reply.flight!==q.flight||reply.edge!==q.edge||reply.step!==q.step)return
    const [x,y,z]=q.feet,{tx,ty,tz}=reply
    if(![tx,ty,tz].every(Number.isFinite)||ty-y<(this.managed ? .13-1e-9 : .13)||ty-y>(this.managed&&reply.stroke?2.30+1e-9:1.84)||Math.hypot(tx-x,tz-z)>1.2)return
    const stroke=this.managed?reply.stroke:undefined
    const above:Vec=[x,ty+(stroke ? .085 : 0),z]
    const stand=this.controller.canStand([tx,ty,tz]),ledge=stroke?.ledge
    // Legacy Bounds tops are Walker support planes, not solver triangles.
    const backed=ledge&&stand.reason==='unsupported'&&ledge.top===ty&&supported(ledge,tx,tz,.30-1e-9)
    if(!stand.clear&&!backed||
       !this.controller.probeMove(capsule,q.feet,above,filter(false)).clear||
       !this.controller.probeMove(capsule,above,[tx,above[1],tz],filter(false)).clear)return
    return {x,y,z,tx,ty,tz,start:q.time,stroke,ledge,grip:stroke?.gap}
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
      lift=this.bounce(q)??departure(q,accepted,planes)
    }
    const carry=q.carriage??(q.grounded?zero:this.carry)
    return {session,generation,step,edge,flight,lift,grip,carriage:carry,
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
      this.emit({actor:'player',session,generation,step,flight,kind,
        feet,owner,velocity,edge:event.edge??0,fraction:1,...extra})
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
      else if(landing&&this.contact){
        const d=this.contact,{q,outcome,direction}=d
        this.contact=undefined
        if(outcome==='down'){
          if(this.services.damage?.incapacitated)this.watchReturn(d)
          else this.response={outcome:'injury',leg:loadedLeg(q),start:q.time,heading:q.heading,direction,turn:0}
        }
        else this.response={outcome,start:q.time,leg:loadedLeg(q),heading:q.heading,direction,turn:turn(q.heading,direction)}
        if(outcome==='hard'||outcome==='roll'||outcome==='injury'){
          const activity=this.services.activity
          this.action=activity?.begin('use',{owner:producer,subtype:outcome,movement:'free'})
          if(this.action)activity?.recover(this.action)
        }
        this.landed(d,false)
        if(outcome==='soft'||outcome==='crouch')publish('ready',{fraction:q.fraction,outcome})
        try{this.services.shoe?.(weight[outcome])}catch(error){console.error('Landing audio',error)}
      }else if(this.response){
        const r=this.response,now=event.time!+dt
        const age=now-r.start
        if(r.outcome==='roll'&&r.interrupted===undefined){
          // The controller applies rotating support motion after our proposal.
          const delta=after.heading-align(r,age)
          if(event.interrupted||after.contacts.length){
            r.interrupted=event.time!
            publish('interrupted',{outcome:r.outcome,fraction:0})
          }else{
            r.heading+=delta;r.direction+=delta
            if(!r.shoulder&&age>=.5){r.shoulder=true;publish('shoulder')}
          }
        }
        if(r.outcome==='hard'&&!r.exhaled&&age>=.2){r.exhaled=true;publish('exhale')}
        const end=r.interrupted===undefined?r.start+duration[r.outcome]:r.interrupted+.4
        if(now+1e-12>=end){
          this.finish()
          if(r.outcome==='hard')publish('breath')
          if(r.outcome==='hard'||r.outcome==='injury'||r.outcome==='roll')publish('ready',{outcome:r.outcome,fraction:Math.max(0,1-(now-end)/dt)})
        }
      }
      return
    }
    if(this.response){this.finish();publish('interrupted',{fraction:0})}
    if(before.state==='supported'){
      const carried=event.carriage??before.floor?.velocity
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
      // Fraction zero refers to the supported sample, before the first
      // airborne solve has already spent one tick of horizontal travel.
      publish('launch',{fraction:0,lift:event.launch,feet:before.feet})
      if(this.body&&this.remove)this.layer=airborne(this.body,[session,generation,flight].join('/'),event.time!,
        before.gait==='idle'?0:before.phase,event.launch>5.55,this.remaining,this.headroom)
    }else if(event.edge&&after.edge&&after.edge!==before.edge)publish('gripMissed',{fraction:0})
  }
}
