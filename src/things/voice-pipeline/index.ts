import {casting,table,type Role} from './cast.ts'
import {cursor,containing,weights,rate,type Weights} from './timing.ts'
import {Library,group,type Assets,type Take,type Prepared} from './library.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import type {AudioService,Cue,Handle,Point,Instrument,MixInfo} from '../audio-system/index.ts'
import type {Captions,Lease} from '../subtitles-and-captions/index.ts'
import {resolve,type Reference} from '../localized-text-system/index.ts'
export type {Assignment,Role} from './cast.ts'
export type {Pose,Weights,Score} from './timing.ts'
export type {Take} from './library.ts'

export const owner='voice-pipeline'
export type Request=Readonly<{producer:string,serial:number,occurrence:string,exchange:string,
  speaker:string,line:Reference,original:string,language:string,style?:string,addressee:'player'|'other'|'public',
  priority:0|10|20|30|40,body:object,point:()=>Point|undefined,valid:()=>boolean,replace?:boolean}>
export type Token=Readonly<{state:'requested'|'started'|'ended',reason:string,move:()=>boolean,
  interrupt:(reason?:string)=>boolean,dispose:()=>boolean}>
export type Notice=Readonly<{event:'requested'|'started'|'phrase'|'changed'|'ended',token:Token,speaker:string,
  cast?:string,line:string,take?:string,sequence?:number,sample:number,duration:number,reason:string,phrase?:string}>
export type Mouth=Readonly<{body:object,sequence:number,take:string,sample:number,weights:Weights}>
type Turn={request:Request,key:string,token:Token,state:Token['state'],reason:string,cast?:string,
  take?:Take,handle?:Handle,lease?:Lease,prepared?:Prepared,sequence?:number,sample:()=>number,phrase?:string,
  variation?:string,next?:number,bound?:Mouth,finished?:string,started?:boolean}
type Options={residents:Residents,audio:AudioService,captions:Captions,assets:Assets,
  takes:readonly Take[],saved:unknown,checkpoint:()=>void,enabled:()=>boolean,signal:AbortSignal,
  roles?:readonly Role[],reference?:boolean}
const valid=(s:string)=>typeof s==='string'&&!!s.trim()
const rest=Object.freeze({rest:1})
const keyFor=(r:Request,key:string,style:string)=>group(key,r.style??style,r.language,r.line)
let generations=0
export class Voices {
  private generation=++generations
  private options:Options
  private casting:ReturnType<typeof casting>
  private library:Library
  private live=new Map<string,Turn>()
  private tokens=new WeakMap<Token,Turn>()
  private reservations=new Map<string,{exchange:string,lease:Lease,key:string}>()
  private listeners=new Set<(n:Notice)=>void>()
  private serials=new Map<string,number>()
  private cursors=new Map<string,number>()
  private misses=new Map<string,number>()
  private remove:(()=>void)[]=[]
  private stopped=false
  private dispatching=false
  private occupied=new Set<string>()
  constructor(options:Options){
    this.options=options
    const {residents,assets,captions,audio,signal,saved,checkpoint,roles}=options
    this.casting=casting(residents,saved,checkpoint,roles??table)
    this.library=new Library(assets,options.takes,options.reference)
    this.remove.push(audio.observe(cue=>{
      if(cue.owner!==owner)return
      this.dispatching=true
      try{this.receive(cue)}finally{this.dispatching=false}
    }),residents.subscribe(undefined,event=>{
      for(const id of event.ids)if(event.kinds.includes('fact')&&residents.fact(id,'population-synthesis','casting'))this.casting.preserve(id)
      for(const t of this.live.values()){
        if(!this.eligible(t.request))this.finish(t,'ineligible')
        else if(t.sequence&&t.lease){
          const occurrence=t.lease.current(t.sequence)
          if(occurrence)t.lease.update(t.sequence,{name:()=>residents.known('player',t.request.speaker)?.name},occurrence)
        }
      }
    }),assets.subscribe(event=>{
      if(event.event!=='revoked')return
      for(const t of this.live.values())if(t.take?.asset===event.assetId)this.finish(t,'revoked')
    }))
    signal.addEventListener('abort',this.stop,{once:true})
    if(!captions.read().ready)this.clear('not ready')
  }
  cast=(id:string)=>this.casting.cast(id)
  save=()=>this.casting.save()
  coverage=()=>({...this.library.status(),cached:this.casting.size(),live:this.live.size,registrations:this.occupied.size,
    reference:!!this.options.reference,slots:(this.options.roles??table).length,misses:Object.fromEntries(this.misses)})
  subscribe(fn:(n:Notice)=>void){
    if(!this.stopped)this.listeners.add(fn)
    return ()=>this.listeners.delete(fn)
  }
  mouth(token:Token){
    const t=this.tokens.get(token)
    if(t?.bound&&this.options.residents.forBody(t.bound.body)===t.request.speaker)return t.bound
  }
  private emit(t:Turn,event:Notice['event']){
    const n:Notice=Object.freeze({event,token:t.token,speaker:t.request.speaker,cast:t.cast,line:t.request.line?.key,
      take:t.take?.take,sequence:t.sequence,sample:t.bound?.sample??0,duration:t.take?.score.frames??0,
      reason:t.reason,phrase:t.phrase})
    for(const fn of [...this.listeners])try{fn(n)}catch{/* An observer cannot own the turn. */}
  }
  private eligible(r:Request){
    try{
      const {residents}=this.options,p=residents.get(r.speaker)
      return !!p&&p.death===undefined&&!p.conditions.some(c=>['unconscious','incapacitated'].includes(c.key)&&
        (c.end===null||c.end>residents.minute()))&&residents.forBody(r.body)===r.speaker&&r.valid()
    }catch{return false}
  }
  private match(r:Request){
    const c=this.cast(r.speaker)
    if(c.reason||!c.key||!c.style||!c.languages.includes(r.language))return
    const set=this.library.set(keyFor(r,c.key,c.style))
    if(!set||set[0].original!==r.original||r.language==='en'&&set[0].accent!==c.accent)return
    return set
  }
  async prepare(r:Request,signal?:AbortSignal){
    if(this.stopped||signal?.aborted||!this.options.enabled())return 'disabled'
    const {residents,captions}=this.options
    if(!residents.get(r.speaker))try{await residents.loadIdentity(r.speaker)}catch{return 'unknown resident'}
    if(this.stopped||signal?.aborted||!this.eligible(r))return 'ineligible'
    const set=this.match(r)
    if(!set)return 'missing rendition'
    const results=await Promise.all(set.map(t=>this.library.warm(t,signal)))
    if(this.stopped||signal?.aborted||!this.eligible(r))return 'cancelled'
    if(!this.options.enabled()||!captions.read().ready)return 'disabled'
    return results.find(v=>v!=='ready')??'ready'
  }
  private pose(t:Turn,admitted=false){
    if(!t.sequence||!t.take||t.state!=='started')return
    const sample=t.sample(),{score,take}=t.take
    t.bound=Object.freeze({body:t.request.body,sample,sequence:t.sequence,take,weights:weights(score,sample)})
    if(admitted)this.emit(t,'started')
    if(t.state!=='started')return
    const phrase=score.phrases[containing(score.phrases,sample)]?.id
    if(phrase!==t.phrase){
      t.phrase=phrase
      if(phrase)this.emit(t,'phrase')
    }
  }
  private receive(cue:Cue){
    const t=this.live.get(cue.key)
    if(!t)return
    if(cue.phase==='start'&&t.state==='requested'&&cue.active&&Number.isFinite(cue.gain)&&cue.gain>0){
      t.sequence=cue.sequence;t.state='started'
      if(t.variation)this.cursors.set(t.variation,t.next!)
      this.forget(t.request.speaker)
      this.pose(t,true)
    }else if(cue.phase==='end'&&cue.sequence===t.sequence){
      this.finish(t,!cue.interrupted&&t.finished==='complete'?'complete':t.finished==='underrun'?'underrun':'interrupted')
    }
  }
  private forget(id:string){
    const old=this.reservations.get(id)
    if(!old)return
    this.reservations.delete(id)
    old.lease.dispose()
    this.occupied.delete(old.key)
  }
  close(exchange:string){
    for(const t of this.live.values())if(t.request.exchange===exchange)this.finish(t,'closed')
    for(const [id,v] of this.reservations)if(v.exchange===exchange)this.forget(id)
  }
  private finish(t:Turn,reason:string){
    if(t.state==='ended')return false
    const natural=reason==='complete'&&t.finished==='complete'
    t.state='ended';t.reason=reason
    if(this.live.get(t.key)===t)this.live.delete(t.key)
    if(t.bound)t.bound=Object.freeze({...t.bound,sample:natural?t.take!.score.frames:t.sample(),weights:rest})
    if(t.lease&&t.sequence&&!natural){
      const current=t.lease.current(t.sequence)
      if(current)t.lease.interrupt(t.sequence,reason,current)
    }
    if(natural&&t.lease){
      if(this.reservations.size>=8)this.forget(this.reservations.keys().next().value!)
      this.reservations.set(t.request.speaker,{key:t.key,exchange:t.request.exchange,lease:t.lease})
    }else t.lease?.dispose()
    const cleanup=()=>{
      t.handle?.dispose()
      if(!t.started)t.prepared?.lease.dispose()
      if(!natural)this.occupied.delete(t.key)
      t.handle=undefined;t.prepared=undefined;t.lease=undefined
    }
    if(this.dispatching)queueMicrotask(cleanup)
    else cleanup()
    this.emit(t,'ended')
    return true
  }
  private move(t:Turn){
    if(t.state==='ended'||!t.handle||this.dispatching)return false
    try{
      const point=this.eligible(t.request)&&t.request.point()
      if(point&&t.handle.move(point))return true
    }catch{/* Lost body or invalid transform. */}
    this.finish(t,'ineligible')
    return false
  }
  speak(r:Request):Token{
    const token:Token=Object.freeze({get state(){return t.state},get reason(){return t.reason},
      move:()=>this.move(t),interrupt:(reason='interrupted')=>this.finish(t,reason),dispose:()=>this.finish(t,'disposed')})
    const t:Turn={request:r,key:'',token,state:'requested',reason:'',sample:()=>0}
    this.tokens.set(token,t)
    const miss=(reason:string)=>{
      if(!this.stopped){
        const category=reason.includes(':')?'load failed':reason
        this.misses.set(category,(this.misses.get(category)??0)+1)
      }
      this.finish(t,reason)
      return token
    }
    if(this.stopped||this.dispatching)return miss('unavailable')
    if(!Number.isSafeInteger(r.serial)||r.serial<=0||![r.producer,r.occurrence,r.exchange,r.speaker,r.original,r.language,r.line?.key].every(valid)||
      !r.body||typeof r.valid!=='function'||typeof r.point!=='function'||![0,10,20,30,40].includes(r.priority))return miss('malformed')
    if(!['player','public','other'].includes(r.addressee))return miss('malformed')
    try{
      const result=resolve(r.line,'en-CA')
      if(result.fallback||result.channel!=='speech')return miss('malformed')
    }catch{return miss('malformed')}
    if((this.serials.get(r.producer)??0)>=r.serial)return miss('stale')
    this.serials.set(r.producer,r.serial)
    t.cast=this.cast(r.speaker).key
    this.emit(t,'requested')
    if(t.state==='ended')return token
    for(const old of this.live.values()){
      const prior=old.request
      if(r.producer===prior.producer&&r.occurrence===prior.occurrence)return miss('duplicate')
      if(prior.speaker!==r.speaker)continue
      if(r.priority<=prior.priority&&!(r.replace&&r.producer===prior.producer&&r.exchange===prior.exchange))return miss('busy')
      this.finish(old,'replaced')
    }
    const {audio,captions,residents,enabled}=this.options
    if(!enabled()||audio.muted('speech')||!captions.read().ready)return miss('disabled')
    if(!this.eligible(r))return miss('ineligible')
    try{
      const point=r.point()
      if(!point)return miss('missing point')
      const set=this.match(r)
      if(!set)return miss('missing rendition')
      const variation=JSON.stringify([r.speaker,r.line.key,r.language,set[0].style])
      const i=(this.cursors.get(variation)??seed(r.speaker))%set.length
      const take=t.take=set[i],prepared=t.prepared=this.library.take(take)
      if(!prepared)return miss(this.library.gaps.get(take.asset)??'pending')
      t.variation=variation;t.next=(i+1)%set.length
      if(this.live.size>=8){
        const lowest=[...this.live.values()].reverse().sort((a,b)=>a.request.priority-b.request.priority)[0]
        if(lowest.request.priority>=r.priority)return miss('capacity')
        this.finish(lowest,'displaced')
      }
      let slot=0
      const prefix=this.generation+'/'
      while(this.occupied.has(prefix+slot))slot++
      const key=t.key=prefix+slot
      this.occupied.add(key)
      let origin=0
      const instrument:Instrument=(ctx,input,time,offset)=>{
        origin=time-offset
        if(!this.eligible(r))throw Error('Stale speaker')
        t.sample=()=>cursor(ctx.currentTime,time,offset,take.score.frames)
        prepared.end=(reason)=>{t.finished=reason;prepared.lease.dispose()}
        const source=prepared.play.instrument(ctx,input,time,offset)
        t.started=true
        return source
      }
      const segments=take.score.phrases.map(({id,start,end,line,language,original})=>{
        const textKey=line.key
        return {id,onset:start/rate,end:end/rate,textKey,language,original,fields:line.args}
      })
      t.lease=captions.attach(owner,key,{channel:'speech',role:'resident',exchange:r.exchange,addressee:r.addressee,
        name:()=>residents.known('player',r.speaker)?.name,language:r.language,original:r.original,fields:r.line.args,
        segments,programme:()=>t.sample()/rate})
      const textKey=take.line.key
      // Only release recordings have a production catalogue entry. The
      // isolated procedural rehearsal still supplies address and timing.
      const mix:MixInfo={address:r.addressee,occurrence:r.occurrence,
        role:r.addressee==='player'?'addressed':'ordinary',
        record:this.options.reference?undefined:{assetId:take.asset,revision:take.revision,category:'speech',
          lufs:prepared.lease.lufs},
        spoken:{
          // Immutable one-shot timeline. The mixer observes whole stops via
          // its own admission end. This source never seeks or edits phrases.
          subscribe:()=>()=>{},
          read(time,sequence){
            if(t.state==='ended'||t.sequence!==undefined&&t.sequence!==sequence)return
            const sample=cursor(time,origin,0,take.score.frames)
            const i=take.score.phrases.findIndex(p=>p.end>sample)
            const p=take.score.phrases[i]
            if(!p)return {revision:0,occurrence:segments.length,active:false}
            const active=sample>=p.start
            return {revision:0,occurrence:i+1,active,phrase:active?p.id:undefined,
              next:origin+(active?p.end:p.start)/rate}
          }
        }}
      t.handle=audio.register(owner,key,{asset:{instrument},point,bus:'speech',gain:1,r:2,R:32,send:1,mix,
        priority:r.priority,kind:'resident',speaker:r.speaker,textKey,language:r.language})
      this.live.set(key,t)
      const requested=t.handle.start()
      // Replenish this one-use window, including after a rejected start.
      // A later request alone can use it. Mixer admission owns variation.
      if(!this.stopped)void this.library.warm(take)
      if(!requested)return miss('dropped')
      return token
    }catch{return miss('failed')}
  }
  update(){
    for(const t of this.live.values()){
      if(!t.handle?.requested)this.finish(t,'dropped')
      else if(!this.options.enabled())this.finish(t,'disabled')
      else if(this.move(t)&&t.state==='started'){this.pose(t);this.emit(t,'changed')}
    }
  }
  unload(id:string){
    for(const t of this.live.values())if(t.request.speaker===id)this.finish(t,'unloaded')
    this.forget(id)
    const key=this.cast(id).key
    if(key)this.library.unload(key)
  }
  clear(reason='cancelled'){
    for(const t of this.live.values())this.finish(t,reason)
    for(const id of this.reservations.keys())this.forget(id)
    this.library.clear()
  }
  stop=()=>{
    if(this.stopped)return
    this.stopped=true
    this.clear('disposed')
    for(const fn of this.remove.splice(0).reverse())fn()
    this.listeners.clear()
  }
}
