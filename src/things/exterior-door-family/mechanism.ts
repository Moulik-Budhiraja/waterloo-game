import {canonical} from '../door-handling/district.ts'
import {validDamage,type History,type Damage,type Work} from './damage.ts'
import type {Mark} from './parts.ts'
import {Operator,type Remote} from './operator.ts'
import {gap,matrix,point,id,type Assembly,type Member,type Options} from './fit.ts'
import type {Command,Receipt} from '../door-handling/providers.ts'
import type {Volume} from '../door-handling/hinge.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'

type Variant=Pick<Options,'stock'|'paint'|'panels'|'hand'|'storm'>
function validVariant(v:Variant|undefined){
  return v===undefined||!!v&&['wood','steel','french','patio','lobby','sensor','shop','sectional','rolling','service'].includes(v.stock)&&
    [1,-1].includes(v.hand)&&[2,4,6].includes(v.panels)&&[0,1,2,3,4].includes(v.paint)&&typeof v.storm==='boolean'
}
export type Saved={variant?:Variant,key:string,q:number,locked:boolean,revision:number,hold:number,returning:boolean,coupled?:boolean,reverse?:number,brake?:boolean,pendingLock?:boolean,damage?:History,breached?:boolean}
export function accepts(value:unknown):value is Saved[]{
  return Array.isArray(value)&&new Set(value.map(s=>s?.key)).size===value.length&&value.every(s=>
    s&&canonical(s.key)&&validVariant(s.variant)&&validDamage(s.damage,s.key)&&Number.isFinite(s.q)&&s.q>=0&&s.q<=1&&
    Number.isSafeInteger(s.revision)&&s.revision>=1&&typeof s.locked==='boolean'&&(!s.q||!s.locked||s.breached===true)&&
    typeof s.returning==='boolean'&&Number.isFinite(s.hold)&&s.hold>=0&&s.hold<=5&&
    (s.reverse===undefined||s.reverse===0||s.reverse===1)&&[s.brake,s.coupled,s.pendingLock,s.breached].every(v=>v===undefined||typeof v==='boolean'))
}
export type Cue='impact'|'shatter'|'torn'|'slam'|'button'|'joint'|'latch'|'motion'|'stop'|'click'|'slap'|'rattle'|'lock'|'unlock'
export type Pose=ReturnType<typeof state>
export type Change={event:string,key:string,revision:number,q:number,actor:string,time:number,reason:string,incident?:string,parts?:string[]}
type Result={status:string,revision:number,reason:string}
function state(m:Member){
  return {m:{...m},missing:new Set<string>(),marks:new Map<string,Mark>(),jammed:false,detached:false,breached:false,
    mass:m.mass,speed:0,q:0,revision:1,target:null as number|null,locked:m.locked,hold:0,returning:false,
    coupled:true,reverse:1,brake:false,pendingLock:false,held:'',actor:'',blocked:'',sounding:false,twitch:0}
}
export class Mechanism {
  damage?:Damage
  operator?:Operator
  assembly:Assembly
  generation:number
  leaves:Pose[]
  time=0
  occupants:()=>Volume[]=()=>[]
  cast?:(p:Pose,from:number,to:number)=>string|undefined
  drive?:(p:Pose,q:number)=>boolean
  cue:(p:Pose,c:Cue,part?:string,at?:import('./fit.ts').Vec,actor?:string)=>void=()=>{}
  changed:()=>void=()=>{}
  listener:(event:Change)=>void=()=>{}
  private listeners=new Map<()=>void,string>()
  private receipts=new Map<string,{signature:string,result:Result}>()
  private dispatching=false
  private pending:(()=>unknown)[]=[]
  private suspended=0
  private disposed=false
  constructor(a:Assembly,generation:number,saved:Saved[]=[]){
    this.assembly=a;this.generation=generation
    this.leaves=a.members.map(m=>{
      const p=state(m),prior=saved.find(s=>s.key===m.key)
      if(prior){
        const {revision,q,hold,locked,returning}=prior
        Object.assign(p,{revision,q,hold,locked,returning,breached:prior.breached??false,coupled:prior.coupled??true,
          reverse:prior.reverse??(q?0:1),brake:prior.brake??false,pendingLock:prior.pendingLock??false})
        if(returning&&m.name==='storm')p.target=0
      }
      return p
    })
    if(a.options.publicDoor)this.operator=new Operator(this)
  }
  get frame(){return this.assembly.cut.frame}
  get bound(){return this.suspended>0}
  find(key:string){return this.leaves.find(p=>p.m.key===key)}
  named(name:string){return this.leaves.find(p=>p.m.name===name)}
  save():Saved[]{return this.leaves.flatMap(p=>{
    const {m,q,revision,locked,hold,returning,coupled,reverse,brake,pendingLock,breached}=p
    const damage=this.damage?.history(p)
    const {stock,paint,panels,hand,storm}=this.assembly.options
    const variant=m.name==='main'&&this.leaves.some(item=>item.revision>1)?{stock,paint,panels,hand,storm}:undefined
    if(revision===1&&!damage&&!variant)return []
    return [{...variant?{variant}:{},key:m.key,q,revision,locked,hold,returning,...breached?{breached}:{},...damage?{damage}:{},
      ...pendingLock?{pendingLock}:{},...this.operator?{coupled,reverse,brake}:{}}]
  })}
  read(key:string){
    const p=this.find(key)
    if(!p||this.disposed)return
    const {q,revision,locked,m,held,target,blocked,hold}=p
    const {floor,route,source,confidence,level}=this.assembly.cut
    const {options}=this.assembly,pose=matrix(this.frame,m,q),yaw=this.frame.yaw+m.arc*q
    const width=options.patio?1.72:options.width
    return freeze({key,generation:this.generation,revision,q,locked,power:this.operator?.power??true,coupled:p.coupled,brake:p.brake,pendingLock:p.pendingLock,
      clearance:this.operator?.clearance,owner:id,held,target,hold,blocked,
      frame:{...this.frame},floor,route,source,confidence,mass:p.mass,jammed:p.jammed||!!this.operator?.jammed,
      breached:p.breached,detached:p.detached,damage:this.damage?.snapshot(p)??[],
      hand:m.hand,pivot:[...m.pivot],arc:m.arc,travel:m.track,
      portal:options.key,leaf:m.name,level,stock:options.stock,soundOwner:id,
      jambs:[-width/2,width/2],threshold:[this.frame.y,this.frame.y+(options.patio?1.94:options.height)],
      limits:[0,1],axis:m.track?[Math.cos(yaw)*m.hand,0,-Math.sin(yaw)*m.hand]:[0,1,0],
      matrix:pose.toArray(),parts:this.parts(key),shapes:structuredClone(m.boxes),
      sockets:this.sockets(p).map(({socket:s,carrier})=>{
        const yaw=this.frame.yaw+carrier.m.arc*carrier.q
        const side=Math.sign(s.center[2])||m.hand
        const normal=s.id==='release'?[side*Math.cos(yaw),0,-side*Math.sin(yaw)]:[side*Math.sin(yaw),0,side*Math.cos(yaw)]
        return {...s,center:point(this.frame,carrier.m,carrier.q,s.center).toArray(),normal}
      })})
  }
  sockets(p:Pose){
    if(p.detached)return []
    const hosts=p===this.operator?.main?[p,this.named('surround')!]:[p]
    return hosts.flatMap(carrier=>carrier.m.sockets.map(socket=>{
      if(socket.part==='handle'&&this.operator){
        const {drop}=this.operator.cord()
        drop.z-=.015
        return {socket:{...socket,center:drop.toArray()},carrier}
      }
      return {socket,carrier}
    }))
  }
  parts(key:string){
    const p=this.find(key)
    const attachedParts=(q:Pose)=>q.m.pieces.filter(v=>!q.missing.has(v.name)).map(v=>v.name)
    const parts=p?attachedParts(p):[]
    if(p&&p===this.operator?.main)parts.push(...attachedParts(this.named('surround')!))
    // DoorHandling retains the permanent mount while the leaf is absent.
    if(p?.detached&&!parts.length)parts.push(...attachedParts(this.named('surround')!).map(name=>'surround/'+name))
    if(p?.detached&&!parts.length&&this.assembly.cut.legacy)parts.push('host-mount')
    return Object.freeze(parts)
  }
  subscribe(key:string,fn:()=>void){
    this.listeners.set(fn,key)
    return ()=>{this.listeners.delete(fn)}
  }
  suspendFallback(key:string){
    if(!this.find(key))throw Error('Missing physical owner')
    this.suspended++
    let live=true
    return ()=>{if(live){live=false;this.suspended--}}
  }
  emit(p:Pose,event:string,reason='',details?:Pick<Change,'actor'|'parts'|'incident'>){
    this.dispatching=true
    try{
      const note={event,key:p.m.key,revision:p.revision,q:p.q,actor:p.actor,time:this.time,reason,...details}
      for(const [fn,key] of this.listeners)if(!key||p.m.key===key)try{fn()}catch{/* independent observers */}
      this.listener(Object.freeze(note))
    }finally{this.dispatching=false}
  }
  pin(p:Pose,q:number){
    if(!this.leaves.includes(p)||!(q>=0&&q<=1))throw Error('Invalid pose')
    const group=this.operator?.moving??[p]
    for(const item of group){item.q=q;item.target=null;item.revision++;this.quiet(item)}
    if(this.operator)this.changed()
    for(const item of group)this.emit(item,'changed')
  }
  aperture(key:string,body:Volume){
    return !!this.find(key)&&this.leaves.every(p=>gap(body,this.frame,p.m,p.q)>0)
  }
  // Bound tip speed, including the inside return and curved guide.
  safe(p:Pose,from:number,to:number){
    let end=to,hit=''
    const {m}=p,speed=m.guide?6:Math.abs(m.arc)*Math.max(1,Math.abs(m.pivot[0])*2+.03)||Math.abs(m.track)
    if(!speed||from===to)return {q:from,hit}
    for(const body of this.occupants()){
      let q=from
      for(let n=0;q!==end;n++){
        const d=gap(body,this.frame,m,q)
        // Someone up against the push bar does not stop it moving away.
        if(d<=.00001&&n<64){
          const next=q+Math.sign(end-q)*Math.min(.01,Math.abs(end-q))
          if(gap(body,this.frame,m,next)>d+.000001){q=next;continue}
        }
        if(d<=.00001||n===64){end=q;hit=body.id;break}
        q=Math.abs(end-q)<=d/speed?end:q+Math.sign(end-q)*d/speed
      }
    }
    if(this.cast){
      const steps=Math.ceil(Math.abs(end-from)/(m.guide?.004:.025))
      for(let n=0;n<steps;n++){
        const a=from+(end-from)*n/steps,b=from+(end-from)*(n+1)/steps
        const obstruction=this.cast(p,a,b)
        if(obstruction){end=a;hit=obstruction;break}
      }
    }
    return {q:end,hit}
  }
  sweep(key:string,from:number,to:number){
    const p=this.find(key)
    if(!p||!(from>=0&&from<=1&&to>=0&&to<=1))return 'invalid sweep'
    return this.safe(p,from,to).hit||undefined
  }
  quiet(p:Pose){p.speed=0;if(p.sounding){this.cue(p,'stop');p.sounding=false}}
  request(key:string,revision:number,actor:string,serial:number,intent:Command & {origin?:Remote}):Result{
    const p=this.find(key)
    const no=(reason:string)=>({status:'refused',revision:p?.revision??0,reason})
    if(!p||this.disposed||intent.generation!==this.generation||!actor||!Number.isSafeInteger(serial)||serial<=0)return no('stale generation')
    const ref=JSON.stringify([key,actor,serial,intent.phase]),signature=JSON.stringify([revision,intent])
    const prior=this.receipts.get(ref)
    if(prior)return prior.signature===signature?prior.result:no('serial conflict')
    if(this.dispatching){
      this.pending.push(()=>this.request(key,revision,actor,serial,intent))
      return {status:'queued',revision,reason:''}
    }
    if(revision!==p.revision||!p.m.mass||!this.parts(key).includes(intent.part)||![-1,1].includes(intent.side))return no('stale or missing')
    if(intent.target!==undefined&&!(intent.target>=0&&intent.target<=1))return no('invalid target')
    const finish=(status:string,reason='')=>{
      const result=Object.freeze({status,reason,revision:p.revision})
      this.receipts.set(ref,{signature,result})
      if(this.receipts.size>512)this.receipts.delete(this.receipts.keys().next().value!)
      return result
    }
    if(p.detached||p.jammed&&intent.phase!=='release'||this.damage?.disabled(p,intent.part))return finish('refused','jammed')
    if(this.operator){
      if(intent.part==='receiver'&&(!intent.origin||!this.operator.remote(actor,intent.origin)))return finish('refused','unpaired or out of range')
      const reason=this.operator.command(p,actor,intent)
      return finish(reason?'refused':intent.phase==='release'?'released':'committed',reason)
    }
    const deny=(reason:string,rattle=false)=>{
      if(rattle){p.twitch=.12;this.cue(p,'rattle')}
      this.emit(p,'refusal',reason)
      return finish('refused',reason)
    }
    const {phase,part,side}=intent,main=this.named('main')!,passive=this.named('passive'),storm=this.named('storm')
    if(!['contact','hold','drive','release','resident'].includes(phase)||p.held&&p.held!==actor)return deny('unavailable')
    const control=part==='bolt'||part==='hook'||part==='edge'
    if(!p.m.sockets.some(s=>s.part===part&&s.id!=='release'&&Math.sign(s.center[2])===side)||
      control&&phase!=='contact'&&phase!=='resident')return deny('invalid control')
    if(phase==='release'){
      if(!p.held&&p!==storm)return deny('not held')
      p.held='';p.target=null;this.quiet(p);p.hold=p===storm?2:0
      p.returning=false;p.revision++;this.emit(p,'released')
      return finish('released')
    }
    if(side>0&&p===main&&storm&&!storm.detached&&storm.q<.5||side<0&&p===storm&&!main.detached&&main.q<.5)return deny('outer cover')
    if(p===passive&&!main.detached&&(main.q<.999999||main.target!==null&&main.target<1))return deny('meeting edge')
    p.actor=actor
    if(phase==='contact'||phase==='resident')this.emit(p,'contact')
    if(control){
      if(p.breached||p.q||p.target!==null||part!=='edge'&&side>0&&!this.assembly.cut.authorize?.(actor,side))return deny('locked',true)
      p.locked=!p.locked
      this.cue(p,p.locked?'lock':'unlock')
    }else{
      if(p.locked&&!p.breached&&(p===passive||side>0))return deny('locked',true)
      if(p===main&&passive&&!passive.detached&&(passive.q>0||passive.target)&&(intent.target??(p.q>=.5?0:1))<p.q)return deny('meeting edge')
      if(!p.breached)p.locked=false
      p.held=phase==='hold'?actor:''
      p.target=phase==='hold'?null:intent.target??(p.q>=.5?0:1)
      p.blocked='';p.returning=false;p.hold=0
      if(!p.q&&p.target&&!p.breached)this.cue(p,'latch')
    }
    p.revision++
    this.emit(p,phase==='hold'?'held':'commit')
    return finish('committed')
  }
  apply(key:string,revision:number,receipt:Receipt|Work):Result{
    if(this.dispatching){
      this.pending.push(()=>this.apply(key,revision,receipt))
      return {status:'queued',revision,reason:''}
    }
    if(this.damage&&!this.disposed)return this.damage.apply(key,revision,receipt)
    return {status:'refused',reason:'missing damage owner',revision:this.find(key)?.revision??0}
  }
  advance(seconds:number){
    if(!Number.isFinite(seconds)||seconds<0)throw Error('Bad interval')
    if(this.disposed||!seconds)return
    for(const fn of this.pending.splice(0))fn()
    this.time+=seconds
    if(this.operator)return this.operator.advance(seconds)
    let dirty=false
    for(const p of this.leaves){
      if(!p.m.mass||p.detached||p.jammed)continue
      let remaining=seconds
      if(p.twitch){p.twitch=Math.max(0,p.twitch-seconds);dirty=true}
      const storm=p.m.name==='storm'
      if(storm&&!p.missing.has('closer')&&p.q&&!p.held&&p.target===null){
        if(p.blocked){
          if(this.safe(p,p.q,0).hit)continue
          p.blocked='';p.hold=2;p.revision++;this.emit(p,'cleared')
        }
        const elapsed=Math.min(remaining,p.hold)
        remaining-=elapsed;p.hold-=elapsed
        if(p.hold>1e-9||remaining<1e-10)continue
        p.target=0;p.returning=true
      }
      if(p.target===null)continue
      const direction=Math.sign(p.target-p.q)
      const duration=p.m.track?.84:direction>0?.48:storm?1.20:.64
      const end=Math.abs(p.target-p.q)<=remaining/duration+1e-10?p.target:p.q+direction*remaining/duration
      const {q,hit}=this.safe(p,p.q,end)
      if(q!==p.q){
        if(this.drive&&!this.drive(p,q)){p.target=null;p.blocked='solver';this.quiet(p);p.revision++;this.emit(p,'blocked','solver');continue}
        p.speed=direction/duration;p.q=q;dirty=true;p.revision++
        if(!p.sounding){this.cue(p,'motion');p.sounding=true}
      }
      if(hit||p.q===p.target){
        this.quiet(p)
        p.blocked=hit;p.target=null;p.returning=false
        if(hit){p.revision++;this.emit(p,'blocked',hit)}
        else if(!p.q){
          if(p.pendingLock&&!p.breached){p.locked=true;p.pendingLock=false}
          this.cue(p,storm?'slap':Math.abs(2*p.m.pivot[0]*p.m.arc)/duration>=2.5?'slam':'click');this.emit(p,'seated')
        }
        else{if(storm)p.hold=2;this.emit(p,'stopped')}
      }else this.emit(p,'changed')
    }
    if(dirty)this.changed()
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    for(const p of this.leaves)this.quiet(p)
    this.damage?.dispose();this.pending=[];this.listeners.clear();this.receipts.clear()
  }
}
