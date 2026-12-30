import {local} from '../../geo.ts'
import {overlaps} from '../door-handling/operator.ts'
import type {Command} from '../door-handling/providers.ts'
import type {Volume} from '../door-handling/hinge.ts'
import type {Mechanism,Pose} from './mechanism.ts'
import {point} from './fit.ts'
import {height,tangent} from './tracks.ts'

type Sample=Volume & {velocity:number,connected:boolean,visible:boolean}
export type Remote={x:number,y:number,z:number,approach:boolean,inside:boolean}
const epsilon=1e-9
// One drive per linked group. Only the root owns a motor bed, timer and
// command history. Every leaf retains its own poses, shapes and revision.
export class Operator {
  private bank:Mechanism
  readonly main:Pose
  readonly moving:Pose[]
  retreat=false
  power=true
  coupled=true
  private powered=false
  private brake=false
  private faulted=false
  get jammed(){return this.faulted}
  fault(value:boolean){
    this.faulted=value
    if(!value)return
    this.stop('jammed');this.brake=true;this.grant=undefined
    for(const p of this.moving){p.held='';p.brake=true}
  }
  force(p:Pose){
    if(this.faulted||this.moving.length!==1||p!==this.main)return
    this.powered=false;this.brake=false;this.reverse=0
    p.target=1;p.blocked='';p.hold=0;p.returning=false
  }
  private reverse=1
  private pendingLock=false
  private previous=new Map<string,number>()
  private grant?:{actor:string,side:number,until:number}
  private sensed=false
  private readerUntil=0
  indicator=''
  pressed=''
  stroke=0
  beam?:()=>string|undefined
  visible?:(p:Volume|Remote,receiver:boolean)=>boolean
  constructor(bank:Mechanism){
    this.bank=bank
    this.main=bank.named('main')!
    this.moving=bank.leaves.filter(p=>p.m.mass)
    this.coupled=this.main.coupled
    this.reverse=this.main.reverse
    this.pendingLock=this.main.pendingLock
    this.brake=this.main.brake
    this.powered=this.auto
    if(this.main.returning)for(const p of this.moving)p.target=0
  }
  get options(){return this.bank.assembly.options}
  get garage(){return this.options.powered}
  get sensor(){return this.options.stock==='sensor'}
  get auto(){return this.options.stock==='lobby'||this.sensor}
  get hold(){return this.options.stock==='lobby'&&this.powered?5:2}
  get clearance(){
    const p=this.main
    if(!p.m.guide)return
    const first=this.moving.find(m=>!m.detached)
    return first?Math.min(height,p.m.guide.points(p.q)[first.m.guide!.index][0]):height
  }
  cord(){
    const head=point({x:0,y:0,z:0,yaw:0},this.main.m,this.main.q,[.33,.045,-.027])
    const drop=head.clone()
    drop.z-=.035;drop.y=Math.min(head.y-.018,1.60)
    return {head,drop}
  }
  private protected(){
    const b=this.bank
    return b.occupants().find(p=>overlaps(b.frame,p,this.options.width,this.options.height,.20))?.id||this.beam?.()
  }
  private publish(event:string,reason=''){
    for(const p of this.moving){
      Object.assign(p,{coupled:this.coupled,reverse:this.reverse,brake:this.brake,pendingLock:this.pendingLock})
      p.revision++
    }
    this.bank.changed()
    for(const p of this.moving)this.bank.emit(p,p===this.main?event:'changed',reason)
  }
  private stop(blocked=''){
    for(const p of this.moving)this.bank.quiet(p)
    for(const p of this.moving){p.blocked=blocked;p.target=null;p.returning=false}
  }
  setPower(value:boolean){
    if(this.power===value)return
    this.power=value;this.previous.clear();this.sensed=false
    this.grant=undefined
    if(!value&&this.powered){
      this.stop();this.brake=true
    }
    this.publish('power',value?'restored':'lost')
  }
  schedule(locked:boolean){
    this.pendingLock=locked&&!!this.main.q
    for(const p of this.moving)p.locked=locked&&!p.q
    this.grant=undefined
    this.publish('policy')
  }
  allow(actor:string,side:number,until:number){
    if(!actor||![-1,1].includes(side)||!Number.isFinite(until)||until<=this.bank.time)return false
    this.grant={actor,side,until}
    return true
  }
  private admitted(actor:string,side:number){
    const g=this.grant
    return side<0||!this.main.locked||g&&g.actor===actor&&g.side===side&&this.bank.time<g.until
  }
  private start(target:number,motor:boolean){
    const {main,bank}=this
    this.powered=motor;this.brake=false
    if(target&&main.locked){
      this.pendingLock=true
      for(const p of this.moving)p.locked=false
    }
    if(target&&!main.q&&main.target===null)bank.cue(main,'latch')
    this.reverse=target?0:1
    for(const p of this.moving){
      p.target=p.q===target?null:target
      p.blocked='';p.hold=p.q===1&&target?this.hold:0;p.returning=false
    }
  }
  // The primary edge comes from the paired equipment owner. Never offer
  // a second world binding or perform a reach to a distant receiver.
  remote(actor:string,origin:Remote){
    const f=this.bank.frame
    const [x,z]=local(f.x,f.z,f.yaw,this.options.width/2+.35,-.095)
    return this.garage&&this.bank.assembly.cut.paired?.(actor)&&(origin.approach||origin.inside)&&
      Math.hypot(origin.x-x,origin.y-f.y-2.04,origin.z-z)<=12+epsilon&&this.visible?.(origin,true)!==false
  }
  sense(p:Sample){
    if(this.faulted||!this.sensor||!this.power||!p.connected||!p.visible||p.eligible===false)return false
    const f=this.bank.frame,[u,v]=local(0,0,-f.yaw,p.x-f.x,p.z-f.z)
    const side=v<0?-1:1
    if(!(Math.abs(u)<=this.options.width/2+epsilon&&Math.abs(v)<=2+epsilon&&Math.abs(p.y-f.y)<=.30+epsilon&&
      side*p.velocity<0&&this.admitted(p.id,side))||this.visible?.(p,false)===false)return false
    this.sensed=true
    if(this.main.target!==1&&this.main.q<1||this.main.target===0){
      this.main.actor=p.id
      this.start(1,true);this.grant=undefined;this.publish('commit','approach')
    }
    return true
  }
  private track(seconds:number){
    const now=new Map<string,number>(),f=this.bank.frame
    for(const p of this.bank.occupants()){
      const [,v]=local(0,0,-f.yaw,p.x-f.x,p.z-f.z),prior=this.previous.get(p.id)
      now.set(p.id,v)
      if(prior!==undefined)this.sense({...p,connected:true,visible:true,velocity:(v-prior)/seconds})
    }
    this.previous=now
  }
  command(p:Pose,actor:string,intent:Command){
    const {bank,main}=this,{cut}=bank.assembly
    const {side,part,phase}=intent
    const deny=(reason:string,rattle=false)=>{
      if(rattle){p.twitch=.12;bank.cue(main,'rattle')}
      bank.emit(p,'refusal',reason)
      return reason
    }
    if(this.faulted)return deny('jammed')
    const fixed=bank.named('surround')!
    const remote=part==='receiver'&&phase==='motor'
    if(!remote&&![p,fixed].some(q=>q.m.sockets.some(s=>s.part===part&&Math.sign(s.center[2])===side)))return deny('invalid control')
    if(this.moving.some(q=>q.held&&q.held!==actor))return deny('held')
    main.actor=actor
    if(phase==='hold'||phase==='release'){
      if(this.garage||this.sensor||phase==='release'&&main.held!==actor)return deny('not held')
      this.stop()
      for(const q of this.moving){q.held=phase==='hold'?actor:'';q.hold=this.hold}
      this.publish(phase==='hold'?'held':'released')
      return ''
    }
    if(!['contact','resident','drive','motor'].includes(phase))return deny('invalid request')
    if(!remote)bank.emit(p,'contact')
    if(part==='bolt'){
      if(main.q||main.target!==null||!cut.authorize?.(actor,side))return deny('locked',true)
      main.locked=!main.locked;this.pendingLock=false
      bank.cue(main,main.locked?'lock':'unlock')
    }else if(this.garage){
      const manual=part==='grip'||part==='handle'
      if(part==='release'){
        if(main.target!==null)return deny('moving')
        this.coupled=!this.coupled;bank.cue(main,this.coupled?'lock':'unlock')
      }else{
        if(manual===this.coupled)return deny(this.coupled?'coupled':'disengaged')
        if(!manual&&!this.power)return deny('power')
        if(remote&&!cut.paired?.(actor)||part==='key'&&!cut.authorize?.(actor,side))return deny('permission')
        if(main.locked&&(!remote&&part!=='key'))return deny('locked',true)
        if(!manual)bank.cue(main,'button')
        if(main.target!==null){this.stop();this.brake=true}
        else{
          const target=main.q===0?1:main.q===1?0:this.reverse
          if(!target&&this.protected())return deny('protected')
          this.start(target,!manual)
        }
      }
    }else{
      const plate=part.startsWith('plate-'),reader=part.startsWith('reader-'),motor=reader||plate
      if(motor){
        if(!this.power)return deny('power')
        bank.cue(main,'button')
        if(plate){this.pressed=part;this.stroke=.12}
        if(reader){
          const ok=!!cut.credential?.(actor,side)
          this.indicator=ok?'#43a561':'#c43128';this.readerUntil=bank.time+.50
          if(!ok){bank.changed();return deny('credential')}
          this.allow(actor,side,bank.time+5)
        }
      }
      if(!this.admitted(actor,side)&&(motor||!main.breached||this.moving.length>1)){
        bank.changed();return deny('locked',!motor)
      }
      const target=motor?1:intent.target??(main.q>=.5?0:1)
      if(target<main.q&&this.protected())return deny('protected')
      if(side>0&&this.grant?.actor===actor)this.grant=undefined
      this.start(target,motor)
    }
    this.publish('commit')
    return ''
  }
  private duration(opening:boolean){
    if(this.garage)return this.powered?8:16
    if(this.sensor)return opening?.8:1.2
    if(this.powered)return opening?3:3.4
    return opening?.48:this.main.returning?1.6:.64
  }
  advance(seconds:number){
    const {bank,main}=this
    if(this.stroke||this.indicator||this.moving.some(p=>p.twitch)){
      this.stroke=Math.max(0,this.stroke-seconds)
      if(bank.time>=this.readerUntil-epsilon)this.indicator=''
      for(const p of this.moving)p.twitch=Math.max(0,p.twitch-seconds)
      bank.changed()
    }
    if(this.sensor)this.track(seconds)
    const presence=this.sensed
    this.sensed=false
    if(this.faulted||this.brake||main.held||this.powered&&!this.power)return
    let left=seconds
    while(left>epsilon){
      if(main.target===null){
        if(!main.q||this.garage||main.missing.has('closer'))return
        if(presence||this.protected()){main.hold=this.hold;return}
        if(main.blocked){
          if(this.moving.some(p=>bank.safe(p,p.q,0).hit))return
          this.stop();main.hold=this.hold;this.publish('cleared')
        }
        const wait=Math.min(left,main.hold)
        left-=wait;main.hold-=wait
        if(left<=epsilon)return
        for(const p of this.moving){p.target=0;p.returning=true}
      }
      const goal=main.target!,from=main.q,dir=Math.sign(goal-from),duration=this.duration(dir>0)
      const end=Math.abs(goal-from)<=left/duration+epsilon?goal:from+dir*left/duration
      let hit=dir<0&&this.protected()||'',q=hit?from:end
      for(const p of this.moving){
        const safe=bank.safe(p,from,q)
        if(safe.hit){hit=safe.hit;q=safe.q}
      }
      if(hit&&dir<0&&this.powered){
        // Never move into the obstacle. Reverse from the last committed
        // position, and subject the return to the same sweeps.
        this.stop(hit);this.start(1,true);this.publish('reversed',hit)
        if(main.target===null)return
        continue
      }
      if(q!==from){
        if(bank.drive&&this.moving.some(p=>!bank.drive!(p,q))){
          this.stop('solver');this.brake=true;this.publish('blocked','solver');return
        }
        for(const p of this.moving){p.q=q;p.speed=dir/duration}
        if(!main.sounding){bank.cue(main,'motion');main.sounding=true}
        if(this.garage){
          const points=main.m.guide!.points,bend=this.options.stock==='rolling'?height:tangent
          const a=points(from),b=points(q)
          for(let i=1;i<a.length;i++)if((a[i][0]<bend)!==(b[i][0]<bend))bank.cue(main,'joint')
        }
        left-=Math.abs(q-from)*duration
      }
      // The actor pulling the door can step back more slowly than the
      // swinging tip. Wait at the last safe position for the next step.
      if(hit==='player'&&dir>0&&this.retreat){
        if(q!==from)this.publish('changed')
        return
      }
      if(hit){
        this.stop(hit);this.brake=this.garage||dir>0
        this.publish('blocked',hit);return
      }
      if(q!==goal){this.publish('changed');return}
      this.stop()
      if(q===0){
        for(const p of this.moving)p.locked=this.pendingLock||p.breached&&p.locked
        this.pendingLock=false;bank.cue(main,Math.abs(main.m.pivot[0]*2*main.m.arc)/duration>=2.5?'slam':'click')
      }else if(!this.garage)for(const p of this.moving)p.hold=this.hold
      this.publish(q?'stopped':'seated')
      if(q!==1)return
    }
  }
}
