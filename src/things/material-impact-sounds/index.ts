import {registration,name,type ImpactPort} from './ports.ts'
export type {ImpactPort,Contact,Notice} from './ports.ts'
import {sustain,rates,validateMotion} from './motion.ts'
import {Travel,state,type Moving,type Sample,type Track} from './travel.ts'
import {distanceGain,type AudioService,type Handle as Voice,type Cue,type Point} from '../audio-system/index.ts'
import type {SoundAssets,Occurrence} from '../sound-asset-pipeline/index.ts'
import type {PhysicsService,Handle,Event,Vec} from '../physics-and-ragdoll/service.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import {rows,play,clear,validate,type Strike,type Face} from './bank.ts'
export type {Face,Strike}

const owner='material-impact-sounds'
const ascii=(a:string,b:string)=>a<b?-1:a>b?1:0
const free=(mode?:string)=>mode==='awake'||mode==='sleeping'
const ground:Record<string,Face>={
  asphalt:'concrete',pavers:'concrete',road:'concrete',hard:'concrete',wall:'concrete',
  steel:'sheet',tile:'ceramic',ice:'ceramic',carpet:'fabric',gravel:'soil',bed:'soil',stoneDust:'soil',
  dirt:'soil',mud:'soil',grass:'soil',turf:'soil',litter:'soil',sand:'soil',snow:'soil',
  flesh:'fabric',tempered:'glass',laminated:'glass',upholstery:'fabric',masonry:'concrete',drywall:'cardboard',metal:'sheet'
}
export function material(raw:string,part:string,who:string):Face|undefined{
  if(Object.hasOwn(rows,raw))return raw as Face
  if(/glass|pane\b|windscreen|screen/i.test(part))return 'glass'
  if(who==='cars'&&/hood|chassis|panel/.test(part))return 'sheet'
  if(who==='throws')return 'paper'
  const object=(who+' '+part).toLowerCase()
  if(/\b(sole|tyre|tire)\b/.test(object))return 'rubber'
  if(/\b(phone|phones|bin|bins)\b/.test(object))return 'plastic'
  if(/\bbottles?\b/.test(object))return 'glass'
  if(/\b(clothing|cloth|flesh)\b/.test(object))return 'fabric'
  if(/\b(carton|corrugated)\b/.test(object))return 'cardboard'
  if(/\btimber\b/.test(object))return 'wood'
  if(/\b(rail|railing|post|frame)\b/.test(object))return 'pipe'
  const [,base,snow,ice]=/^([\s\S]*?)(?:-snow-(\d+)-ice-(\d+))?$/.exec(raw.replace(/^ground-/,''))!
  if(+ice>=5)return 'ceramic'
  if(+snow>=5)return 'soil'
  if(Object.hasOwn(rows,base))return base as Face
  return Object.hasOwn(ground,base)?ground[base]:undefined
}
export function strength(c:number,E:number){
  if(!Number.isFinite(c)||!Number.isFinite(E)||c<.2||E<.01)return
  const logMass=1+Math.log2(E)-2*Math.log2(c)
  return {gain:Math.min(1,(E/64)**.25),firm:E>=4,pitch:2**(-Math.max(-2,Math.min(6,logMass))/12)}
}
export type Hit={key:string,actor:string,owner?:string,level?:number,time:number,point:Point,pair:readonly [Face,Face],player:boolean,
  closing:number,energy:number,parts?:string[],raw?:string[],pointSpeeds?:boolean,group?:string,fail?:boolean,
  handles?:Handle[],inferred?:boolean[],step?:number,impulse?:number,normal?:Vec}
type Shot=Hit&Strike&{gain:number}
type Entry={shot:Shot,track?:Track,graph?:ReturnType<typeof sustain>,choice:Occurrence,handle:Voice,take?:number,sequence?:number}
export type Decision=Readonly<Hit&Partial<Shot>&{phase:'resolved'|'suppressed'|'admitted'|'ended',family:'hit'|'roll'|'scrape',q?:number,attack?:boolean,slip?:number,travel?:number,
  reason?:string,take?:number,mixerGain?:number,sequence?:number,audioTime?:number}>
const faceKey=(h:Handle,p:string)=>JSON.stringify([h.owner,h.id,h.generation,p])
function frozen<T>(v:T){Object.freeze(v);return v}
function snapshot(hit:Hit){
  const {handles,normal,parts,raw,inferred}=hit
  // The solver sends flat, frozen contact data. Copy even its handles so
  // a trace cannot be used to control a body. Injected reports can have
  // extra fields and arrive with a cloned, unfrozen normal.
  if(!handles||!normal||!Object.isFrozen(normal)||!parts||!raw||!inferred)return freeze(structuredClone(hit))
  return {...hit,point:frozen({...hit.point}),pair:frozen([...hit.pair] as [Face,Face]),
    handles:frozen(handles.map(h=>frozen({...h}))),normal:frozen([...normal] as Vec),
    parts:frozen(parts.slice()),raw:frozen(raw.slice()),inferred:frozen(inferred.slice())}
}
function infer(owner:string,part:string,raw:string,profile?:string){
  const face=(profile===undefined?undefined:material(profile,part,owner))??material(raw,part,owner)
  return Object.freeze({material:face??'concrete',source:profile?'damage':face?'mapping':'fallback',inferred:!profile,raw,part,owner})
}

export class MaterialImpacts {
  private fractures?: (receipt:string)=>void
  private forwarded=new Set<string>()
  onFracture(fn:(receipt:string)=>void){
    if(this.fractures||this.stopped)return
    this.fractures=fn
    return ()=>{if(this.fractures===fn)this.fractures=undefined}
  }
  // A false result leaves the window owner's local break cue in charge.
  fracture(receipt:string){
    if(!name(receipt)||!this.fractures)return false
    if(this.forwarded.has(receipt))return true
    this.forwarded.add(receipt)
    try{this.fractures(receipt);return true}
    catch{this.forwarded.delete(receipt);return false}
  }
  private ports=new Map<string,ImpactPort>()
  private token=0
  register(owner:string,generation:number){
    if(!this.solver||!name(owner)||!Number.isSafeInteger(generation)||generation<0)return
    const id=JSON.stringify([owner,generation])
    if(this.ports.has(id))return
    const port=registration(this,owner,generation,++this.token,()=>this.ports.delete(id))
    this.ports.set(id,port)
    return port
  }
  private travel=new Travel()
  private solver?:PhysicsService
  private generation=0
  private off:(()=>void)[]=[]
  private receipts=new Set<string>()
  private deferred:(()=>void)[]=[]
  private dispatching=false
  submitContact(commit:()=>void){
    if(this.dispatching)this.deferred.push(commit)
    else commit()
  }
  private queue:Hit[]=[]
  private live=new Map<string,Entry>()
  private observers=new Set<(e:Decision)=>void>()
  private bindings=new Map<string,{revision:number,face:Face,substrate?:Face}>()
  private mapped=new WeakMap<Handle,ReturnType<typeof infer>>()
  private audio:AudioService
  private assets:SoundAssets
  private clock:()=>number
  private damage?:DamageModel|(()=>DamageModel|undefined)
  private context?:AudioContext
  private seed=0
  private stopped=false
  constructor(audio:AudioService,assets:SoundAssets,clock:()=>number,damage?:DamageModel|(()=>DamageModel|undefined)){
    validate();validateMotion()
    this.audio=audio;this.assets=assets;this.clock=clock;this.damage=damage
  }
  bind(h:Handle,part:string,revision:number,face:Face,substrate?:Face){
    if(!this.solver||!name(h?.owner)||!name(h.id)||!Number.isSafeInteger(h.generation)||!name(part)||
      substrate!==undefined&&!Object.hasOwn(rows,substrate))return
    const key=faceKey(h,part),record={revision,face,substrate}
    if(!part||!Number.isSafeInteger(revision)||revision<1||!Object.hasOwn(rows,face)||
      (this.bindings.get(key)?.revision??0)>=revision)return
    this.bindings.set(key,record)
    return ()=>{if(this.bindings.get(key)===record)this.bindings.delete(key)}
  }
  resolve(h:Handle,part:string,point:Vec,raw:string){
    const binding=this.bindings.size&&this.bindings.get(faceKey(h,part))
    if(binding){
      const revision=this.solver?.motion?.(h)?.revision??this.solver?.read?.(h)?.revision
      if(revision===undefined||revision<=binding.revision)
        return Object.freeze({material:binding.face,source:'binding',inferred:false})
      if(revision>binding.revision&&binding.substrate&&raw===binding.substrate)
        return Object.freeze({material:binding.substrate,source:'substrate',inferred:false})
    }
    if(Object.hasOwn(rows,raw))return Object.freeze({material:raw as Face,source:'physical',inferred:false})
    const damage=typeof this.damage==='function'?this.damage():this.damage
    const surface=damage?.surface(h,part,point)
    const profile=surface&&damage?.readPart(surface.key)?.profile
    if(profile!==undefined)return infer(h.owner,part,raw,profile)
    // Bindings and damage depend on the current revision and contact point.
    // Only the name-based mapping can be reused across solved steps.
    const last=this.mapped.get(h)
    if(last&&last.part===part&&last.raw===raw&&last.owner===h.owner)return last
    const face=infer(h.owner,part,raw)
    this.mapped.set(h,face)
    return face
  }
  observe(fn:(e:Decision)=>void){this.observers.add(fn);return ()=>this.observers.delete(fn)}
  private emit(hit:Hit,phase:Decision['phase'],reason?:string,e?:Entry,cue?:Cue){
    if(!this.observers.size)return
    for(const fn of this.observers)try{
      fn(frozen({...snapshot(hit),phase,family:(hit as Moving).family??'hit',reason,take:e?.take,
        sequence:cue?.sequence,mixerGain:cue?.gain,audioTime:cue?.time}))
    }catch{}
  }
  connect(next:PhysicsService,seed=0){
    if(this.stopped||next===this.solver)return
    this.detach()
    this.seed=seed>>>0;this.solver=next
    const generation=this.generation
    for(const kind of ['slide','roll','sleep','removed','fault','regionMissing','supportChange','contactEnd'] as const)
      this.off.push(next.on(kind,e=>{
        if(generation===this.generation)this.travel.capture(this,next,e)
      }))
    this.off.push(next.on('impact',e=>{
      if(generation===this.generation)this.capture(next,e)
    }),next.on('contactEnd',e=>{if(e.episode&&generation===this.generation)this.receipts.delete(e.episode)}),
    this.audio.observe(cue=>{
      if(generation!==this.generation||cue.owner!==owner)return
      const entry=this.live.get(cue.key)
      if(!entry)return
      if(cue.phase==='start'&&cue.active&&cue.gain>0&&(entry.track?.take!==undefined||this.assets.admit(entry.choice,cue.sequence))){
        entry.sequence=cue.sequence
        if(entry.track)entry.track.take=entry.take
        this.emit(entry.shot,'admitted',undefined,entry,cue)
      }else if(cue.phase==='end'&&entry.sequence===cue.sequence){
        if(entry.track){entry.graph=undefined;return}
        this.emit(entry.shot,'ended',undefined,entry,cue)
        queueMicrotask(()=>{if(this.live.get(cue.key)===entry)this.remove(entry)})
      }
    }))
  }
  private capture(s:PhysicsService,e:Event){
    if(!e.b||!e.episode||this.receipts.has(e.episode)||!e.point||!e.normal||!e.materials||!e.incoming||
      !e.normal.every(Number.isFinite)||!Math.hypot(...e.normal)||!Number.isFinite(e.impulse)||!(e.impulse!>0))return
    this.receipts.add(e.episode)
    const parts=e.contacts?.reduce<typeof e.contacts[number]|undefined>((a,b)=>a&&a.closing>b.closing?a:b,undefined)?.parts??e.parts?.[0]
    if(!parts)return
    const handles=[e.a,e.b]
    const actor=(h:Handle)=>h.owner.startsWith('rig/')||h.owner==='throw-target'
    const rig=handles.findIndex(actor)
    if(rig>=0&&handles[1-rig].id===handles[rig].id&&actor(handles[1-rig]))return
    const speed=e.incoming.map(v=>Math.hypot(...v))
    const a=free(state(s,e.a)?.mode),b=free(state(s,e.b)?.mode)
    const i=a!==b?Number(b):speed[0]!==speed[1]?Number(speed[1]>speed[0]):
      Number(ascii(faceKey(e.a,parts[0]),faceKey(e.b,parts[1]))>0)
    const order=[i,1-i],mover=handles[i],[x,y,z]=e.point
    const faces=order.map(k=>this.resolve(handles[k],parts[k],e.point!,e.materials![k]))
    const pair=faces.map(f=>f.material) as [Face,Face]
    this.queue.push({key:JSON.stringify([this.generation,e.episode]),time:e.time,point:{x,y,z},pair,
      step:e.step,normal:e.normal,impulse:e.impulse,handles:order.map(k=>handles[k]),inferred:faces.map(f=>f.inferred),
      actor:mover.owner==='throws'?'throws/player':JSON.stringify([mover.owner,mover.id]),
      player:handles.some(h=>h.id==='player'||h.owner==='throws'),pointSpeeds:a===b,
      group:rig<0?undefined:JSON.stringify([e.step,handles[rig].id,faceKey(handles[1-rig],parts[1-rig])]),
      energy:e.energy!,closing:e.closing!,raw:order.map(k=>e.materials![k]),parts:order.map(k=>parts[k])})
  }
  inject(hit:Hit){
    if(!this.solver||!hit.key||!hit.actor||hit.time<0||hit.pair.length!==2||
      !hit.pair.every(face=>Object.hasOwn(rows,face))||!hit.normal?.every(Number.isFinite)||!Math.hypot(...hit.normal))return false
    this.queue.push(structuredClone(hit))
    return true
  }
  private remove(e:Entry){
    this.live.delete(e.choice.key)
    this.assets.cancel(e.choice);e.handle.dispose()
  }
  endMotion(parent:string,time:number){
    const t=this.travel.active.get(parent)
    if(time===Infinity&&t)time=t.shot.time
    if(t&&time<t.shot.time)return false
    this.travel.cancel(parent)
    if(!t||t.shot.handles||!Number.isFinite(time)||time<t.shot.time)return false
    this.travel.active.delete(parent)
    this.emit({...t.shot,time},'ended','removed',this.live.get(t.shot.key))
    return true
  }
  motion(row:Sample){
    if(!this.solver||!row.parent||!row.actor||row.pair.length!==2||!row.normal?.every(Number.isFinite)||
      !Math.hypot(...row.normal)||!Number.isSafeInteger(row.step)||row.step<0||
      ![row.time,row.point.x,row.point.y,row.point.z,row.mass,row.slip,row.travel].every(Number.isFinite)||
      row.mass<=0||row.slip<0||row.travel<0||row.time<0||!row.pair.every(f=>Object.hasOwn(rows,f)))return false
    this.travel.add(structuredClone(row))
    return true
  }
  private propose(shot:Shot,track?:Track){
    const {key,point,gain}=shot,choice=track?.choice??{owner,key},audio=this.audio
    const instrument=(c:AudioContext,input:AudioNode,time:number)=>{
      const id=JSON.stringify([owner,...shot.pair,track?.shot.family??'hit',shot.firm])
      const pick=this.assets.select({id,revision:1,ready:[0,1,2,3].map(i=>({id:String(i)})),missing:[]},
        shot.actor,choice,this.seed)
      if(!pick)throw Error('No impact take')
      entry.take=Number(pick.id)
      try{
        this.context=c
        if(track){
          const {elapsed}=track.phase.read(time)
          return entry.graph=sustain(c,input,time,track.shot,entry.take,Math.max(0,time-track.start),
            elapsed*rates[entry.take],track.shot.attack)
        }
        return play(c,input,time,shot,entry.take,false,shot.fail)
      }catch(error){this.assets.cancel(choice);throw error}
    }
    const handle=audio.register(owner,key,{bus:'effects',kind:track?(track.shot.family==='roll'?'material-roll':'material-scrape'):'material-hit',point,gain,r:2,R:32,send:1,priority:0,
      asset:{instrument},mix:{role:shot.player?'player':'ordinary'}})
    const entry:Entry={shot,choice,handle,track}
    this.live.set(key,entry)
    void handle.ready.catch(()=>{})
    handle.start(track?{loop:true}:{loop:false,expires:this.clock()+.04})
  }
  private sweep(){
    for(const e of this.live.values())if(!e.handle.requested){
      if(!e.sequence)this.emit(e.shot,'suppressed',e.take===undefined?'mixer':'instrument',e)
      this.remove(e)
    }
  }
  flush(){
    if(this.dispatching)return
    this.dispatching=true
    try{
      for(const commit of this.deferred.splice(0))commit()
      this.dispatch()
    }finally{this.dispatching=false}
  }
  private dispatch(){
    const batch=this.queue.splice(0)
    this.sweep()
    const now=this.clock()
    if(this.solver)this.travel.flush(this.solver,now,this.generation,(shot,end)=>
      this.emit(shot,end?'ended':'resolved',end,this.live.get(shot.key)))
    if(!batch.length&&!this.travel.active.size){
      if(this.live.size)this.audio.batchLevels(()=>{
        for(const e of this.live.values())if(e.track||!distanceGain(this.audio.pose,e.shot.point))this.remove(e)
      })
      return
    }
    const shots:Shot[]=[],groups=new Map<string,Shot>()
    for(const hit of batch){
      const scale=strength(hit.closing,hit.energy)
      if(!scale||![hit.time,hit.point.x,hit.point.y,hit.point.z].every(Number.isFinite)){
        this.emit(hit,'suppressed','threshold');continue
      }
      const shot={...hit,...scale}
      this.emit(shot,'resolved')
      shots.push(shot)
      if(hit.group){
        const old=groups.get(hit.group)
        if(!old||old.energy<hit.energy||old.energy===hit.energy&&old.key>hit.key)groups.set(hit.group,shot)
      }
    }
    const tracks=[...this.travel.active.values()],ranked:{s:Shot,value:number}[]=[]
    const rank=(s:Shot)=>{
      const value=s.gain*distanceGain(this.audio.pose,s.point)
      if(value>0&&(!s.group||groups.get(s.group)===s||this.live.has(s.key)))ranked.push({s,value})
    }
    for(const e of this.live.values())if(!e.track)rank(e.shot)
    for(const s of shots)rank(s)
    for(const t of tracks)rank(t.shot)
    ranked.sort((a,b)=>Number(b.s.player)-Number(a.s.player)||b.value-a.value||ascii(a.s.key,b.s.key))
    const keep=new Set<Shot>()
    for(let i=0;i<12&&i<ranked.length;i++)keep.add(ranked[i].s)
    this.audio.batchLevels(()=>{
      for(const e of this.live.values()){
        if(e.track)e.shot=e.track.shot
        if(!keep.has(e.shot))this.remove(e)
      }
      for(const t of tracks){
        const s=t.shot
        if(!keep.has(s))continue
        const entry=this.live.get(s.key)
        if(!entry)this.propose(s,t)
        else {
          entry.handle.move(s.point);entry.handle.setGain(s.gain)
          entry.graph?.update(s,now)
        }
      }
      for(const s of shots.sort((a,b)=>a.time-b.time)){
        if(keep.has(s)&&!this.live.has(s.key))this.propose(s)
        else this.emit(s,'suppressed','rank or range')
      }
    })
    this.sweep()
  }
  private detach(){
    this.generation++
    this.fractures=undefined;this.forwarded.clear()
    this.solver=undefined
    for(const port of this.ports.values())port.dispose()
    for(const off of this.off.splice(0))off()
    for(const e of this.live.values())this.remove(e)
    this.travel=new Travel();this.queue=[];this.deferred=[];this.receipts.clear();this.bindings.clear()
    if(this.context)clear(this.context)
    this.context=undefined;this.solver=undefined
  }
  dispose(){this.stopped=true;this.detach();this.observers.clear()}
  disconnect(){this.detach()}
  get voices(){return this.live.size}
  get epoch(){return this.generation}
}

