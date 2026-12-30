import {freeze,idOf} from '../physics-and-ragdoll/body.ts'
import {predict} from './predict.ts'
import {Session,Stream,type Saved,type Owner,type RecordV1,type Notice} from './session.ts'
import {Actions} from './actions.ts'
import {groundMaterial} from '../ground-material-behaviour/bodies.ts'
import {kinds as groundNames} from '../ground-material-behaviour/kinds.ts'
import type {Definition,Handle,PhysicsService,State} from '../physics-and-ragdoll/service.ts'
import {vec} from '../physics-and-ragdoll/shapes.ts'
import {between,kinds,pair,parts,profile,surfaces,unit,type Kind,type Profile} from './profiles.ts'
import {couple,flight,ground,type Conditions} from './forces.ts'

export type Registration=Omit<Definition,'parts'|'mass'|'material'|'resistance'>&{kind:Kind,authority?:Owner,
  variant?:Partial<Omit<Profile,'kind'>> & {parts?:Definition['parts']}}
type Provider=(state:State,handle:Handle)=>Conditions
type Entry={release?:()=>void,definition:Definition,record?:RecordV1,last:State,episode?:string,place:(state:State)=>boolean,current:Handle,hold:(state:State)=>boolean,holder?:string,name:string,p:Profile,brush:Map<string,number>,dispose:()=>void,pairs:Set<()=>void>,surface?:string}
function classify(name:string){
  const s=name.replace(/^ground-/,'')
  return s==='grass'?'turf':s==='dirt'||s==='stoneDust'?'soil':s
}
export class SportsEquipment {
  readonly version=1
  profile=profile
  private entries=new Map<Handle,Entry>()
  private providers=new Set<Provider>()
  private cleanup:(()=>void)[]=[]
  private detach:(()=>void)[]=[]
  private physics:PhysicsService
  readonly actions:Actions
  act=(r:Parameters<Actions["act"]>[0])=>{
    const e=this.entries.get(r.object)
    if(!e||e.record?.serial===r.serial&&!this.actions.has(r.object,r.serial))
      return Object.freeze({ok:false as const,reason:'stale action'})
    return this.actions.act(r)
  }
  cancel=(token:string,cause?:string)=>this.actions.cancel(token,cause)
  private stream=new Stream()
  private session:Session
  save(){return this.session.save()}
  on(kind:string,fn:(event:Notice)=>void){return this.stopped?()=>{}:this.stream.on(kind,fn)}
  predict(h:Handle,seconds:number){
    const e=this.entries.get(h),b=e&&this.physics.read(e.current)
    return b?predict(this.physics,e.current,b,e.definition,e.p,seconds,s=>this.environment(s,e.current)):null
  }
  private serial=0
  private stopped=false
  trace?:(sample:object)=>void
  constructor(physics:PhysicsService,weather?:Provider,saved?:Saved,checkpoint?:()=>void){
    this.session=new Session(saved,checkpoint)
    this.physics=physics
    this.actions=new Actions(physics,h=>this.entries.get(h),b=>this.environment(b))
    this.actions.on(event=>{
      const entry=this.entries.get(event.object)
      if(entry?.record&&['held','released','hit','miss'].includes(event.kind))
        this.session.confirm(entry.record,event.serial,event.kind,entry.holder)
      if(event.kind!=='sample'&&event.kind!=='swing')this.stream.emit(event)
    })
    if(weather)this.providers.add(weather)
  }
  supplySurface(fn:Provider){
    if(this.stopped)return ()=>{}
    this.providers.add(fn)
    return ()=>this.providers.delete(fn)
  }
  private environment(b:State,h:Handle=b){
    // Solver snapshots carry the generation but are not handle identities.
    const e:Conditions={}
    for(const fn of this.providers)try{
      const sample=fn(b,h)
      if(sample.wind)vec(sample.wind)
      Object.assign(e,sample)
    }catch(error){
      this.stream.emit({object:h,time:this.physics.time,kind:'fault',reason:String(error)})
    }
    return e
  }
  read(h:Handle){
    const e=this.entries.get(h),b=e&&this.physics.read(e.current)
    if(!b)return null
    e.last=b
    return freeze({...b,role:b.mode,holder:e.holder,episode:e.episode,profile:e.p})
  }
  audit(){
    return Array.from(this.entries,([handle,e])=>({handle,current:e.current,kind:e.p.kind,
      state:this.read(handle),location:this.physics.location(e.current)}))
  }
  async load(load:()=>Promise<{definition:Registration,dispose:()=>void}>){
    try{
      const resource=await load()
      const result=this.register(resource.definition)
      if(!result.ok){resource.dispose();return result}
      this.entries.get(result.handle)!.release=resource.dispose
      return result
    }catch(error){return Object.freeze({ok:false as const,reason:String(error)})}
  }
  /** Field replay control. Replace the free solver body between steps. */
  placeFree(h:Handle,position:State['position']){
    const b=this.read(h)
    return b?.mode==='awake'&&!this.physics.notifying&&this.entries.get(h)!.place({...b,position})
  }
  brush(h:Handle,source:string,intensity:number){
    const entry=this.entries.get(h)
    if(!entry||entry.p.kind!=='stone'||!source||!Number.isFinite(intensity))return false
    if(intensity<=0)entry.brush.delete(source)
    else entry.brush.set(source,unit(intensity))
    return true
  }
  register(d:Registration){
    const physics=this.physics
    if(this.stopped||physics.notifying||!kinds.includes(d.kind))return {ok:false as const,reason:'unavailable'}
    if([...(d.velocity??[]),...(d.spin??[])].some(x=>!Number.isFinite(x))||
      Math.hypot(...(d.velocity??[]))>100||Math.hypot(...(d.spin??[]))>1500)return {ok:false as const,reason:'invalid motion'}
    const o=d.authority,prior=this.session.records.get(idOf(d))
    if(prior&&!o)return {ok:false as const,reason:'owner required'}
    if(o){
      if(!d.writePose||![o.transfer,o.revision,o.profileRevision].every(n=>Number.isSafeInteger(n)&&n>=0)||
        !!o.holder!==(d.mode==='held')||prior&&(o.transfer<prior.transfer||o.revision<prior.revision||
        o.profileRevision<prior.profileRevision||o.transfer===prior.transfer&&(prior.holder!==(o.holder??'')||prior.kind!==d.kind)))
        return {ok:false as const,reason:'stale owner'}
      if(physics.regions&&!physics.regions.canRestore(d.position,o.room??'',d.level??0))
        return {ok:false as const,reason:'level unavailable'}
    }
    const {parts:custom,...override}=d.variant??{}
    const p=Object.freeze({...profile(d.kind),...override,kind:d.kind}),name='sport/'+(++this.serial)
    if(![p.mass,p.radius,p.drag,p.restitution].every(Number.isFinite)||p.mass<=0||p.radius<=0||
      p.drag<0||p.drag>2||p.restitution<0||p.restitution>1)return {ok:false as const,reason:'invalid profile'}
    let shapes:Definition['parts']
    try{shapes=custom?structuredClone(custom):parts(p)}
    catch{return {ok:false as const,reason:'invalid shape'}}
    const material=physics.material(name,pair(p,'hard'))
    if(!material.ok)return material
    const definition:Definition={...d,mass:p.mass,material:name,parts:shapes,resistance:0,
      writePose:d.writePose?pose=>{
        try{d.writePose!(pose)}catch(error){
          this.stream.emit({object:h,time:physics.time,kind:'fault',reason:String(error)})
        }
      }:undefined}
    const body=physics.registerBody(definition,!!o)
    if(!body.ok){material.remove();return body}
    if(o){
      try{if(!o.acquire())throw Error('authority refused')}
      catch(error){body.remove();material.remove();return {ok:false as const,reason:String(error)}}
    }
    const h=body.handle,pairs=new Set<()=>void>()
    const dispose=()=>{
      if(!this.entries.delete(h))return
      const final=physics.read(entry.current)??entry.last
      this.stream.emit({kind:'removed',object:h,time:physics.time,level:final.level,spin:final.spin})
      this.actions.retire(h)
      try{o?.returnBody(final)}catch(error){console.error('sports return',error)}
      try{entry.release?.()}catch(error){console.error('sports asset',error)}
      for(const remove of pairs)remove()
      physics.remove(entry.current);material.remove()
      if(!this.entries.size)for(const off of this.detach.splice(0))off()
    }
    // Physics exposes release but no inverse mode change. Swap the solver
    // registration between solves, preserving the public equipment handle.
    const entry:Entry={definition,last:physics.read(h)!,holder:o?.holder,record:o&&this.session.attach(h,d.kind,o),
      name,p,brush:new Map(),pairs,dispose,current:h,place:state=>{
      const next=physics.registerBody({...definition,id:d.id+'-placed',mode:'awake',position:state.position,
        orientation:state.orientation,velocity:state.velocity,spin:state.spin})
      if(!next.ok)return false
      const old=entry.current
      entry.current=next.handle
      physics.remove(old)
      return true
    },hold:state=>{
      if(physics.notifying||!physics.remove(entry.current).ok)return false
      const pose={position:state.position,orientation:state.orientation}
      const held=physics.registerBody({...definition,...pose,mode:'held'})
      if(held.ok){entry.current=held.handle;return true}
      const restored=physics.registerBody({...definition,...pose,mode:'awake',velocity:state.velocity,spin:state.spin})
      if(restored.ok)entry.current=restored.handle
      return false
    }}
    for(const other of this.entries.values()){
      const r=physics.surface(name,other.name,between(p,other.p))
      if(r.ok){
        const remove=()=>{r.remove();pairs.delete(remove);other.pairs.delete(remove)}
        pairs.add(remove);other.pairs.add(remove)
      }
    }
    // Terrain registers names lazily at the first triangle. Seed the same
    // owner-defined values so a first landing already has a pair override.
    for(const kind of groundNames){
      const m=groundMaterial({kind,cover:0,ice:0})
      physics.material(m.name,m)
    }
    let sampled=-1,wet=0,sweep=0
    for(const s of [...surfaces,...groundNames.map(k=>'ground-'+k)]){
      if(!s.startsWith('ground-')){
        const m=physics.material(s,{friction:.6,restitution:.2})
        if(m.ok)this.cleanup.push(m.remove)
      }
      // Most frames share the same dry contact pairs. Avoid reconstructing
      // each pair for every ground material in every 120 Hz step.
      const surface=classify(s),dry=pair(p,surface)
      const r=physics.surface(name,s,(states,tick)=>{
        if(sampled!==tick){
          const state=states.find(b=>b.generation===entry.current.generation)
          if(state){
            const e=this.environment(state,entry.current)
            wet=e.wet??0
            sweep=p.kind==='stone'?ground(p,state,{...e,surface:'ice'},
              flight(p,state,e).n,Math.max(0,...entry.brush.values())).brush:0
          }
          sampled=tick
        }
        return wet||sweep?pair(p,surface,wet,sweep):dry
      })
      if(r.ok)pairs.add(r.remove)
    }
    if(!this.entries.size){
      this.detach.push(physics.beforeStep((states,tick)=>{this.actions.prepare();this.step(states,tick)}),physics.afterStep(()=>this.actions.finish()),physics.on('*',event=>{
        if(event.kind==='removed')this.actions.removed(event.a)
        for(const [object,item] of this.entries){
          const key=item.current
          if(event.a!==key&&event.b!==key)continue
          if(event.episode)item.episode=event.episode
          const b=this.stream.active?physics.read(key)??item.last:item.last
          if(this.stream.active&&event.kind!=='removed')this.stream.emit({...event,object,level:b.level,spin:b.spin,holder:item.holder,serial:item.record?.serial})
          if(this.stream.active&&event.kind==='contactBegin')this.stream.emit({...event,object,kind:'contact',level:b.level,spin:b.spin})
          if(event.a===key&&event.kind==='removed')item.dispose()
          if(event.materials&&(event.a===key||event.b===key))item.surface=classify(event.materials[event.a===key?1:0])
        }
        if(event.kind==='impact')this.actions.impact(event)
      }))
    }
    this.entries.set(h,entry)
    if(o)this.session.flush()
    return Object.freeze({ok:true as const,handle:h,dispose})
  }
  private step(states:readonly State[],tick:number){
    for(const entry of this.entries.values()){
      const h=entry.current,b=states.find(s=>s.generation===h.generation)
      if(!b||!(b.mode==='awake'||b.mode==='sleeping')||this.physics.location(h)?.suspended)continue
      entry.last=b
      const {p,brush}=entry,e={surface:entry.surface,...this.environment(b,h)}
      const air=flight(p,b,e),contact=ground(p,b,e,air.n,Math.max(0,...brush.values()))
      const support=b.support??e.support
      if(b.mode==='sleeping'&&support){
        const n=vec(support.normal),load=b.mass*9.81*n.y-air.force.dot(n)
        if(load>=0&&air.force.clone().projectOnPlane(n).length()<=load*pair(p,e.surface??'hard',e.wet).friction)continue
      }
      if(air.force.lengthSq())this.physics.forceAt(h,air.point.toArray(),air.force.toArray())
      couple(this.physics,h,b,air.change.add(contact.change),p.radius)
      if(contact.curl.lengthSq()&&support){
        const f=contact.curl.clone().multiplyScalar(b.mass)
        this.physics.forceAt(h,b.position,f.toArray())
        if(this.physics.read(support.body)?.mode==='awake')this.physics.forceAt(support.body,support.point,f.negate().toArray())
      }
      this.trace?.({tick,b,wind:air.wind.toArray(),force:air.force.toArray(),q:air.q,curl:contact.curl.toArray(),
        surface:e.surface,pair:pair(p,e.surface??'hard',e.wet,contact.brush)})
    }
  }
  dispose(){
    if(this.stopped)return
    this.stopped=true
    this.actions.dispose()
    for(const entry of this.entries.values())entry.dispose()
    for(const remove of this.cleanup.splice(0))remove()
    this.providers.clear();this.stream.clear();this.trace=undefined
  }
}
