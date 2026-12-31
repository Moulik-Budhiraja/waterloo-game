import {Box3,Vector3 as V} from 'three'
import {Falls} from './falls.ts'
import {Cars} from './cars.ts'
import {Body,dt,freeze,idOf,keyOrder,spinFromMomentum,type Handle,type Definition,type State} from './body.ts'
import {at,pair,sensor} from './collision.ts'
import {joint,valid,separate,type JointDef,type Material,type Surface} from './impulses.ts'
import {check,compound,rotation,vec,type Pose,type Part,type Shape,type Vec} from './shapes.ts'
import {Solver,surfaceKey,type EventKind,type Event} from './solver.ts'
import {Space,type Filter} from './space.ts'
import {Links,validLinks,type Link} from './links.ts'
import {Regions,type Availability} from './regions.ts'
import type {World} from './world.ts'

export type {Handle,Definition,State,Support} from './body.ts'
export type {JointDef,Material,Surface} from './impulses.ts'
export type {Shape,Vec,Rotation,Pose,Part} from './shapes.ts'
export type {Event,EventKind} from './solver.ts'
export type {Hit,Filter} from './space.ts'

type Result<T>={ok:true}&T|{ok:false,reason:string}
type Listener=(e:Event)=>void
type Motion=Pick<State,'mode'|'mass'|'level'|'velocity'|'revision'>
type Step=(states:readonly State[],tick:number)=>void
type Tick=(states:undefined,tick:number)=>void
type Launch=Pose & {transaction:string,velocity:Vec,spin:Vec}
function attempt<T extends object>(fn:()=>T):Result<T>{
  try{return {ok:true,...fn()}}catch(e){return {ok:false,reason:e instanceof Error?e.message:String(e)}}
}
let generation=0
function returnResource(dispose:()=>void){
  try{dispose()}catch(error){console.error('physics resource release',error)}
}

export class PhysicsService {
  // The movement owner may reserve clearance only after a prepared step
  // is known to run. A transient trajectory participates in this solve
  // only, never in saves, world queries, or the subsequent rig handoff.
  movement?:{
    canStep:()=>boolean
    prepare:(bodies:Iterable<Body>,tick:number)=>Body|undefined
    approveRise:(token:string,from:Vec,to:Vec,normal:Vec,low:boolean)=>boolean
  }
  falls?:Falls
  connectRigs(ctx:ConstructorParameters<typeof Falls>[0]){
    return this.falls=new Falls(ctx,this,this.space,this.solver)
  }
  bindRig(...args:Parameters<Falls['bindRig']>){return this.falls?.bindRig(...args)}
  knockDown(...args:Parameters<Falls['knockDown']>){return this.falls?.knockDown(...args)??false}
  pose(...args:Parameters<Falls['pose']>){return this.falls?.pose(...args)??null}
  driveJoint(...args:Parameters<Falls['driveJoint']>){return this.falls?.driveJoint(...args)??false}
  recover(...args:Parameters<Falls['recover']>){return this.falls?.recover(...args)??false}
  cars?:Cars
  connectCars(ctx:ConstructorParameters<typeof Cars>[0],saved?:ConstructorParameters<typeof Cars>[3]){
    return this.cars=new Cars(ctx,this,this.space,saved)
  }
  throws?:import('./throws.ts').Throws
  private links=new Links()
  restoreLinks(links:Link[]){
    check(!this.stopped&&validLinks(links),'invalid saved joints')
    this.links.restore(links);this.links.reconcile(this.space)
  }
  saveLinks(){return this.links.save(this.space)}
  regions?:Regions
  connectRegions(source:Availability){this.regions=new Regions(source)}
  private space:Space
  private solver:Solver
  private listeners=new Map<string,Set<Listener>>()
  private before=new Set<Step|{tick:Tick}>()
  private results=new Set<(tick:number)=>void>()
  private overrides=new Map<string,{a:string,b:string,value:Surface}>()
  private queue:(()=>void)[]=[]
  private publishing=false
  private motions?:Map<Body,Motion>
  private stopped=false
  private lifetime=new AbortController()
  private pending=new Set<string>()
  private borrowed=new Map<Handle,()=>void>()
  private remainder=0
  private inStep=false
  private prepared=false
  private masks=new Set<string>()
  private separating=new Map<Body,{shape:Shape,until:number}>()
  constructor(world:World=()=>[]){
    this.space=new Space((box,planes,moving)=>{
      const bodies=world(box,planes,moving)
      return this.masks.size?bodies.filter(b=>!this.masks.has(b.handle.id)):bodies
    })
    this.space.world.borrowsBounds=world.borrowsBounds
    this.solver=new Solver(this.space)
    this.solver.observed=kind=>!!(this.listeners.get('*')?.size||this.listeners.get(kind)?.size)
  }
  get notifying(){return this.publishing}
  get tick(){return this.solver.tick}
  get remaining(){return this.remainder}
  get time(){return this.tick*dt+this.remainder}
  private body(h:Handle){
    const b=this.space.bodies.registered(h)
    check(b,'stale handle')
    return b
  }
  private dispatchTo(kind:string,e:Event){
    const listeners=this.listeners.get(kind)
    if(listeners)for(const fn of listeners){
      try{fn(e)}catch(error){console.error('physics listener',error)}
    }
  }
  private publish(){
    if(this.publishing||!this.solver.events.length)return
    this.publishing=true
    this.motions=new Map()
    try{
      for(const e of this.solver.events.splice(0)){
        if(e.kind==='removed'){
          const release=this.borrowed.get(e.a)
          this.borrowed.delete(e.a);if(release)returnResource(release)
        }
        this.dispatchTo(e.kind,e)
        this.dispatchTo('*',e)
      }
    }finally{this.motions=undefined;this.publishing=false}
  }
  private write(action:()=>void){
    return attempt(()=>{
      check(!this.stopped,'stopped')
      if(this.publishing)this.queue.push(()=>{this.write(action)})
      else{
        action()
        if(!this.inStep)this.publish()
      }
      return {}
    })
  }
  private validate(b:Body,restoring=false){
    for(const l of b.lobes)check(this.solver.materials.has(l.material),'unregistered material '+l.material)
    const pairs=this.space.pairs(0,b).filter(p=>!sensor(p)&&p.a.key!==p.b.key)
    for(const p of pairs)check(at(p).gap>=-.020000001,'deep overlap with '+(p.a===b?p.b:p.a).handle.id)
    for(const p of pairs){
      // Keep the solver's resting contact tolerance on rehydration. Initial
      // placement correction would otherwise lift a saved item by 1 mm.
      if(restoring&&b.mode==='sleeping'&&at(p).gap>=-.0011)continue
      if(p.a.im+p.b.im)separate(p,true)
    }
    b.seed()
  }
  // Reserve before awaiting an owner's asset. An aborted decode may still
  // finish, but it can only return its own resource to the pool.
  async registerPending(owner:string,id:string,load:(signal:AbortSignal)=>Promise<{
    definition:Omit<Definition,'owner'|'id'>,dispose:()=>void
  }>){
    const key=idOf({owner,id}),{signal}=this.lifetime
    const fail=(reason:string)=>({ok:false as const,reason})
    if(signal.aborted||!owner||!id||owner==='world'||this.pending.has(key)||this.space.bodies.has(key))
      return fail('unavailable body')
    this.pending.add(key)
    try{
      const resource=await load(signal)
      this.pending.delete(key)
      if(signal.aborted){resource.dispose();return fail('cancelled')}
      const registration=this.registerBody({...resource.definition,owner,id})
      if(!registration.ok)resource.dispose()
      else this.borrowed.set(registration.handle,()=>resource.dispose())
      return registration
    }catch(e){return fail(String(e))}
    finally{this.pending.delete(key)}
  }
  registerBody(d:Definition,restoring=false){
    return attempt(()=>{
      check(!this.stopped&&!this.pending.has(idOf(d))&&d.owner!=='world'&&!this.space.bodies.has(idOf(d)),'duplicate or reserved body')
      const b=new Body(d,++generation)
      const install=()=>{
        check(!this.space.bodies.has(b.key),'duplicate body')
        this.validate(b,restoring)
        this.space.bodies.set(b.key,b)
        this.links.reconcile(this.space)
      }
      if(this.publishing)this.queue.push(()=>this.write(install))
      else install()
      const handle=b.handle
      const remove=()=>this.write(()=>{if(this.space.bodies.get(b.key)===b){this.links.forget(b);this.solver.retire(b)}})
      return {handle,remove}
    })
  }
  read(h:Handle){
    return this.space.bodies.registered(h)?.snapshot()??this.falls?.read(h)??null
  }
  // Roll and slide listeners often read the same motion several times.
  // Writes queue until after publication, so a single frozen value lasts
  // for the batch. A new tick or a replacement handle gets a fresh read.
  motion(h:Handle):Motion|null{
    const b=this.space.bodies.registered(h)
    if(!b){
      const state=this.falls?.read(h)
      if(!state)return null
      const {mode,mass,level,revision,velocity}=state
      return Object.freeze({mode,mass,level,revision,velocity})
    }
    const previous=this.motions?.get(b)
    if(previous)return previous
    const velocity=b.v.toArray()
    Object.freeze(velocity)
    const result=Object.freeze({mode:b.mode,mass:b.mass,level:b.level,revision:b.revision,velocity})
    this.motions?.set(b,result)
    return result
  }
  location(h:Handle){
    const b=this.space.bodies.registered(h)
    if(!b||!this.regions)return
    return {suspended:b.suspended,room:b.room?.id,level:b.level}
  }
  support(h:Handle){return this.read(h)?.support??null}
  someBody(test:(owner:string,mode:State['mode'])=>boolean){
    for(const b of this.space.bodies.values())if(test(b.handle.owner,b.mode))return true
    return false
  }
  states(owner?:string|readonly string[]){
    const bodies=this.space.bodies
    if(owner===undefined)return Object.freeze(bodies.ordered().map(b=>b.snapshot()))
    // Select before sorting so a short-lived body from another owner
    // doesn't force an ordered copy of the whole registry.
    const selected:Body[]=[]
    for(const b of bodies.values())if(typeof owner==='string'?owner===b.handle.owner:owner.includes(b.handle.owner))
      selected.push(b)
    if(selected.length>1)selected.sort(keyOrder)
    return Object.freeze(selected.map(b=>b.snapshot()))
  }
  private change(h:Handle,action:(b:Body)=>void){
    return this.write(()=>action(this.body(h)))
  }
  replaceParts(h:Handle,parts:Part[],revision:number,material?:string){
    return this.change(h,b=>{
      check(Number.isSafeInteger(revision)&&revision>b.revision,'stale revision')
      const geometry=compound(parts,material??b.lobes[0].material)
      const test=Object.assign(Object.create(b) as Body,geometry,{p:b.p.clone()})
      this.validate(test)
      this.solver.retire(b,false)
      Object.assign(b,geometry,{revision,p:test.p,support:undefined})
      b.inertia();spinFromMomentum(b);b.seed()
      this.solver.wake(b)
    })
  }
  replaceWorld(id:string,extent?:Box3){
    check(!this.stopped&&!this.masks.has(id),'already replaced')
    const bounds=extent?.clone()
    const changed=()=>{
      // A cached chassis corridor can still contain the old world face.
      this.space.road.clear()
      this.refresh(bounds,id)
    }
    this.masks.add(id)
    changed()
    return ()=>{if(this.masks.delete(id))changed()}
  }
  wake(h:Handle){return this.change(h,b=>this.solver.wake(b))}
  setMassProperties(h:Handle,properties:NonNullable<Definition['massProperties']>,mass?:number){
    return this.change(h,b=>{
      check(b.mobile,'immobile body')
      b.properties(properties,mass??b.mass)
      this.space.road.delete(b)
      this.solver.wake(b)
    })
  }
  setMass(h:Handle,mass:number,load?:{momentum:Vec,angular:Vec}){
    return this.change(h,b=>{
      check(b.mobile&&Number.isFinite(mass)&&mass>0,'invalid mass')
      const v=vec(load?.momentum),w=vec(load?.angular)
      b.v.multiplyScalar(b.mass).add(v).divideScalar(mass)
      b.mass=mass;b.inertia()
      b.w.copy(b.momentum.add(w)).applyMatrix3(b.inverse)
      this.solver.wake(b)
    })
  }
  forceAt(h:Handle,point:Vec,force:Vec,steps=1){
    return this.change(h,b=>{
      check(b.mobile&&Number.isSafeInteger(steps)&&steps>=1,'invalid force or duration')
      b.loads.push({v:vec(force),point:vec(point),steps})
      this.solver.wake(b)
    })
  }
  torque(h:Handle,torque:Vec,steps=1){
    return this.change(h,b=>{
      check(b.mobile&&Number.isSafeInteger(steps)&&steps>=1,'invalid torque or duration')
      b.loads.push({v:vec(torque),steps})
      this.solver.wake(b)
    })
  }
  impulseAt(h:Handle,point:Vec,impulse:Vec){
    return this.change(h,b=>{
      check(b.mobile,'not free')
      b.apply(vec(impulse),vec(point));this.solver.command(b)
    })
  }
  drive(h:Handle,from:Pose,to:Pose,time:number){
    return this.change(h,b=>{
      const t=this.tick*dt
      check((b.mode==='driven'||b.mode==='held'||b.mode==='sensor')&&Number.isFinite(time)&&time>t&&time>b.lastDrive,'invalid drive')
      const first={p:vec(from.position),q:rotation(from.orientation),t}
      const last={p:vec(to.position),q:rotation(to.orientation),t:time}
      check(first.p.distanceTo(b.p)<1e-5&&first.q.angleTo(b.q)<1e-5,'discontinuous drive')
      b.drive={from:first,to:last};b.lastDrive=time
    })
  }
  // The issuer commits only after all validation. Rejected transfers leave
  // both the held instance and every neighbour untouched.
  launch(d:Definition&{thrower?:Handle},transaction:string,commit:(h:Handle)=>boolean,reaction:Vec){
    return attempt(()=>{
      check(!this.stopped&&!this.publishing&&!this.inStep&&transaction&&!this.pending.has(idOf(d))&&!this.space.bodies.has(idOf(d)),'busy or duplicate release')
      const b=new Body({...d,mode:'awake'},++generation)
      check(b.handle.owner!=='world'&&b.lobes.every(l=>this.solver.materials.has(l.material)),'invalid release')
      const actor=d.thrower&&this.body(d.thrower)
      if(actor&&at(pair(b,actor,b.lobes[0],actor.lobes[0])).gap<.02)b.ignore=actor.handle
      for(const candidate of this.space.pairs(0,b))check(sensor(candidate)||at(candidate).gap>0,'blocked release')
      const impulse=vec(reaction)
      check(commit(b.handle),'refused transfer')
      b.transaction=transaction
      if(b.ignore)this.separating.set(b,{shape:d.parts[0].shape,until:this.tick+12})
      if(actor?.mobile){actor.apply(impulse,b.p);this.solver.command(actor)}
      this.space.bodies.set(b.key,b)
      this.solver.emit('release',b,{transaction,b:actor?.handle,instigator:d.instigator,point:b.p.toArray(),
        reaction:[impulse.clone().negate().toArray(),impulse.toArray()]})
      this.publish()
      return {handle:b.handle}
    })
  }
  // Once the held volume clears its own actor it can immediately hit it on
  // the way back. A slow release must not remain ghosted against the actor.
  private clearGrip(b:Body,shape:Shape,until:number){
    const h=b.ignore!,actor=this.space.bodies.get(idOf(h))
    if(actor?.handle===h&&this.space.bodies.get(b.key)===b){
      const {gap,n}=at(pair(b,actor,b.lobes[0],actor.lobes[0]))
      if(gap<.02&&this.tick<until)return
      if(gap<0){
        const position=b.p.clone().addScaledVector(n,gap-.001)
        const blocked=this.space.cast(shape,b.pose(),{position:position.toArray()},
          {group:b.group,ignore:[b.handle,h],sensors:false})
        if(!blocked.length){b.p.copy(position);b.seed()}
      }
    }
    b.ignore=undefined
    this.separating.delete(b)
  }
  remove(h:Handle){return this.change(h,b=>{this.links.forget(b);this.solver.retire(b)})}
  release(h:Handle,l:Launch){
    return this.change(h,b=>{
      check(!b.mobile&&b.mode!=='sensor'&&l.transaction&&l.transaction!==b.transaction,'invalid release')
      const p=vec(l.position),q=rotation(l.orientation),v=vec(l.velocity),w=vec(l.spin)
      const test=Object.assign(Object.create(b) as Body,{p,q,v,w,mode:'awake'})
      this.validate(test)
      this.solver.retire(b,false)
      Object.assign(b,{p,q,v,w,mode:'awake',transaction:l.transaction,drive:undefined})
      b.inertia();b.setSpin(w);b.seed()
      this.solver.emit('release',b,{transaction:l.transaction})
    })
  }

  private refresh(bounds?:Box3,face?:string){
    this.solver.cache.clear()
    const box=bounds&&new Box3()
    for(const b of this.space.bodies.values())if(b.mode==='sleeping'){
      // Wake the complete connected island if any lobe can reach the
      // changed face. An existing support can also have moved away.
      if(!bounds||b.support?.body.id===face||b.lobes.some(l=>bounds.intersectsBox(b.swept(l,0,box))))
        this.solver.wake(b)
    }
  }
  material(name:string,material:Material){
    return attempt(()=>{
      check(name&&!this.stopped&&!this.solver.materials.has(name),'duplicate material')
      const entry=valid(material)
      this.solver.materials.set(name,entry)
      return {remove:()=>this.write(()=>{
        if(this.solver.materials.get(name)!==entry)return
        for(const {a,b} of this.overrides.values())check(a!==name&&b!==name,'material in use')
        for(const b of this.space.bodies.values())check(!b.lobes.some(l=>l.material===name),'material in use')
        this.solver.materials.delete(name)
      })}
    })
  }
  surface(a:string,b:string,m:Surface){
    return attempt(()=>{
      const key=surfaceKey(a,b),map=this.overrides,value=typeof m==='function'?m:valid(m)
      const entry={a,b,value}
      const available=()=>!this.stopped&&this.solver.materials.has(a)&&this.solver.materials.has(b)&&!map.has(key)
      check(available(),'invalid material pair')
      const attach=()=>{
        if(!available())return
        map.set(key,entry)
        if(typeof value!=='function')this.solver.surfaces.set(key,value)
        this.refresh()
      }
      if(this.publishing)this.queue.push(attach)
      else attach()
      return {remove:()=>this.write(()=>{
        if(map.get(key)===entry){
          map.delete(key);this.solver.surfaces.delete(key);this.refresh()
        }
      })}
    })
  }
  joint(d:JointDef){
    return attempt(()=>{
      const a=this.body(d.a),b=this.body(d.b)
      check(!this.space.joints.has(d.id),'duplicate joint')
      const j=joint({...d},a,b)
      const install=()=>{
        if(this.read(a.handle)&&this.read(b.handle)&&!this.space.joints.has(j.def.id)){
          this.space.joints.set(j.def.id,j)
          this.solver.command(a);this.solver.command(b)
        }
      }
      if(this.publishing)this.queue.push(install)
      else install()
      return {remove:()=>this.write(()=>{if(this.space.joints.get(j.def.id)===j)this.solver.endJoint(j,'detached')})}
    })
  }
  sweep(shape:Shape,from:Pose,to:Pose,filter?:Filter){
    return freeze(this.stopped?[]:this.space.cast(shape,from,to,filter))
  }
  overlap(shape:Shape,pose:Pose,filter?:Filter){return this.sweep(shape,pose,pose,filter)}
  ray(from:Vec,to:Vec,filter?:Filter){
    return this.sweep({kind:'sphere',radius:1e-9},{position:from},{position:to},filter)
  }
  on(kind:EventKind|'*',fn:Listener){
    check(!this.stopped,'stopped')
    const set=this.listeners.get(kind)??new Set<Listener>()
    this.listeners.set(kind,set);set.add(fn)
    return ()=>{set.delete(fn)}
  }
  // Clock-only subscribers participate in the same ordered pass, including
  // deferred writes, without requesting a snapshot of every body.
  beforeStep(fn:Step):()=>void
  beforeStep(fn:Tick,mode:'tick'):()=>void
  beforeStep(fn:Step|Tick,mode?:'tick'){
    check(!this.stopped,'stopped')
    const call=mode==='tick'?{tick:fn as Tick}:fn as Step
    this.before.add(call)
    return ()=>{this.before.delete(call)}
  }
  // A prepared step may suspend. Only a completed solve can commit its
  // staged character motion, after physical takeovers and before observers.
  afterStep(fn:(tick:number)=>void){
    check(!this.stopped,'stopped')
    this.results.add(fn)
    return ()=>{this.results.delete(fn)}
  }
  waiting(seconds:number){
    if(this.regions&&(this.space.bodies.size||this.regions.missing().length)){
      let newlyMissing=false
      this.regions.update(this.space,this.solver.episodes,seconds,(b,reason)=>{
        newlyMissing=true
        this.solver.emit('regionMissing',b,{reason})
      })
      if(this.regions.missing().length){
        this.publish()
        for(const b of this.space.bodies.values())if(!b.suspended&&(b.mobile||b.drive))return false
        // Keep a command that just crossed a seam atomic. At the start of
        // a fresh step the walker can be the only loaded island. Its body
        // is transient and won't appear in the registry until the solve.
        return this.prepared||this.inStep&&newlyMissing||!this.movement?.canStep()
      }
    }
    return false
  }
  advance(seconds:number,after?:Step){
    if(this.stopped||!Number.isFinite(seconds)||seconds<=0||this.inStep||this.publishing||this.waiting(seconds))return
    this.inStep=true
    const previous=this.tick,fraction=this.remainder
    try{
      while(seconds>0){
        const chunk=Math.min(seconds,.4)
        seconds-=chunk;this.remainder+=chunk
        while(this.remainder>=dt-1e-9){
          this.remainder=Math.max(0,this.remainder-dt)
          let commanded=this.queue.length>0
          for(const action of this.queue.splice(0))action()
          if(!this.prepared&&(this.before.size||this.overrides.size)){
            let states:readonly State[]|undefined
            this.publishing=true
            try{
              for(const [key,{value:get}] of this.overrides)if(typeof get==='function'){
                const prior=this.solver.surfaces.get(key),m=valid(get(states??=this.states(),this.tick+1))
                if(m.friction!==prior?.friction||m.restitution!==prior.restitution){
                  this.solver.surfaces.set(key,m);this.refresh()
                }
              }
              for(const call of this.before){
                if(typeof call==='function')call(states??=this.states(),this.tick+1)
                else call.tick(undefined,this.tick+1)
              }
            }
            finally{this.publishing=false}
            commanded||=this.queue.length>0
            for(const action of this.queue.splice(0))action()
          }
          // A beforeStep command can redirect a body through another
          // seam. Keep the command, but do not consume suspended ticks.
          if(commanded&&this.waiting(dt)){
            this.prepared=true
            this.remainder=this.tick===previous?fraction:0
            return
          }
          this.prepared=false
          for(const b of this.space.bodies.values())if(b.suspended&&b.drive){
            b.drive.from.t+=dt;b.drive.to.t+=dt;b.lastDrive+=dt
          }
          this.cars?.before(this.space,this.solver)
          this.falls?.before()
          const path=this.movement?.prepare(this.space.bodies.values(),this.tick+1)
          const transient=path&&!this.space.bodies.has(path.key)?path:undefined
          if(transient)this.space.bodies.set(transient.key,transient)
          try{this.solver.step()}finally{if(transient)this.space.bodies.delete(transient.key)}
          this.cars?.after()
          this.falls?.after()
          for(const commit of this.results)commit(this.tick)
          for(const [b,grip] of this.separating){
            if(b.suspended)grip.until++
            else this.clearGrip(b,grip.shape,grip.until)
          }
          this.publish()
          if(after)after(this.states(),this.tick)
        }
      }
      for(const b of this.space.bodies.values())if(!b.suspended)b.writePose?.(b.interpolate(this.remainder))
    }finally{this.inStep=false}
  }
  dispose(){
    if(this.stopped)return
    this.lifetime.abort();this.pending.clear()
    this.links=new Links()
    this.regions=undefined
    this.movement=undefined
    this.falls?.dispose()
    this.falls=undefined
    this.cars?.dispose()
    this.cars=undefined
    this.throws?.dispose()
    this.throws=undefined
    this.stopped=true
    for(const dispose of this.borrowed.values())returnResource(dispose)
    this.borrowed.clear()
    this.listeners.clear();this.before.clear();this.results.clear();this.queue=[]
    this.space.bodies.clear();this.space.joints.clear()
    this.solver=new Solver(this.space)
    this.separating.clear();this.masks.clear();this.overrides.clear()
  }
}
