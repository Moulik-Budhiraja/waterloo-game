import {Matrix3,Quaternion as Q,Vector3 as V} from 'three'
import {angular,freeze,dt,compare} from '../physics-and-ragdoll/body.ts'
import {vec,rotation,rotateTensor} from '../physics-and-ragdoll/shapes.ts'
import type {Handle,PhysicsService,State,Vec} from '../physics-and-ragdoll/service.ts'
import {masks,playLayer,stopLayer,smoothWeight,type Layer} from '../character-animation/layers.ts'
import {aimFrame,fit,grip,launch,plan,type Request} from './motion.ts'
import type {Profile} from './profiles.ts'

type Item={p:Profile,current:Handle,hold:(state:State)=>boolean,holder?:string}
type Track={r:Request,item:Item,layer:Layer,start:number,previous:State,free:boolean,held:boolean,
  pose:Record<string,Q>,last?:V,relative?:Q,velocity:Vec,spin:Vec}
type Notice={kind:string,time:number,actor:string,object:Handle,serial:string,[key:string]:unknown}
const fail=(reason:string)=>Object.freeze({ok:false as const,reason})
type Receipt=ReturnType<typeof fail>|Readonly<{ok:true,token:string}>
export class Actions {
  private active=new Map<string,Track>()
  private receipts=new Map<string,Receipt>()
  private listeners=new Set<(e:Notice)=>void>()
  private physics:PhysicsService
  private lookup:(h:Handle)=>Item|undefined
  constructor(service:PhysicsService,lookup:(h:Handle)=>Item|undefined){
    this.physics=service;this.lookup=lookup
  }
  on(fn:(e:Notice)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
  private emit(r:Request,kind:string,data:object={}){
    const event=freeze({kind,time:this.physics.tick*dt,serial:r.serial,actor:r.actor,object:r.object,...data})
    for(const fn of this.listeners)fn(event)
  }
  act(r:Request){
    const old=this.receipts.get(r.serial)
    if(old)return old
    const result=this.begin(r)
    this.receipts.set(r.serial,result)
    return result
  }
  private begin(r:Request):Receipt{
    const item=this.lookup(r.object),b=item&&this.physics.read(item.current),h=r.body
    if(!item||!b||!r.serial||r.motion==='catch'&&!r.patch||!r.actor||r.revision!==b.revision||!r.allowed()||h.controlled||h.released||
      !h.bones['Hand'+r.side]||!h.bones['Fore'+r.side])return fail('unavailable')
    const conf=plan(item.p,r.motion)
    if(!conf||!(conf.receive?b.mode==='awake'||b.mode==='sleeping':b.mode==='held'&&(!item.holder||item.holder===r.actor)))return fail('invalid possession')
    const prior=this.active.get(r.actor)
    if(prior&&!(prior.held&&prior.item===item&&!conf.receive))return fail('busy')
    if(!conf.receive&&[...this.active.values()].some(x=>x.item===item&&!x.free&&x!==prior))return fail('reserved')
    try{launch(item.p,r.motion,r.aim())}catch{return fail('invalid aim')}
    if(prior)this.end(prior)
    const pose:Record<string,Q>={}
    const start=this.physics.tick*dt
    const result=playLayer(h,{token:r.serial,kind:'held',mask:r.motion==='stone'||conf.long?masks.full:conf.two?masks.upper:masks[r.side],
      start,rate:1,clip:{duration:1e9,sample:()=>pose}})
    if(!result.accepted)return fail(result.refusal)
    const x:Track={r,item,start,previous:b,free:false,held:false,layer:result.layer,pose,velocity:b.velocity,spin:b.spin}
    this.active.set(r.actor,x)
    if(!conf.receive)item.holder=r.actor
    this.emit(r,'started')
    if(r.motion==='drop'&&!this.release(x,b,true)){
      this.cancel(r.serial,'refused')
      return fail('refused')
    }
    return Object.freeze({ok:true,token:r.serial})
  }
  private end(x:Track,cause='finished'){
    stopLayer(x.layer,cause,this.physics.tick*dt)
    this.active.delete(x.r.actor)
  }
  private release(x:Track,b:State,drop=false){
    const {r,item}=x
    const {velocity,spin}=drop?x:launch(item.p,r.motion,r.aim())
    if(!r.commit('released'))return false
    const result=this.physics.release(item.current,{position:b.position,orientation:b.orientation,velocity,spin,transaction:r.serial})
    if(!result.ok){this.emit(r,'fault',{reason:result.reason});return false}
    item.holder=undefined;x.free=true
    this.react(x,b,velocity,spin)
    this.emit(r,'released',{velocity,spin,position:b.position,orientation:b.orientation,drop})
    return true
  }
  private react(x:Track,b:State,v:Vec,w:Vec){
    const impulse=vec(b.velocity).sub(vec(v)).multiplyScalar(b.mass)
    const angular=vec(b.spin).sub(vec(w)).applyMatrix3(rotateTensor(new Matrix3().fromArray(b.inertia),rotation(b.orientation)))
    x.r.reaction(impulse.toArray(),angular.toArray(),b.position)
  }
  cancel(token:string,cause='cancel'){
    const x=[...this.active.values()].find(a=>a.r.serial===token)
    if(!x)return false
    const b=this.physics.read(x.item.current)
    if(!x.free&&b?.mode==='held'&&x.item.holder===x.r.actor&&['takeover','lost'].includes(cause))this.release(x,b,true)
    this.end(x,cause==='takeover'?'physical':cause)
    this.emit(x.r,'cancelled',{cause})
    return true
  }
  private sample(x:Track,t:number,b:State,drive:boolean){
    const {r,item,pose}=x,{p}=item,a=r.aim(),{receive,long,two,release}=plan(p,r.motion)!
    const h=r.body,side=r.side
    const reaching=receive&&!x.held
    let {center,orientation}=grip(r,p,t,a)
    if(reaching){
      orientation=rotation(b.orientation)
      center=r.patch?r.patch().clone().addScaledVector(aimFrame(a).forward,two?0:p.radius):vec(b.position)
    }else if(x.held){
      const frame=aimFrame(a).q
      center=x.last!.clone().applyQuaternion(frame).add(h.bones['Arm'+side].getWorldPosition(new V()))
      orientation=frame.multiply(x.relative!)
    }
    const ignore=[item.current]
    const sweep=(from:V,to:V,radius:number)=>this.physics.sweep({kind:'sphere',radius},
      {position:from.toArray()},{position:to.toArray()},{ignore,sensors:false,actors:false,level:b.level})[0]?.fraction
    const hands=fit(r,p,t,a,center,orientation,sweep,reaching?smoothWeight(t/.2):1)
    for(const n of Object.keys(pose))delete pose[n]
    for(const hand of hands)for(const name of ['Arm','Fore','Hand']){
      const key=name+hand.side
      pose[key]=h.bones[key].quaternion.clone()
    }
    if(long){
      const lead=side==='L'?'R':'L',lift=smoothWeight(t/.4)*(1-smoothWeight((t-.4)/.6))
      pose['Thigh'+lead]=new Q().setFromAxisAngle(new V(1,0,0),lift*1.05)
      pose['Shin'+lead]=new Q().setFromAxisAngle(new V(1,0,0),-lift*1.18)
      pose.Chest=new Q().setFromAxisAngle(new V(0,1,0),(side==='R'?1:-1)*.26*(smoothWeight(t)-2*smoothWeight((t-1)/.26)))
    }
    const target=center.clone().add(vec(b.center).applyQuaternion(orientation))
    this.emit(r,'sample',{age:t,hands,position:b.position,velocity:b.velocity,target:target.toArray()})
    if(hands.some(f=>f.status!=='fit'&&(t>=.2-1e-9||!reaching||f.status==='blocked')))return
    if(drive&&!reaching){
      const radius=p.kind==='stone'?.055:p.radius
      if(sweep(vec(b.position),target,radius)!==undefined)return
      this.physics.drive(item.current,b,{position:target.toArray(),orientation:orientation.toArray()},(this.physics.tick+1)*dt)
      x.spin=angular(rotation(b.orientation),orientation,dt).toArray()
      x.velocity=target.clone().sub(vec(b.position)).multiplyScalar(120).toArray()
    }
    return target
  }
  prepare(){
    for(const x of [...this.active.values()]){
      const {r,item}=x,b=this.physics.read(item.current)
      if(!b||this.physics.location(item.current)?.suspended)continue
      const t=(this.physics.tick+1)*dt-x.start
      if(x.free||!x.held&&plan(item.p,r.motion)!.receive&&t>.3+1e-9)continue
      if(r.body.controlled||r.body.released||x.layer.ended||!r.allowed()){this.cancel(r.serial,'lost');continue}
      try{
        if(!this.sample(x,Math.min(t,plan(item.p,r.motion)!.release),b,true))this.cancel(r.serial,'fit')
      }catch{this.cancel(r.serial,'invalid')}
    }
  }
  finish(){
    const candidates:{x:Track,b:State,fraction:number}[]=[]
    for(const x of [...this.active.values()]){
      const {r,item}=x,b=this.physics.read(item.current),t=this.physics.tick*dt-x.start
      if(!b){this.cancel(r.serial,'stale');continue}
      if(this.physics.location(item.current)?.suspended){x.start+=dt;continue}
      const cause=r.interrupt?.(t)
      if(cause||!r.allowed()||r.body.controlled){this.cancel(r.serial,cause??'lost');continue}
      const {receive,release,end}=plan(item.p,r.motion)!
      if(x.held)continue
      if(receive){
        if(t>=.2-1e-9&&t<=.3+1e-9){
          const target=this.sample(x,t,b,false)
          if(target){
            const before=vec(x.previous.position).sub(target),delta=vec(b.position).sub(vec(x.previous.position))
            const fraction=delta.lengthSq()?Math.max(0,Math.min(1,-before.dot(delta)/delta.lengthSq())):1
            const rel=vec(b.velocity).sub(vec(r.aim().velocity))
            if(t-dt+fraction*dt>=.2-1e-9&&before.addScaledVector(delta,fraction).length()<=.005&&
              rel.length()<=15&&(r.motion==='pickup'?rel.length()<.01:rel.dot(aimFrame(r.aim()).forward)<0))
              candidates.push({x,b,fraction})
          }
        }
        x.previous=b
        if(Math.abs(t-.3)<1e-9&&!candidates.some(c=>c.x===x))this.emit(r,'miss')
      }else if(!x.free&&t>=release-1e-9){
        if(!this.release(x,b)){this.cancel(r.serial,'refused');continue}
      }
      if(x.free||receive&&t>.3){
        x.layer.weight=1-smoothWeight((t-(receive?.3:release))/(end-(receive?.3:release)))
        x.layer.envelope=()=>x.layer.weight
      }
      if(t>=end-1e-9){this.end(x);this.emit(r,'finished')}
    }
    for(const {x,b} of candidates.sort((a,b)=>a.fraction-b.fraction||compare(a.x.r.actor,b.x.r.actor))){
      const {item,r}=x
      if(item.holder||!r.commit('held')||!item.hold(b))continue
      x.held=true;item.holder=r.actor
      const inverse=aimFrame(r.aim()).q.invert()
      x.last=vec(b.position).sub(vec(b.center).applyQuaternion(rotation(b.orientation)))
        .sub(r.body.bones['Arm'+r.side].getWorldPosition(new V())).applyQuaternion(inverse)
      x.relative=inverse.multiply(rotation(b.orientation))
      this.react(x,b,r.aim().velocity??[0,0,0],[0,0,0])
      this.emit(r,'ownership');this.emit(r,'held')
      for(const other of [...this.active.values()])if(other!==x&&other.item===item&&!other.free)this.cancel(other.r.serial,'claimed')
    }
  }
  dispose(){
    for(const x of this.active.values())this.end(x,'release')
    this.listeners.clear();this.receipts.clear()
  }
}
