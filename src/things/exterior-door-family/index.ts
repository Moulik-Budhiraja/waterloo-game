import type {Context} from '../feature-modules/index.ts'
import type {DoorHandling} from '../door-handling/thing.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {doorwayBounds,type Volume} from '../door-handling/hinge.ts'
import {Bounds} from '../../physics.ts'
import {select,fit,id,type Cut} from './fit.ts'
import {Mechanism,accepts,type Pose,type Saved} from './mechanism.ts'
import {prepare,graphics,bay} from './graphics.ts'
import {Bodies,sight} from './bodies.ts'
import {sounds} from './sound.ts'
import {Damage,DoorMaterials} from './damage.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {streets} from './streets.ts'
import {contacts} from './contact.ts'

export {storefrontCut} from './storefront.ts'

type Group={revision:number,records:Installed[],release:()=>void}
type Installed={bank:Mechanism,bodies:Bodies,model:ReturnType<typeof graphics>,stock:Awaited<ReturnType<typeof prepare>>,
  sound:ReturnType<typeof sounds>,fixture:boolean,manual:boolean}
type Notice={event:string,key:string,time:number,q:number,revision:number,generation:number,details:object}
type Lease={fixture:boolean,session?:{materials:DoorMaterials,saved:Saved[]},manual?:boolean,bucket?:number,occupants?:()=>Volume[]}
export class ExteriorDoors {
  street:ReturnType<typeof streets>
  private ctx:Context
  private handling:DoorHandling
  solver:PhysicsService
  private observers=new Map<(n:Notice)=>void,string>()
  private active=new Map<string,Group>()
  private inflight=new Map<string,{revision:number,abort:AbortController}>()
  private materials:DoorMaterials
  private saved=new Map<string,Saved>()
  private generation=0
  private serial=0
  private noise=0
  private masks=new Map<string,{count:number,bounds:ReturnType<typeof doorwayBounds>,remove:()=>void}>()
  private mask(id:string,cut:Cut){
    const bounds=doorwayBounds(cut.frame,cut.width)
    const mask=this.masks.get(id)??{count:0,bounds,remove:this.solver.replaceWorld(id,bounds)}
    // The next building revision can take over a key before the previous
    // lease ends. Cover both positions through the final restoration.
    if(!mask.bounds.containsBox(bounds)){
      mask.remove()
      mask.remove=this.solver.replaceWorld(id,mask.bounds.union(bounds))
    }
    mask.count++;this.masks.set(id,mask)
    return ()=>{if(!--mask.count){mask.remove();this.masks.delete(id)}}
  }
  private clearSight?:()=>void
  private unsubscribe?:()=>void
  private stopped=false
  private previous?:Bounds
  private interaction?:ReturnType<typeof contacts>
  get input(){return this.interaction??=contacts(this.ctx,()=>this.live(),this.note)}
  constructor(ctx:Context){
    this.street=streets(ctx,this);this.ctx=ctx;this.materials=new DoorMaterials(ctx.get<DamageModel>('damage-model'));this.handling=ctx.get<DoorHandling>('door-handling')
    this.solver=ctx.get<PhysicsService>('physics-and-ragdoll')
    if(accepts(ctx.saved))for(const s of ctx.saved)this.saved.set(s.key,s)
  }
  private note=(bank:Mechanism,p:Pose,event:string,details:object={})=>{
    const value=Object.freeze({event,key:p.m.key,time:bank.time,q:p.q,revision:p.revision,generation:bank.generation,details})
    for(const [fn,key] of this.observers)if(!key||key===p.m.key)try{fn(value)}catch{/* isolate consumers */}
  }
  subscribe(key:string,fn:(n:Notice)=>void){
    this.observers.set(fn,key)
    return ()=>{this.observers.delete(fn)}
  }
  live(){return Array.from(this.active.values()).flatMap(s=>s.records)}
  private forKey(key:string){return this.live().find(r=>r.bank.find(key))?.bank}
  read(key:string){return this.forKey(key)?.read(key)}
  releases(key:string){
    const bank=this.forKey(key)
    if(bank)return bank.damage?.history(bank.find(key)!)?.releases??[]
    return structuredClone(this.saved.get(key)?.damage?.releases??[])
  }
  parts(key:string){return this.forKey(key)?.parts(key)??[]}
  aperture(key:string,body:Volume){return this.forKey(key)?.aperture(key,body)}
  sweep(key:string,from:number,to:number){return this.forKey(key)?.sweep(key,from,to)}
  request(...args:Parameters<Mechanism['request']>){return this.forKey(args[0])?.request(...args)}
  power(key:string,value:boolean){this.forKey(key)?.operator?.setPower(value)}
  schedule(key:string,locked:boolean){this.forKey(key)?.operator?.schedule(locked)}
  grant(key:string,actor:string,side:number,until:number){return this.forKey(key)?.operator?.allow(actor,side,until)}
  sensor(key:string,body:Parameters<import('./operator.ts').Operator['sense']>[0]){return this.forKey(key)?.operator?.sense(body)}
  apply(...args:Parameters<Mechanism['apply']>){return this.forKey(args[0])?.apply(...args)}
  bindFoley(key:string,owner:import('./sound.ts').Foley){
    return this.live().find(r=>r.bank.find(key))?.sound.bind(owner)
  }
  audit(city:string){
    return this.live().filter(r=>r.bank.assembly.cut.city===city).map(({bank,model,fixture})=>({
      key:bank.assembly.options.key,fixture,draws:model.draws,triangles:bank.leaves.reduce((n,p)=>n+p.m.triangles,0),
      exclusion:bank.assembly.options.exclusion})).sort((a,b)=>a.key.localeCompare(b.key))
  }
  private volumes(){
    const {player:p,people}=this.ctx
    return [{id:'player',x:p.x,y:p.y,z:p.z,r:.30,h:1.74},...people.selected.map(a=>
      ({id:String(a.id),x:a.x,y:a.y,z:a.z,r:.30,h:1.74}))]
  }
  private publish(){
    const {physics,sound}=this.ctx,rows=this.live()
    if(!rows.length){
      this.clearSight?.();this.clearSight=undefined
      this.unsubscribe?.();this.unsubscribe=undefined
      if(physics.homeDoors===this.previous)physics.homeDoors=undefined
      this.previous=undefined;this.interaction?.dispose();this.interaction=undefined;return
    }
    void this.input
    this.clearSight??=sight(physics,this.solver)
    this.unsubscribe??=this.solver.beforeStep((_,tick)=>{
      for(const {bodies,manual} of this.live())if(!manual)bodies.step(tick)
    },'tick')
    const grid=new Bounds()
    for(const {bodies} of rows)bodies.project(grid,sound.service)
    physics.homeDoors=this.previous=grid
  }
  refresh(){
    for(const {model,sound} of this.live()){model.update();sound.update()}
    this.publish()
  }
  private remember(records:Installed[]){
    for(const r of records)if(!r.fixture)for(const s of r.bank.save())this.saved.set(s.key,s)
  }
  save(){this.remember(this.live());return Array.from(this.saved.values())}
  update(seconds:number){
    this.street.update(!this.live().some(r=>r.fixture))
    if(!this.active.size)return
    this.input.step(seconds)
    for(const r of this.live())r.sound.update()
  }
  bind(owner:string,revision:number,records:Cut[],options:Lease={fixture:false}){
    const prior=this.active.get(owner),loading=this.inflight.get(owner)
    if(this.stopped||!owner||!records.length||!Number.isSafeInteger(revision)||
      revision<=Math.max(loading?.revision??0,prior?.revision??0))throw Error('Invalid owner revision')
    if(prior)this.remember(prior.records)
    const cuts=records.map(c=>{
      const key=c.legacy?.key??JSON.stringify(['waterloo-walk',c.city,c.building,c.unit,c.level,c.opening,'main','main','leaf'])
      const v=!options.fixture&&this.saved.get(key)?.variant
      // A change in tenancy or survey year must not reroll damaged stock.
      return !v?{...c,frame:{...c.frame}}:{...c,frame:{...c.frame},stock:c.stock??v.stock,hand:c.hand??v.hand,
        paint:c.paint??v.paint,panels:c.panels??v.panels,storm:c.storm??v.storm}
    })
    const choices=cuts.map(c=>select(c,options.bucket)),keys=new Set(choices.map(o=>o.key))
    const conflict=()=>this.live().some(r=>!prior?.records.includes(r)&&keys.has(r.bank.assembly.options.key))
    if(keys.size!==cuts.length||conflict())throw Error('Conflicting opening')
    loading?.abort.abort()
    const abort=new AbortController(),{signal}=abort,entry={revision,abort}
    this.inflight.set(owner,entry)
    // A single real-time budget covers the whole owner set. If the tab
    // sleeps across a deadline, don't grant it another full timeout on wake.
    const load=async()=>{
      const deadline=performance.now()+18000
      for(let attempt=0;;attempt++){
        signal.throwIfAborted()
        const end=Math.min(deadline,performance.now()+8000)
        if(end<=performance.now())throw Error('Frontage deadline expired')
        const clock=new AbortController(),attemptSignal=AbortSignal.any([signal,clock.signal])
        const timer=setTimeout(()=>clock.abort(),Math.ceil(end-performance.now()))
        const stocks:Installed['stock'][]=[]
        const check=()=>{
          attemptSignal.throwIfAborted()
          if(performance.now()>=end)throw Error('Frontage deadline expired')
        }
        const stage=async()=>{
          for(const [i,cut] of cuts.entries()){
            await cut.stage?.(attemptSignal)
            check()
            const stock=await prepare(this.ctx,choices[i],attemptSignal,options.fixture&&!cut.legacy)
            try{check()}catch(error){stock.release();throw error}
            stocks.push(stock)
          }
          return stocks
        }
        try{
          return await Promise.race([stage(),new Promise<never>((_,reject)=>
            attemptSignal.addEventListener('abort',()=>reject(attemptSignal.reason),{once:true}))])
        }catch(error){
          clock.abort()
          for(const s of stocks)s.release()
          if(signal.aborted||attempt||performance.now()>=deadline)throw error
          await new Promise<void>((resolve,reject)=>{
            const backoff=setTimeout(done,Math.min(2000,deadline-performance.now()))
            function done(){signal.removeEventListener('abort',cancel);resolve()}
            function cancel(){clearTimeout(backoff);reject(signal.reason)}
            signal.addEventListener('abort',cancel,{once:true})
          })
        }finally{clearTimeout(timer)}
      }
    }
    const release=()=>{
      abort.abort()
      if(this.inflight.get(owner)===entry)this.inflight.delete(owner)
      const current=this.active.get(owner)
      if(current?.release!==release){clean();return}
      this.remember(current.records);this.active.delete(owner)
      clean();this.publish()
    }
    const releases:(()=>void)[]=[]
    function clean(){for(const fn of releases.splice(0).reverse())fn()}
    const ready=(async()=>{
      try{
        const stocks=await load()
        for(const stock of stocks)releases.push(stock.release)
        signal.throwIfAborted()
        if(conflict())throw Error('Late conflicting owner')
        if(prior)this.remember(prior.records)
        const next:Installed[]=[],generation=++this.generation
        for(const [i,c] of cuts.entries()){
          const stock=stocks[i],a=fit(c,stock.catalogue,options.bucket)
          if(options.fixture)a.options.wear='used'
          const saved=options.session?.saved??(options.fixture?[]:Array.from(this.saved.values()))
          const bank=new Mechanism(a,generation,saved)
          releases.push(()=>bank.dispose())
          if(c.legacy&&!saved.some(s=>s.key===bank.named('main')!.m.key))bank.named('main')!.q=c.legacy.current()
          const damage=new Damage(bank,options.session?.materials??this.materials,saved)
          if(!options.fixture)damage.checkpoint=()=>this.ctx.checkpoint()
          bank.listener=e=>this.note(bank,bank.find(e.key)!,e.event,{reason:e.reason,actor:e.actor,parts:e.parts,incident:e.incident})
          bank.occupants=options.occupants??(()=>this.volumes())
          const model=graphics(bank,stock)
          releases.push(model.dispose)
          if(options.fixture&&!c.legacy)releases.push(bay(bank,stock,model.parent))
          const bodies=new Bodies(bank,this.solver,options.fixture,
            (x,z)=>this.ctx.plan.floor(x,z,false))
          releases.push(()=>bodies.dispose())
          const sound=sounds(this.ctx,bank,()=>++this.serial,()=>++this.noise,(p,cue)=>this.note(bank,p,'sound',{cue}))
          releases.push(()=>sound.dispose(),()=>{
            if(this.interaction?.attempt?.bank===bank)this.input.cancel('unload')
          })
          bank.changed=()=>{
            const p=bank.named('main')!
            c.legacy?.setFraction(p.q);c.legacy?.maskParts(p.missing)
            model.update();this.publish()
          }
          next.push({bank,stock,bodies,sound,model,fixture:options.fixture,manual:!!options.manual})
        }
        const binding=this.handling.bind(id+'/'+owner,revision,next.flatMap(({bank})=>
          bank.leaves.filter(p=>p.m.mass).map(p=>({key:p.m.key,exterior:bank,force:bank.damage,storefront:bank.assembly.cut.storefront}))))
        releases.push(binding.release)
        await binding.ready
        signal.throwIfAborted()
        for(const c of cuts)if(c.legacy)releases.push(this.mask(c.legacy.mask,c),c.legacy.restore)
        this.active.set(owner,{records:next,revision,release})
        for(const r of next)this.ctx.scene.add(r.model.parent)
        prior?.release()
        for(const {bank} of next){
          const p=bank.named('main')!,legacy=bank.assembly.cut.legacy
          if(legacy){legacy.setFraction(p.q);legacy.maskParts(p.missing)}
        }
        this.publish()
        for(const r of next)this.note(r.bank,r.bank.named('main')!,'ready')
      }catch(e){
        clean()
        if(!signal.aborted&&prior&&this.active.get(owner)===prior)
          for(const {bank} of prior.records)this.note(bank,bank.named('main')!,'failed',{revision,reason:String(e)})
        throw e
      }
      finally{if(this.inflight.get(owner)===entry)this.inflight.delete(owner)}
    })()
    return {ready,release}
  }
  dispose(){
    if(this.stopped)return
    this.stopped=true
    this.street.update(false)
    for(const e of this.inflight.values())e.abort.abort()
    for(const group of Array.from(this.active.values()))group.release()
    this.interaction?.dispose();this.observers.clear();this.materials.dispose()
  }
}
