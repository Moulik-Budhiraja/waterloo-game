import type {Conditions} from './forces.ts'
import {Swing} from './stroke.ts'
import type {Event} from '../physics-and-ragdoll/service.ts'
import {Matrix3,Quaternion as Q,Vector3 as V} from 'three'
import {angular,freeze,dt,compare} from '../physics-and-ragdoll/body.ts'
import {vec,rotation,rotateTensor} from '../physics-and-ragdoll/shapes.ts'
import type {Handle,PhysicsService,State,Vec} from '../physics-and-ragdoll/service.ts'
import {masks,playLayer,stopLayer,smoothWeight,type Layer} from '../character-animation/layers.ts'
import {aimFrame,fit,grip,launch,plan,type Request} from './motion.ts'
import type {Profile} from './profiles.ts'

type Item={name:string,p:Profile,current:Handle,hold:(state:State)=>boolean,holder?:string}
type Track={swing?:Swing,r:Request,item:Item,layer:Layer,start:number,previous:State,free:boolean,held:boolean,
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
  private dropped=new Map<Handle,()=>void>()
  private environment:(state:State)=>Conditions
  constructor(service:PhysicsService,lookup:(h:Handle)=>Item|undefined,environment:(state:State)=>Conditions){
    this.environment=environment
    this.physics=service;this.lookup=lookup
  }
  on(fn:(e:Notice)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
  private emit(r:Request,kind:string,data:object={}){
    const event=freeze({kind,time:this.physics.tick*dt,serial:r.serial,actor:r.actor,object:r.object,...data})
    for(const fn of this.listeners)fn(event)
  }
  retire(h:Handle){
    for(const x of this.active.values())if(x.r.object===h)this.end(x,'release')
    for(const key of this.receipts.keys())if(key.startsWith(h.generation+'/'))this.receipts.delete(key)
  }
  has(h:Handle,serial:string){return this.receipts.has(h.generation+'/'+serial)}
  act(r:Request){
    const key=r.object.generation+'/'+r.serial
    const old=this.receipts.get(key)
    if(old)return old
    const result=this.begin(r)
    this.receipts.set(key,result)
    return result
  }
  private begin(r:Request):Receipt{
    const item=this.lookup(r.object),b=item&&this.physics.read(item.current),h=r.body
    if(!item||!b||!r.serial||r.motion==='catch'&&!r.patch||!r.actor||r.revision!==b.revision||!r.allowed()||h.controlled||h.released||
      !h.bones['Hand'+r.side]||!h.bones['Fore'+r.side])return fail('unavailable')
    const conf=plan(item.p,r.motion)
    const strike=conf?.hit!==undefined,serve=r.motion==='serve'
    const free=b.mode==='awake'||b.mode==='sleeping'
    const held=b.mode==='held'&&(!item.holder||item.holder===r.actor)
    if(!conf||!(conf.receive||strike&&!serve?free:held))return fail('invalid possession')
    if(serve&&!((r.heightRatio??1)>=.5&&(r.heightRatio??1)<=2))return fail('height')
    const prior=this.active.get(r.actor)
    if(prior&&!(prior.held&&prior.item===item&&!conf.receive))return fail('busy')
    if(!conf.receive&&[...this.active.values()].some(x=>x.item===item&&!x.free&&x!==prior))return fail('reserved')
    try{launch(item.p,r.motion,r.aim())}catch{return fail('invalid aim')}
    if(prior)this.end(prior)
    const pose:Record<string,Q>={}
    const start=this.physics.tick*dt
    const result=playLayer(h,{token:r.serial,kind:'held',mask:strike||r.motion==='stone'||conf.long?masks.full:conf.two?masks.upper:masks[r.side],
      start,rate:1,clip:{duration:1e9,sample:()=>pose}})
    if(!result.accepted)return fail(result.refusal)
    const x:Track={r,item,start,previous:b,free:false,held:false,layer:result.layer,pose,velocity:b.velocity,spin:b.spin}
    if(strike){
      x.free=!serve
      try{
        x.swing=new Swing(r,this.physics)
        if(x.swing.skin){
          const pair=this.physics.surface(item.name,'flesh',{friction:.45,restitution:r.motion==='kick'?.5:.35})
          if(!pair.ok)throw Error(pair.reason)
          x.swing.untag=pair.remove
        }
        x.swing.sample(0,b,pose)
      }catch(e){this.end(x);return fail(String(e))}
    }
    this.active.set(r.actor,x)
    if(!conf.receive&&!x.free)item.holder=r.actor
    this.emit(r,'started',x.swing?{tool:x.swing.handle,level:b.level}:{})
    if(r.motion==='drop'&&!this.release(x,b,true)){
      this.cancel(r.serial,'refused')
      return fail('refused')
    }
    return Object.freeze({ok:true,token:r.serial})
  }
  private end(x:Track,cause='finished'){
    x.swing?.dispose()
    stopLayer(x.layer,cause,this.physics.tick*dt)
    this.active.delete(x.r.actor)
  }
  private release(x:Track,b:State,drop=false){
    const {r,item}=x
    const {velocity,spin}=drop?x:r.motion==='serve'?launch(item.p,'toss',{...r.aim(),speed:2*(1.07375*(r.heightRatio??1)+1.22625),spin:[0,0,0]}):launch(item.p,r.motion,r.aim())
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
    if(cause==='takeover'||x.r.body.controlled){
      const drop=x.swing?.drop(this.environment)
      if(drop){
        this.dropped.set(drop.handle,drop.clear)
        this.emit(x.r,'toolReleased',{tool:drop.handle,transaction:drop.transaction})
        x.swing=undefined
      }
    }
    this.end(x,cause==='takeover'?'physical':cause)
    this.emit(x.r,'cancelled',{cause})
    return true
  }
  private sample(x:Track,t:number,b:State,drive:boolean){
    const {item,pose}=x
    const r:Request=x.r.motion==='serve'?{...x.r,side:x.r.side==='R'?'L':'R'}:x.r
    const {p}=item,a=r.aim(),{receive,long,two,release}=plan(p,r.motion)!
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
    const ignore=[item.current,...(x.swing?.handle?[x.swing.handle]:[])]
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
      if(x.free&&!x.swing||!x.held&&plan(item.p,r.motion)!.receive&&t>.3+1e-9)continue
      if(r.body.controlled||r.body.released||x.layer.ended||!r.allowed()){this.cancel(r.serial,'lost');continue}
      try{
        if(!x.free&&!this.sample(x,Math.min(t,plan(item.p,r.motion)!.release),b,true)){this.cancel(r.serial,'fit');continue}
        if(x.swing)this.emit(r,'swing',x.swing.sample(Math.min(t,plan(item.p,r.motion)!.end),b,x.pose))
      }catch(e){this.cancel(r.serial,String(e))}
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
      const {receive,release,end,hit}=plan(item.p,r.motion)!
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
      if(x.swing&&hit!==undefined){
        // Impact notifications for this solve arrive after afterStep. Give
        // the inclusive endpoint one publication cycle before expiring.
        if(!x.swing.expired&&t>hit+.05+1e-9){
          x.swing.expired=true
          if(!x.swing.hit)this.emit(r,'miss',{time:x.start+hit+.05})
        }
      }else if(x.free||receive&&t>.3){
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
  impact(e:Event){
    for(const {r,item,swing,start} of this.active.values()){
      if(!swing?.handle)continue
      const index=e.a===swing.handle?0:e.b===swing.handle?1:-1
      if(index===-1||!e.point||!e.reaction)continue
      const age=e.time-start,hit=plan(item.p,r.motion)!.hit!
      if(!swing.hit&&!swing.expired&&(index?e.a:e.b)===item.current&&Math.abs(age-hit)<=.05+1e-9&&
        e.materials?.[index]!=='shaft'&&(e.closing??0)>0){
        swing.hit=true
        this.emit(r,'hit',{...e,kind:'hit',tool:swing.handle,spin:this.physics.read(item.current)?.spin})
      }
      r.reaction(e.reaction[index],[0,0,0],e.point)
    }
  }
  removed(h:Handle){
    const clear=this.dropped.get(h)
    if(clear){this.dropped.delete(h);clear()}
  }
  dispose(){
    for(const h of this.dropped.keys())this.removed(h)
    for(const x of this.active.values())this.end(x,'release')
    this.listeners.clear();this.receipts.clear()
  }
}
