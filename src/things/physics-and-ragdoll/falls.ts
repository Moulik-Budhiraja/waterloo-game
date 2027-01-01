import {Box3,Quaternion as Q,Vector3 as V} from 'three'
import type {Person} from '../../people.ts'
import type {Resident} from '../../crowd.ts'
import type {Input} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import {readSocket,sampleBody,subscribeBody,type Body as Binding,type Pose} from '../character-animation/rig.ts'
import {acceptPhysics,requestPhysics,supplyPhysics,recover,returnBody,type Frame,type Token} from '../character-animation/transfer.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {Anatomy,frame} from './anatomy.ts'
import {Body,accepts,angular,dt,freeze,type Handle,type Support} from './body.ts'
import {at,manifold,pair,sweepTime} from './collision.ts'
import type {Solver} from './solver.ts'
import type {Space} from './space.ts'
import type {PhysicsService} from './service.ts'
import {approach,clear,findSite,ground,lowTrack,riseClear,riseTrack,type Site} from './rise.ts'
import {delta,vec,type Vec} from './shapes.ts'

type Phase='free'|'brace'|'low'|'expand'
type Actor={rig:Anatomy,person:Person,resident?:Resident,remove:()=>void,fall?:Fall}
type Owner={person:Person,resident?:Resident,mass:number}
type Fall={
  token:Token,time:number,phase:Phase,still:number,supported:number,elapsed:number,safe:V,
  staged?:{world:Pose,sample:Frame},
  reserve?:Body,low?:ReturnType<typeof lowTrack>,support?:Support,site?:Site,side?:'up'|'down',retry:number,protected:boolean,reason:string
}
export function offered(closing:number,mass:number,inverse:number,restitution:number){
  return Math.max(0,closing)*(closing<.5?1:1+restitution)/(1+mass*inverse)
}
export function settled(speed:number,spin:number){return speed<.35&&spin<1}
const driven=['solid','car','thrown']
export class Falls {
  private ctx:Context
  private service:PhysicsService
  private solver:Solver
  private space:Space
  private actors=new Map<string,Actor>()
  private serial=0
  private motion=new V()
  private transitions:(()=>void)[]=[]
  private bound=new WeakMap<Binding,Owner>()
  private sampled=new WeakMap<Binding,Pose>()
  constructor(ctx:Context,service:PhysicsService,space:Space,solver:Solver){
    this.ctx=ctx;this.service=service;this.space=space;this.solver=solver
    solver.contact=(p,s,m,joints)=>{
      if(p.a.rig&&p.a.rig===p.b.rig)return
      for(const body of [p.a,p.b]){
        if(!body.rig||body.mobile)continue
        const actor=this.actors.get(body.handle.id)
        if(!actor||actor.rig!==body.rig||actor.fall?.protected)continue
        const other=body===p.a?p.b:p.a
        const c=Math.max(...manifold(p,s).map(({point})=>
          delta(p.a.pointVelocity(point),p.b.pointVelocity(point)).dot(s.n)))
        if(offered(c,actor.rig.mass,other.im,m.restitution)<3.2&&!(actor.resident&&other.group==='car'&&c>=3.2))continue
        if(this.take(actor,'contact'))joints.push(...actor.rig.joints)
      }
    }
    // Incidents run first. A physical fall without an injury decision
    // still pauses the route, but does not create an injury or an incident.
    service.on('down',e=>{
      const r=this.resident(e.a),encounters=this.ctx.people.encounters
      if(!r)return
      const old=encounters.active.get(r.id)
      if(old){
        if(old.mode!=='down'){old.mode='down';old.until=0}
        old.crash=undefined
        return
      }
      const {id,x,y,z,a,route}=r
      encounters.active.set(id,{id,x,y,z,a,home:{x,y,z},route,mode:'down',speed:0,phase:0,hits:0,
        impact:this.ctx.player.elapsed,until:0,counter:0,swung:false,dog:false})
    })
    space.actors=box=>{
      const list:Body[]=[]
      for(const a of this.near([box],false))if(!this.space.bodies.has(a.rig.list[0].key))list.push(...a.rig.list)
      return list
    }
  }
  get player(){return this.actors.get('player')?.fall}
  get focus(){return this.player?this.actors.get('player')!.rig.root('Hips').y+.42:undefined}
  owns(id:number){return !!this.actors.get(String(id))?.fall}
  resident(h:Handle){
    const a=this.actors.get(h.id)
    if(a?.rig.list.some(b=>b.handle===h))return a.resident
  }
  private seated(r?:Resident){
    const {city,player}=this.ctx
    return r?!!r.seat||r.action==='seated':!!(city.drive.car||city.passage?.support||hosts.get(city)?.fleet?.moving||city.life.seat||city.state.data.custody||player.swimming)
  }
  private register(a:Actor){
    for(const b of a.rig.list)this.space.bodies.set(b.key,b)
  }
  private remove(a:Actor,announce=true){
    // Leaving broad-phase reach ends pairs but does not remove the actor
    // from the world. Do not publish fifteen spurious removals for a miss.
    for(const b of a.rig.list)if(this.space.bodies.get(b.key)===b)this.solver.retire(b,true,announce)
    a.remove()
    this.actors.delete(a.rig.id)
  }
  // Explicit bindings survive leaving broad-phase reach. An idle binding
  // carries no active solver entries or subscription between queries.
  bindRig(actor:Person|Binding,resident?:Resident,mass=75){
    const person='history' in actor?actor===this.ctx.avatar.body?this.ctx.avatar:resident?.actor?.person:actor
    if(!person||'history' in actor&&person.body!==actor||
      !resident&&person!==this.ctx.avatar||resident&&resident.actor?.person!==person)return
    const h=this.ensure(person,resident,mass)
    if(h)this.bound.set(h,{person,resident,mass})
    return h
  }
  read(handle:Handle){
    return this.actors.get(handle.id)?.rig.list.find(b=>b.handle===handle)?.snapshot()
  }
  private ensure(person:Person,resident?:Resident,mass=75){
    const h=person.body,id=resident?String(resident.id):'player'
    if(!h||h.released||!Number.isFinite(mass)||mass<=0||this.seated(resident))return
    const old=this.actors.get(id)
    if(old?.rig.h===h){old.resident=resident;return h}
    if(old?.fall)return
    if(h.controlled)return
    try{
      const pose=sampleBody(h,this.ctx.player.elapsed)
      const rig=new Anatomy(h,id,pose,mass)
      for(const b of rig.list)b.accepts=new Set(resident?driven:['car','solid'])
      if(old)this.remove(old)
      const remove=subscribeBody(h,e=>{
        if(e.type==='failed'&&e.cause==='resync')h.restore?.()
      })
      this.actors.set(id,{person,rig,resident,remove})
      return h
    }catch(e){console.warn('Physical rig unavailable',id,e);return}
  }
  private *near(boxes:Box3[],update:boolean){
    const {people,player,avatar}=this.ctx
    const candidates=this.service.throws?.targets.residents??people.selected
    for(const r of [undefined,...candidates]){
      const person=r?r.actor?.person:avatar,at=r??player
      if(!person?.body||this.seated(r)||!boxes.some(b=>b.min.x<=at.x+1.1&&b.max.x>=at.x-1.1&&
        b.min.z<=at.z+1.1&&b.max.z>=at.z-1.1&&b.min.y<=at.y+2.25&&b.max.y>=at.y-.3))continue
      const h=this.ensure(person,r,this.bound.get(person.body)?.mass)
      if(!h)continue
      const a=this.actors.get(r?String(r.id):'player')!
      if(a.fall)continue
      if(update||this.sampled.get(h)!==h.history.at(-1)?.pose){
        const pose=sampleBody(h,player.elapsed),old=h.history[0],elapsed=player.elapsed-old.time
        a.rig.follow(pose,old.pose,elapsed)
        this.sampled.set(h,pose)
      }
      yield a
    }
  }
  // Register just the driven parts in swept reach. A ray can still query
  // any other posed actor synchronously without enrolling the whole crowd.
  prepare(seconds:number){
    const boxes:Box3[]=[]
    for(const b of this.space.bodies.values())if(!b.suspended&&b.moving&&b.group!=='actor'&&b.mode!=='sensor'){
      for(const l of b.lobes)boxes.push(b.swept(l,seconds).expandByScalar(.15+seconds*6))
    }
    const keep=new Set<Actor>()
    if(boxes.length)for(const a of this.near(boxes,true)){
      this.register(a);keep.add(a)
    }
    for(const a of this.actors.values()){
      const h=a.rig.h
      if(a.fall){
        if(h.released||!h.controlled||this.seated(a.resident)){
          h.dropPhysics?.();this.remove(a)
        }
      }else if(!keep.has(a))this.remove(a,false)
    }
  }
  private actor(h:Binding){
    if(h.released)return
    for(const a of this.actors.values())if(a.rig.h===h)return a
    const owner=this.bound.get(h)
    if(!owner||owner.person.body!==h)return
    const {resident:r,person,mass}=owner
    if(r&&(!r.actor||r.actor.id!==undefined&&r.actor.id!==r.id))return
    if(this.ensure(person,r,mass))return this.actors.get(r?String(r.id):'player')
  }
  pose(h:Binding){
    const a=this.actor(h)
    if(!a)return null
    const {fall:f,rig}=a
    const plants=[]
    if(f?.phase==='brace'&&f.site){
      for(const name of ['palmL','palmR','ballL','ballR']){
        const at=readSocket(h,name).position
        const offsets=name.startsWith('ball')?f.site.feet:f.site.palms
        const y=f.site.p.y+(offsets?.[name.endsWith('L')?0:1]??0)
        if(at&&Math.abs(at.y-y)<.025)plants.push({name,point:at.toArray(),support:f.site.support})
      }
    }
    return freeze({phase:f?.phase??'standing',side:f?.side,token:f?.token.id,supported:f?.supported,
      plants,planted:!!plants.length,clearance:!!f?.site&&f.phase!=='low',support:f?.support,
      remaining:f?.phase==='brace'?.95-f.elapsed:f?.phase==='expand'?.55-f.elapsed:undefined,
      joints:rig.joints.length,error:rig.drift,parts:rig.list.map(b=>b.snapshot())})
  }
  private take(a:Actor,reason:string,velocity?:V){
    const {rig,fall:old}=a,h=rig.h
    if(this.seated(a.resident)||old&&(old.phase==='free'||old.protected))return false
    const last=h.history.at(-1)
    if(!last)return false
    const p=this.ctx.player
    const token={id:'fall/'+rig.id+'/'+ ++this.serial}
    const sample=requestPhysics(h,token,last.time,velocity??(a.resident?new V():new V(p.vx,p.vy,p.vz)),new V(),!!velocity)
    if(!sample)return false
    if(!acceptPhysics(token,sample))return false
    rig.release(last.pose,sample.velocity)
    this.register(a)
    for(const j of rig.joints)this.space.joints.set(j.def.id,j)
    const safe=old?.safe??new V(p.x,p.y,p.z)
    const f:Fall=a.fall={safe,phase:'free',still:0,time:last.time,elapsed:0,token,supported:old?.supported??0,retry:0,protected:false,reason}
    if(!a.resident){
      this.motion.setScalar(0)
      // Publishing down cancels pending actions. Retain only physical
      // direction and sprint keys, so their eventual keyup still wins.
      const c=this.ctx.controls
      if(c.binding){
        const held=[...c.keys].filter(k=>/^(Key[WASD]|ShiftLeft|ShiftRight)$/.test(k))
        c.binding.update()
        for(const k of held)c.keys.add(k)
      }
      p.clearEdges()
      this.ctx.people.encounters.swing=undefined
      p.support=p.mantle=undefined
      p.speed=p.running=p.moving=p.land=0
    }
    const time=reason==='contact'?(this.solver.tick-1)*dt+this.solver.substep:this.solver.tick*dt
    this.transitions.push(()=>this.solver.emit(old?'interrupted':'down',rig.parts.Hips,
      {transaction:f.token.id,reason,point:rig.parts.Hips.p.toArray(),time}))
    return true
  }
  knockDown(h:Binding,impulse?:Vec,force=false,velocity?:V){
    const a=this.actor(h)
    if(!a||impulse&&(impulse.length!==3||!impulse.every(Number.isFinite))||!force&&(!impulse||Math.hypot(...impulse)<3.2*a.rig.mass))return false
    if(!a.fall||a.fall.phase!=='free'){
      if(!this.take(a,velocity?'landing':force?'decision':'impulse',velocity))return false
    }
    if(impulse){
      const b=a.rig.parts.Hips
      b.apply(vec(impulse),b.p)
      this.solver.command(b)
    }
    return true
  }
  playerDown(landing=false){
    const {player:p,avatar}=this.ctx
    if(this.player)return true
    const h=this.ensure(avatar)
    if(!h)return false
    if(!landing)sampleBody(h,p.elapsed)
    return this.knockDown(h,undefined,true,landing?new V(p.vx,p.vy,p.vz):undefined)
  }
  residentDown(r:Resident){
    if(this.owns(r.id))return true
    const h=r.actor&&this.ensure(r.actor.person,r)
    return !!h&&this.knockDown(h,undefined,true)
  }
  driveJoint(h:Binding,name:string,target:Q){
    const a=this.actor(h)
    const j=a?.rig.joints.find(j=>j.b.lobes[0].id===name)
    if(!j||a?.fall?.phase!=='free'||!Number.isFinite(target.lengthSq())||!target.lengthSq())return false
    j.target(target.clone().normalize());this.solver.wake(j.b)
    return true
  }
  input(input:Input,yaw:number){
    if(!this.player)return false
    const {right,forward,run}=input
    this.motion.set(right,0,-forward).applyAxisAngle(new V(0,1,0),yaw)
      .multiplyScalar(Math.min(this.ctx.player.pace,run?5.8:1.93)/Math.max(1,Math.hypot(right,forward)))
    input.jump=input.jumpHeld=false
    return true
  }
  private driven(a:Actor){
    for(const j of a.rig.joints)this.space.joints.delete(j.def.id)
    for(const b of a.rig.list){
      b.mode='driven';b.inertia();b.v.setScalar(0);b.w.setScalar(0)
      b.accepts=new Set(driven);b.support=undefined;b.acceleration.setScalar(0)
    }
  }
  private finish(a:Actor,f:Fall,site:Site){
    if(a.fall!==f)return
    const {player:p,people}=this.ctx
    const {x,y,z}=site.p
    if(a.resident){
      Object.assign(a.resident,{x,y,z,a:site.heading})
      const r=people.encounters.active.get(a.resident.id)
      if(r){
        Object.assign(r,{x,y,z,a:site.heading,mode:'return',hits:0,speed:0,recovering:true})
        r.crash=undefined
      }
    }else{
      Object.assign(p,{x,y,z,vx:site.velocity.x,vy:site.velocity.y,vz:site.velocity.z,heading:site.heading,grounded:true})
      if(f.phase==='expand'){
        p.vx+=this.motion.x;p.vz+=this.motion.z
        p.speed=this.motion.length()
        p.moving=Math.min(1,p.speed/1.28);p.running=Math.max(0,Math.min(1,(p.speed-2.3)/3.1))
      }
      p.clearEdges()
      if(people.encounters.outUntil>p.elapsed)people.encounters.outUntil=p.elapsed
      this.ctx.controls.input.jump=false
    }
    this.solver.emit('recovered',a.rig.parts.Hips,{transaction:f.token.id,point:site.p.toArray()})
    a.fall=undefined
    this.remove(a)
    if(!a.resident)this.ctx.controls.binding?.update()
  }
  private start(a:Actor,site:Site,side:'up'|'down',direction:number,expand=false){
    const f=a.fall!,h=a.rig.h,pose=h.history.at(-1)!.pose
    const sample=riseTrack(h,pose,side,direction),duration=expand?.55:.95,start=expand?h.history.at(-1)!.time:f.time
    if(!returnBody(f.token,{time:start,side,support:site.support.id,floor:true,clearance:true,duration,marked:true,
      track:frame(h,sample(site,duration,expand),start),
      sample:t=>frame(h,sample(site,t,expand),f.time),
      commit:()=>this.finish(a,f,site)}))return false
    this.driven(a)
    f.reserve=undefined;f.site=site;f.side=side;f.phase=expand?'expand':'brace';f.elapsed=0;f.low=undefined
    this.solver.emit('brace',a.rig.parts.Hips,{reason:expand?'expand':side,transaction:f.token.id,point:site.p.toArray()})
    return true
  }
  recover(h:Binding){
    const a=this.actor(h)
    if(!a?.fall||a.resident&&this.ctx.people.encounters.active.get(a.resident.id)?.fatal)return false
    a.fall.retry=0
    return true
  }
  private free(a:Actor,f:Fall){
    const {rig,resident}=a,h=rig.h,{Hips:hips,Spine:trunk}=rig.parts
    rig.align()
    // supplyPhysics validates and copies these matrices synchronously.
    // Reuse them only for this fall. Recovery tracks keep their own frames.
    const world=rig.solved(f.staged?.world)
    if(!f.staged){
      const columns:Frame['world']={}
      for(const name in world)columns[name]=world[name].elements
      f.staged={world,sample:{actor:h.id,generation:h.generation,time:f.time,world:columns}}
    }
    f.staged.sample.time=f.time
    supplyPhysics(f.token,f.staged.sample)
    if(!resident){
      const p=this.ctx.player,at=rig.root('Hips')
      if(p.acceptSwim(this.ctx.physics,at.x,at.y-.948,at.z,hips.v.x,hips.v.z)){
        h.dropPhysics?.()
        this.remove(a);a.fall=undefined
        this.ctx.people.encounters.outUntil=Math.min(this.ctx.people.encounters.outUntil,p.elapsed)
        this.ctx.controls.binding?.update()
        return
      }
    }
    const support=hips.support??trunk.support
    const any=support??rig.list.find(b=>b.support)?.support
    f.support=any
    if(any)f.supported+=dt
    const forced=!resident&&f.supported>=1.65-1e-9
    if(forced&&!f.protected){f.protected=true;f.retry=0}
    const r=resident&&this.ctx.people.encounters.active.get(resident.id)
    // A passive body can rest on its limbs. A rising actor still needs
    // the original chest or pelvis contact before starting the return.
    const base=r?.fatal?any:support
    f.still=base&&settled(delta(hips.v,vec(base.velocity)).length(),trunk.w.length())?f.still+dt:0
    if(r?.fatal&&f.still>=.5)this.solver.passive.add(rig)
    else this.solver.passive.delete(rig)
    if(!any||!forced&&f.still<.2-1e-9)return
    if(r&&(r.fatal||this.ctx.player.elapsed-this.service.remaining<r.until))return
    if(f.retry>0){f.retry--;return}
    const {p,side,direction,heading}=approach(rig,this.service,any,resident?.a??this.ctx.player.heading)
    const track=riseTrack(h,world,side,direction)
    const site=findSite(this.service,this.ctx,p,heading,true,site=>
      (resident||this.service.movement?.approveRise(f.token.id,p.toArray(),site.p.toArray(),site.normal.toArray(),false)!==false)&&
      riseClear(this.service,site,track,rig))
    if(site){this.start(a,site,side,direction);return}
    f.retry=12
    if(!forced)return
    const floor=ground(this.service,p)
    if(!floor||!clear(this.service,floor.p,floor.p,.58))return
    this.driven(a)
    f.phase='low';f.reserve=undefined;f.elapsed=0;f.site={...floor,heading,feet:[0,0]}
    f.low=lowTrack(h,world,f.site)
    this.solver.emit('low',hips,{transaction:f.token.id,point:floor.p.toArray()})
  }
  private rising(a:Actor,f:Fall){
    const {rig}=a,h=rig.h,site=f.site!,low=f.phase==='low'
    const move=low||f.phase==='expand'
    const next=site.p.clone().addScaledVector(site.velocity,dt)
    const approved=(floor:NonNullable<ReturnType<typeof ground>>,folded:boolean)=>a.resident||
      this.service.movement?.approveRise(f.token.id,site.p.toArray(),floor.p.toArray(),floor.normal.toArray(),folded)!==false
    const support=(at:V)=>{
      const candidate=ground(this.service,at)
      return candidate&&approved(candidate,low)?candidate:undefined
    }
    // A rejected stride need not interrupt the rise. Recheck the current
    // foothold with platform motion alone before declaring support lost.
    const stepping=move&&this.motion.lengthSq()>0
    const floor=stepping?support(next.clone().addScaledVector(this.motion,dt))??support(next):support(next)
    if(floor&&(!move||clear(this.service,site.p,floor.p,low?.58:1.74)))Object.assign(site,floor)
    f.elapsed+=dt
    if(low&&!floor&&!ground(this.service,site.p)){
      // A disappearing platform leaves no pose to stand on. This token
      // still owns a physical sample, so resume its free solve directly.
      const v=this.motion.clone().add(site.velocity).toArray(),last=h.history.at(-1)!
      rig.release(last.pose,Object.fromEntries(Object.keys(last.pose).map(n=>[n,{linear:v,angular:[0,0,0]}])))
      for(const j of rig.joints)this.space.joints.set(j.def.id,j)
      f.phase='free';f.still=f.retry=0;f.site=f.low=f.support=undefined
      return
    }
    if(!low&&(!floor||!clear(this.service,site.p,site.p))){
      f.protected=false
      this.take(a,'clearance')
      return
    }
    if(low){
      const opening=f.elapsed>=.4-1e-9&&findSite(this.service,this.ctx,site.p,site.heading,false)
      if(opening&&approved(opening,false)&&riseClear(this.service,opening,riseTrack(h,h.history.at(-1)!.pose,'down',-1),rig,true)&&
        this.start(a,opening,'down',-1,true)){
        f.elapsed=dt
        recover(f.token,f.time)
      }else{
        supplyPhysics(f.token,frame(h,f.low!(f.elapsed,this.motion.length()),f.time))
      }
    }else{
      if(f.phase==='brace'&&Math.abs(f.elapsed-.4)<1e-8)
        this.solver.emit('lift',rig.parts.Hips,{transaction:f.token.id})
      const duration=f.phase==='brace'?.95:.55
      // Pin the last sample to the exact marker, including at large clocks.
      if(f.elapsed>=duration-1e-9)f.time+=1e-10
      recover(f.token,f.time)
    }
    if(a.fall===f){
      const last=h.history.at(-1)!,prev=h.history[0]
      rig.follow(last.pose,prev.pose,last.time-prev.time)
    }
  }
  before(){
    // A driven closure has infinite mass, just like a protected rise.
    // Stop its drive at the last clear step. Dynamic cars and props
    // still meet the posed parts in the ordinary paired solve.
    const f=this.player
    if(!f?.protected||!f.site)return
    const {p,support}=f.site,height=f.phase==='low'?.58:1.74
    for(const b of this.space.bodies.values()){
      if(!b.drive||b.mode!=='driven'||b.handle===support||b.rig)continue
      const reserve=f.reserve??=new Body({owner:'query',id:'clearance',group:'actor',mode:'static',position:p.toArray(),
        parts:[{id:'clearance',shape:{kind:'capsule',radius:.29,halfLength:height/2-.29}}]},0)
      if(!accepts(reserve,b))continue
      reserve.p.copy(p);reserve.p.y+=height/2+.012
      const {from,to}=b.drive,seconds=to.t-from.t
      const moving=Object.create(b) as Body
      moving.v=delta(to.p,from.p).divideScalar(seconds)
      moving.w=angular(from.q,to.q,seconds)
      for(const shape of b.lobes){
        const test=pair(reserve,moving,reserve.lobes[0],shape)
        if(at(test).gap>0&&sweepTime(test,Math.min(dt,to.t-this.solver.tick*dt))!==undefined){
          b.drive=undefined;b.v.setScalar(0);b.w.setScalar(0);b.lastDrive=-Infinity
          break
        }
      }
    }
  }
  after(){
    for(const emit of this.transitions.splice(0))emit()
    for(const a of this.actors.values()){
      const f=a.fall
      if(!f||a.rig.parts.Hips.suspended)continue
      f.time+=dt
      if(f.phase==='free')this.free(a,f)
      else{
        f.supported+=dt
        if(!a.resident&&f.supported>=1.65-1e-9)f.protected=true
        this.rising(a,f)
      }
      if(!a.fall)continue
      const p=a.rig.root('Hips')
      const y=f.site?.p.y??f.support?.point[1]??p.y-.948
      if(a.resident){
        const r=this.ctx.people.encounters.active.get(a.resident.id)
        if(r)Object.assign(r,{x:p.x,y,z:p.z,speed:0,crash:undefined})
        Object.assign(a.resident,{x:p.x,y,z:p.z})
      }else{
        Object.assign(this.ctx.player,{x:p.x,y,z:p.z,grounded:false,vx:0,vy:0,vz:0})
      }
    }
  }
  dispose(){
    for(const a of this.actors.values()){
      const {rig,fall:f}=a
      if(f&&rig.h.controlled&&!rig.h.released){
        rig.h.dropPhysics?.()
        if(!a.resident&&!this.seated()){
          const {player:p,physics}=this.ctx
          const site=f.site&&clear(this.service,f.site.p,f.site.p)?f.site:undefined
          const pos=site?.p??f.safe
          p.teleport(pos.x,site?pos.y:physics.height(pos.x,pos.z),pos.z,site?.heading??p.heading)
        }
      }
      this.remove(a)
    }
    this.solver.contact=undefined;this.space.actors=undefined
    this.transitions=[]
    this.bound=new WeakMap()
  }
}
