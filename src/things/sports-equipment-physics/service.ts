import {Actions} from './actions.ts'
import {groundMaterial} from '../ground-material-behaviour/bodies.ts'
import {kinds as groundNames} from '../ground-material-behaviour/kinds.ts'
import type {Definition,Handle,PhysicsService,State} from '../physics-and-ragdoll/service.ts'
import {vec} from '../physics-and-ragdoll/shapes.ts'
import {between,kinds,pair,parts,profile,surfaces,unit,type Kind,type Profile} from './profiles.ts'
import {couple,flight,ground,type Conditions} from './forces.ts'

type Registration=Omit<Definition,'parts'|'mass'|'material'|'resistance'>&{kind:Kind}
type Provider=(state:State)=>Conditions
type Entry={place:(state:State)=>boolean,current:Handle,hold:(state:State)=>boolean,holder?:string,name:string,p:Profile,brush:Map<string,number>,dispose:()=>void,pairs:Set<()=>void>,surface?:string}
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
  act=(r:Parameters<Actions["act"]>[0])=>this.actions.act(r)
  cancel=(token:string,cause?:string)=>this.actions.cancel(token,cause)
  private serial=0
  private stopped=false
  trace?:(sample:object)=>void
  constructor(physics:PhysicsService,weather?:Provider){
    this.physics=physics
    this.actions=new Actions(physics,h=>this.entries.get(h),b=>this.environment(b))
    if(weather)this.providers.add(weather)
  }
  supplySurface(fn:Provider){
    this.providers.add(fn)
    return ()=>this.providers.delete(fn)
  }
  private environment(b:State){
    const e:Conditions={}
    for(const fn of this.providers)Object.assign(e,fn(b))
    return e
  }
  read(h:Handle){return this.entries.has(h)?this.physics.read(this.entries.get(h)!.current):null}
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
    const p=profile(d.kind),name='sport/'+(++this.serial)
    const material=physics.material(name,pair(p,'hard'))
    if(!material.ok)return material
    const definition={...d,mass:p.mass,material:name,parts:parts(p),resistance:0}
    const body=physics.registerBody(definition)
    if(!body.ok){material.remove();return body}
    const h=body.handle,pairs=new Set<()=>void>()
    const dispose=()=>{
      if(!this.entries.delete(h))return
      for(const remove of pairs)remove()
      physics.remove(entry.current);material.remove()
      if(!this.entries.size)for(const off of this.detach.splice(0))off()
    }
    // Physics exposes release but no inverse mode change. Swap the solver
    // registration between solves, preserving the public equipment handle.
    const entry:Entry={name,p,brush:new Map(),pairs,dispose,current:h,place:state=>{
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
      const r=physics.surface(name,s,(states,tick)=>{
        if(sampled!==tick){
          const state=states.find(b=>b.generation===entry.current.generation)
          if(state){
            const e=this.environment(state)
            wet=e.wet??0
            sweep=p.kind==='stone'?ground(p,state,{...e,surface:'ice'},
              flight(p,state,e).n,Math.max(0,...entry.brush.values())).brush:0
          }
          sampled=tick
        }
        return pair(p,classify(s),wet,sweep)
      })
      if(r.ok)pairs.add(r.remove)
    }
    if(!this.entries.size){
      this.detach.push(physics.beforeStep((_,tick)=>{this.actions.prepare();this.step(tick)}),physics.afterStep(()=>this.actions.finish()),physics.on('*',event=>{
        if(event.kind==='removed')this.actions.removed(event.a)
        if(event.kind==='impact')this.actions.impact(event)
        for(const item of this.entries.values()){
          const key=item.current
          if(event.a===key&&event.kind==='removed')item.dispose()
          if(event.materials&&(event.a===key||event.b===key))item.surface=classify(event.materials[event.a===key?1:0])
        }
      }))
    }
    this.entries.set(h,entry)
    return {ok:true as const,handle:h,dispose}
  }
  private step(tick:number){
    for(const entry of this.entries.values()){
      const h=entry.current,b=this.physics.read(h)
      if(!b||!(b.mode==='awake'||b.mode==='sleeping')||this.physics.location(h)?.suspended)continue
      const {p,brush}=entry,e={surface:entry.surface,...this.environment(b)}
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
    this.stopped=true
    this.actions.dispose()
    for(const entry of this.entries.values())entry.dispose()
    for(const remove of this.cleanup.splice(0))remove()
    this.providers.clear()
  }
}
