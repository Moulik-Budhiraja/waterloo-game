import {casting,table,type Role} from './cast.ts'
import {inventory} from './coverage.ts'
import {connect,type Consumer} from './consumers.ts'
import {prepareBreath} from './effort.ts'
import {chunkFrames} from '../sound-asset-pipeline/index.ts'
import {cursor,containing,weights,rate,type Weights,type Phrase} from './timing.ts'
import {Library,group,lineId,verify,type Assets,type Take,type Prepared} from './library.ts'
import {paths,receiver,type Route,type Endpoints} from './routes.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import type {AudioService,Cue,Handle,Point,Instrument,MixInfo} from '../audio-system/index.ts'
import type {Captions,Lease,Occurrence} from '../subtitles-and-captions/index.ts'
import {resolve,type Reference} from '../localized-text-system/index.ts'
export type {Assignment,Role} from './cast.ts'
export type {Pose,Weights,Score,Phrase} from './timing.ts'
export type {Take} from './library.ts'
export type {Route,Receiver,Endpoints} from './routes.ts'
export {consumers,type Consumer,type Port,type TurnInput} from './consumers.ts'
export type {Breath} from './effort.ts'

export const owner='voice-pipeline'
export type Request=Readonly<{producer:string,serial:number,occurrence:string,exchange:string,
  speaker:string,line:Reference,original:string,language:string,style?:string,addressee:'player'|'other'|'public',
  priority:0|10|20|30|40,body?:object,valid:()=>boolean,replace?:boolean,route?:Route,pinnedTake?:string,
  recorded?:boolean,outgoing?:boolean,mirror?:()=>Point|undefined,
  namespace?:'resident'|'service'}> & Endpoints
export type Clock=()=>number
export type Token=Readonly<{state:'requested'|'started'|'ended',reason:string,move:()=>boolean,
  reroute:(route:Route,endpoints?:Endpoints)=>boolean,seek:(revision:number)=>boolean,
  current:()=>Occurrence|undefined,interruptPhrase:(expected?:Occurrence)=>boolean,
  mute:(source:'microphone'|'receiver')=>boolean,interrupt:(reason?:string)=>boolean,dispose:()=>boolean}>
export type Notice=Readonly<{event:'requested'|'started'|'phrase'|'changed'|'ended',token:Token,speaker:string,
  cast?:string,line:string,take?:string,sequence?:number,sample:number,duration:number,reason:string,phrase?:string,
  route:Route,receiver?:string,revision:number,producer:string,language:string,accent?:string,missingChunk?:number}>
export type Mouth=Readonly<{body:object,sequence:number,take:string,sample:number,weights:Weights}>
type Turn={request:Request,key:string,token:Token,state:Token['state'],reason:string,cast?:string,
  route:Route,endpoints:Endpoints,leader?:string,clock?:Clock,revision:number,skipped?:string,
  take?:Take,handle?:Handle,lease?:Lease,prepared?:Prepared,sequence?:number,sample:()=>number,phrase?:string,
  variation?:string,next?:number,bound?:Mouth,finished?:string,started?:boolean,loading?:number,
  mirror?:{handle:Handle,lease:Lease,order:number},changed:Set<()=>void>,missingChunk?:number,admission?:number}
type Options={residents:Residents,audio:AudioService,captions:Captions,assets:Assets,
  takes:readonly Take[],saved:unknown,checkpoint:()=>void,enabled:()=>boolean,signal:AbortSignal,
  roles?:readonly Role[],reference?:boolean}
const valid=(s:string)=>typeof s==='string'&&!!s.trim()
const rest=Object.freeze({rest:1})
const keyFor=(r:Request,key:string,style:string)=>group(key,r.style??style,r.language,r.line)
const interest=(r:Request)=>({producer:r.producer,speaker:r.speaker,direct:!r.recorded&&(r.route??'direct')==='direct'})
let generations=0
export class Voices {
  private generation=++generations
  private options:Options
  private casting:ReturnType<typeof casting>
  private library:Library
  private live=new Map<string,Turn>()
  private tokens=new WeakMap<Token,Turn>()
  private reservations=new Map<string,{exchange:string,lease:Lease,key:string,producer:string}>()
  private listeners=new Set<(n:Notice)=>void>()
  private serials=new Map<string,number>()
  private cursors=new Map<string,number>()
  private misses=new Map<string,number>()
  private remove:(()=>void)[]=[]
  private stopped=false
  private dispatching=false
  private occupied=new Set<string>()
  private admission=0
  private bindings=new Set<()=>void>()
  private breaths=new Map<string,ReturnType<typeof prepareBreath>>()
  private binding=0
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
        if(!this.eligible(t.request,t.route))this.finish(t,'ineligible')
        else if(t.sequence&&t.lease&&t.request.namespace!=='service'){
          const occurrence=t.lease.current(t.sequence)
          if(occurrence)t.lease.update(t.sequence,{name:()=>residents.known('player',t.request.speaker)?.name},occurrence)
        }
      }
    }),assets.subscribe(event=>{
      if(event.event!=='revoked')return
      for(const b of this.breaths.values())if(b.asset===event.assetId&&b.revision===event.revision)b.dispose()
      for(const t of this.live.values())if(t.take?.asset===event.assetId&&
        (event.revision===undefined||t.take.revision===event.revision))this.finish(t,'revoked')
    }))
    signal.addEventListener('abort',this.stop,{once:true})
    if(!captions.read().ready)this.clear('not ready')
  }
  cast=(id:string)=>this.casting.cast(id)
  connect(id:Consumer,signal?:AbortSignal){
    signal?.throwIfAborted()
    if(this.stopped)throw Error('Voice service stopped')
    const producer=id+'/'+(++this.binding)
    const port=connect(this,id,producer,signal,()=>{
      this.bindings.delete(port.dispose)
      for(const turn of this.live.values())if(turn.request.producer===producer)this.finish(turn,'removed')
      for(const [speaker,v] of this.reservations)if(v.producer===producer)this.forget(speaker)
      this.breaths.get(producer)?.dispose()
      this.library.remove(owner=>owner.producer===producer)
      this.serials.delete(producer)
    },input=>{
      const {assets,audio,enabled,reference}=this.options
      if(!enabled()||!assets.loader)throw Error('Effort unavailable')
      this.breaths.get(producer)?.dispose()
      const key=this.generation+'/'+producer
      const token=prepareBreath(audio,assets,key,input,!!reference,()=>this.available()>0,
        ()=>this.breaths.delete(producer))
      this.breaths.set(producer,token)
      return token
    })
    this.bindings.add(port.dispose)
    return port
  }
  async page(ids:Iterable<string>,signal?:AbortSignal){
    const rows=[]
    for(const id of new Set(ids)){
      if(this.stopped||signal?.aborted)break
      if(!this.options.residents.get(id))try{await this.options.residents.loadIdentity(id)}catch{/* Report unresolved IDs. */}
      if(this.stopped||signal?.aborted)break
      rows.push(this.cast(id))
    }
    return rows
  }
  save=()=>this.casting.save()
  coverage=(ids:Iterable<string>=this.casting.ids())=>({...this.library.status(),
    ...inventory(this.options.residents,this.cast,ids,this.library.catalogue(),!!this.options.reference),
    cached:this.casting.size(),live:this.live.size,registrations:this.occupied.size+this.breaths.size,
    streams:8-this.available(),bindings:this.bindings.size,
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
      take:t.take?.take,sequence:t.sequence,sample:t.sample(),duration:t.take?.score.frames??0,
      reason:t.reason,phrase:t.phrase,route:t.route,receiver:t.leader,revision:t.revision,producer:t.request.producer,
      language:t.take?.score.phrases.find(p=>p.id===t.phrase)?.language??t.request.language,
      accent:t.take?.accent,missingChunk:t.missingChunk})
    for(const fn of [...this.listeners])try{fn(n)}catch{/* An observer cannot own the turn. */}
  }
  private eligible(r:Request,route=r.route??'direct'){
    try{
      if(!r.valid())return false
      if(r.namespace==='service')return !!r.recorded&&!r.body&&r.speaker.startsWith('service:')&&r.speaker.length>8
      const {residents}=this.options,p=residents.get(r.speaker)
      if(!p)return false
      if(r.recorded)return true
      if(route!=='direct'&&residents.current?.(r.speaker)?.absent)return false
      if(route==='direct'&&(!r.body||residents.forBody(r.body)!==r.speaker))return false
      return p.death===undefined&&!p.conditions.some(c=>['unconscious','incapacitated'].includes(c.key)&&
        (c.end===null||c.end>residents.minute()))
    }catch{return false}
  }
  private match(r:Request){
    if(r.namespace==='service'){
      const set=this.library.set(keyFor(r,r.speaker,'announcement'))
      if(!set||set[0].original!==r.original)return
      const rows=set.filter(t=>r.pinnedTake===undefined||r.pinnedTake===t.take)
      return rows.length?rows:undefined
    }
    const c=this.cast(r.speaker)
    if(c.reason||!c.key||!c.style||!c.languages.includes(r.language))return
    const set=this.library.set(keyFor(r,c.key,c.style))
    if(!set||set[0].original!==r.original)return
    const choices=r.pinnedTake===undefined?set:set.filter(t=>t.take===r.pinnedTake)
    const role=(this.options.roles??table).find(row=>row.key===c.key)
    if(!role||!choices.length||choices.some(t=>t.score.phrases.some(p=>{
      const accent=t.language===p.language?t.accent:t.rights.languages?.[p.language]
      return !c.languages.includes(p.language)||role.languages[p.language]!==accent
    })))return
    return choices
  }
  async prepare(r:Request,signal?:AbortSignal){
    if(this.stopped||signal?.aborted||!this.options.enabled())return 'disabled'
    const {residents,captions}=this.options
    if(r.namespace!=='service'&&!residents.get(r.speaker))try{await residents.loadIdentity(r.speaker)}catch{return 'unknown resident'}
    if(this.stopped||signal?.aborted||!this.eligible(r))return 'ineligible'
    const set=this.match(r)
    if(!set)return 'missing rendition'
    const results=await Promise.all(set.map(t=>this.library.warm(t,interest(r),signal)))
    if(this.stopped||signal?.aborted||!this.eligible(r))return 'cancelled'
    if(!this.options.enabled()||!captions.read().ready)return 'disabled'
    return results.find(v=>v!=='ready')??'ready'
  }
  private pose(t:Turn,admitted=false){
    if(!t.sequence||!t.take||t.state!=='started')return
    const sample=t.sample(),{score,take}=t.take,{body,recorded,speaker}=t.request
    const phrase=score.phrases[containing(score.phrases,sample)]?.id
    const silent=!!t.skipped&&phrase===t.skipped
    t.bound=!recorded&&body&&this.options.residents.forBody(body)===speaker?
      Object.freeze({body,sample,sequence:t.sequence,take,weights:silent?rest:weights(score,sample)}):undefined
    if(admitted){
      this.emit(t,t.started?'changed':'started')
      t.started=true
    }
    if(t.state!=='started')return
    if(!silent&&phrase!==t.phrase){
      t.phrase=phrase
      if(phrase)this.emit(t,'phrase')
    }
  }
  private receive(cue:Cue){
    const t=this.live.get(cue.key)
    if(!t)return
    if(cue.phase==='start'&&t.state==='requested'&&cue.active&&Number.isFinite(cue.gain)&&cue.gain>0){
      t.sequence=cue.sequence;t.state='started'
      t.admission??=++this.admission
      if(!t.started&&t.variation)this.cursors.set(t.variation,t.next!)
      if(!t.request.recorded)this.forget(t.request.speaker)
      this.pose(t,true)
    }else if(cue.phase==='end'&&cue.sequence===t.sequence){
      if(t.clock&&!t.finished&&t.handle?.requested&&this.eligible(t.request,t.route)){
        t.sequence=undefined;t.state='requested';t.phrase=undefined
        this.emit(t,'changed')
      }else this.finish(t,!cue.interrupted&&t.finished==='complete'?'complete':t.finished==='underrun'?'underrun':'interrupted')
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
  private detach(t:Turn,reserve=false){
    const {lease,sequence,handle,mirror,key}=t
    t.handle=undefined;t.lease=undefined;t.mirror=undefined
    if(reserve&&lease){
      if(this.reservations.size>=8)this.forget(this.reservations.keys().next().value!)
      this.reservations.set(t.request.speaker,{key,exchange:t.request.exchange,lease,producer:t.request.producer})
    }else{
      const current=sequence&&lease?.current(sequence)
      if(current)lease!.interrupt(sequence!,t.reason,current)
      lease?.dispose()
    }
    mirror?.lease.dispose()
    const cleanup=()=>{
      mirror?.handle.dispose()
      handle?.dispose()
      if(!reserve)this.occupied.delete(key)
    }
    if(this.dispatching)queueMicrotask(cleanup)
    else cleanup()
  }
  private finish(t:Turn,reason:string){
    if(t.state==='ended')return false
    const natural=reason==='complete'&&t.finished==='complete'
    t.state='ended';t.reason=reason
    if(this.live.get(t.key)===t)this.live.delete(t.key)
    const sample=natural?t.take!.score.frames:reason==='underrun'&&t.prepared?t.prepared.boundary:t.sample()
    t.sample=()=>sample
    if(t.bound)t.bound=Object.freeze({...t.bound,sample,weights:rest})
    this.detach(t,natural&&!t.request.recorded&&t.route==='direct')
    if(t.prepared){
      t.prepared.onEnd=undefined
      t.prepared.dispose()
      t.prepared=undefined
    }
    this.emit(t,'ended')
    return true
  }
  private move(t:Turn){
    if(t.state==='ended'||!t.handle||this.dispatching)return false
    try{
      if(this.eligible(t.request,t.route)){
        const target=t.route==='phone'?undefined:receiver(this.options.audio,t.route,t.endpoints,t.leader)
        this.moveMirror(t,target?.point)
        if(t.route==='phone')return true
        if(target){
          t.leader=target.key
          return t.handle.move(target.point)
        }
      }
    }catch{/* Lost body or invalid transform. */}
    this.finish(t,'ineligible')
    return false
  }
  private reroute(t:Turn,route:Route,endpoints?:Endpoints){
    if(this.dispatching||!t.handle||t.state==='ended'||!Object.hasOwn(paths,route))return false
    const next=endpoints??t.endpoints
    if(route===t.route){t.endpoints=next;return this.move(t)}
    if(t.loading!==undefined||!this.eligible(t.request,route))return false
    try{
      const target=route==='phone'?undefined:receiver(this.options.audio,route,next)
      if(route!=='phone'&&!target)return false
      t.state='requested'
      this.live.delete(t.key)
      this.detach(t)
      t.route=route;t.endpoints=next;t.leader=target?.key;t.sequence=undefined
      if(this.attach(t,target?.point))return true
      this.finish(t,'dropped')
    }catch{this.finish(t,'failed')}
    return false
  }
  private skip(t:Turn,expected?:Occurrence){
    if(this.dispatching||!expected||!t.sequence||!t.lease||!t.prepared)return false
    const phrases=t.take!.score.phrases,sample=t.sample()
    // Identity also binds the occurrence to the current caption lease.
    // A new mixer sequence can start counting at one again.
    if(t.lease.current(t.sequence)!==expected||phrases[containing(phrases,sample)]?.id!==expected.id||
      !t.lease.interrupt(t.sequence,'skipped',expected))return false
    t.skipped=expected.id
    t.prepared.silence(expected.id)
    this.changed(t)
    return true
  }
  private changed(t:Turn){
    this.pose(t)
    for(const fn of t.changed)try{fn()}catch{/* Optional mix observer. */}
    this.emit(t,'changed')
  }
  private seek(t:Turn,revision:number){
    if(this.dispatching||!t.clock||!t.handle||!t.prepared||!Number.isSafeInteger(revision)||revision<=t.revision)return false
    const sample=t.sample()
    if(sample>=t.take!.score.frames)return this.finish(t,'past end')
    t.revision=revision;t.skipped=undefined;t.phrase=undefined
    if(t.loading!==undefined||!t.prepared.ready(sample)){
      this.loadWindow(t,sample)
      return true
    }
    if(!t.sequence)return true // A virtual loop reads the clock at its next admission.
    try{
      t.prepared.seek(sample)
      if(!t.lease!.seek(t.sequence,revision))throw Error('Lost caption lease')
      this.changed(t)
      return true
    }catch{this.finish(t,'failed');return false}
  }
  // A seek outside the pinned window has no playable samples yet. Retire
  // the old admission, keep the registration, and re-read the owner clock
  // after acquisition. Never backfill words heard during a load.
  private loadWindow(t:Turn,sample:number){
    const handle=t.handle!,transport=t.prepared!,revision=t.loading=t.revision
    t.state='requested';t.sequence=undefined;t.phrase=undefined
    transport.cut()
    handle.stop()
    const current=()=>t.handle===handle&&t.loading===revision
    void transport.prime(sample).then(()=>{
      if(!current())return
      t.loading=undefined
      const pos=t.sample()
      if(pos>=t.take!.score.frames)this.finish(t,'past end')
      else if(!transport.ready(pos))this.loadWindow(t,pos)
      else if(!this.start(t))this.finish(t,'dropped')
    }).catch(()=>{if(current())this.finish(t,'underrun')})
  }
  private start(t:Turn){
    return t.handle!.start({loop:!!t.clock,programme:()=>t.sample()/rate,
      valid:()=>this.eligible(t.request,t.route)&&t.state!=='ended'})||t.loading!==undefined
  }
  private mix(t:Turn,route:Route):MixInfo{
    const r=t.request,take=t.take!,{score}=take
    return {address:r.addressee,occurrence:r.occurrence,
      role:r.priority===40?'danger':r.addressee==='player'?'addressed':t.clock?'programme':r.priority?'ordinary':'background',
      record:this.options.reference?undefined:{assetId:take.asset,revision:take.revision,category:'speech',
        broadcast:route==='radio',lufs:t.prepared!.lease.lufs},
      spoken:{
        subscribe(fn){t.changed.add(fn);return ()=>t.changed.delete(fn)},
        read(time,sequence){
          if(!t.prepared||t.state==='ended'||t.sequence!==undefined&&t.sequence!==sequence)return
          const sample=t.clock?t.sample():t.prepared.sample(time)
          if(t.prepared.stalled(sample))return {revision:t.revision,occurrence:0,active:false}
          const i=score.phrases.findIndex(p=>p.end>sample)
          const p=score.phrases[i],revision=t.revision
          if(!p)return {revision,occurrence:score.phrases.length,active:false}
          const inside=sample>=p.start,active=inside&&t.skipped!==p.id
          return {revision,occurrence:i+1,active,phrase:active?p.id:undefined,
            next:time+((inside?p.end:p.start)-sample)/rate}
        }
      }}
  }
  private available(){
    let count=0
    for(const b of this.breaths.values())if(b.requested)count++
    for(const t of this.live.values())count+=t.mirror?2:1
    return 8-count
  }
  private lowest(){
    if(this.available()>0)return
    // A mirror was admitted after its parent. Retiring just that tap must
    // leave the live speaker, programme and caption intact.
    const candidates=[...this.live.values()].map(t=>({
      priority:t.request.priority,order:t.mirror?.order??t.admission??Infinity,
      remove:()=>{
        if(!t.mirror)this.finish(t,'displaced')
        else {t.mirror.lease.dispose();t.mirror.handle.dispose();t.mirror=undefined}
      }
    }))
    for(const b of this.breaths.values())if(b.requested)
      candidates.push({priority:10,order:Infinity,remove:b.dispose})
    return candidates.reverse().sort((a,b)=>a.priority-b.priority||b.order-a.order)[0]
  }
  private moveMirror(t:Turn,source?:Point){
    const r=t.request
    if(!r.mirror)return
    const p=r.body&&this.options.residents.forBody(r.body)===r.speaker?r.mirror():undefined
    if(!p||source&&p.x===source.x&&p.y===source.y&&p.z===source.z||t.route==='direct'){
      t.mirror?.lease.dispose();t.mirror?.handle.dispose();t.mirror=undefined
      return
    }
    if(t.mirror?.handle.requested){t.mirror.handle.move(p);return}
    if(t.mirror){t.mirror.lease.dispose();t.mirror.handle.dispose();t.mirror=undefined}
    if(!this.available()||!t.sequence)return
    // The direct tap has its own spatial slot but no second transcript or
    // speaking body. It cannot start a new performance on its own.
    const key=t.key+'/mouth'
    const lease=this.options.captions.attach(owner,key,{segments:[],programme:()=>t.sample()/rate})
    try{
      const handle=this.output(t,key,'direct',p,true)
      t.mirror={handle,lease,order:++this.admission}
      handle.start({loop:true,programme:()=>t.sample()/rate,
        valid:()=>!!t.sequence&&!!r.body&&this.options.residents.forBody(r.body)===r.speaker})
    }catch{lease.dispose()}
  }
  private output(t:Turn,key:string,route:Route,point?:Point,mirror=false){
    const {audio}=this.options,{bus,r:radius,R,gain,role}=paths[route]
    const r=t.request,take=t.take!,transport=t.prepared!,mix=this.mix(t,route)
    const instrument:Instrument=(ctx,input,time,offset)=>{
      if(!this.eligible(r,route)||t.state==='ended')throw Error('Stale speaker')
      verify(take,this.options.assets,this.options.reference)
      const sample=cursor(time,time,offset,take.score.frames)
      if(sample>=take.score.frames)throw Error('Past end')
      if(t.clock&&!transport.ready(sample)){
        // A virtual programme may have crossed multiple chunk boundaries.
        // Let this admission fail silently before touching the mixer again.
        const handle=t.handle,revision=t.loading=t.revision
        queueMicrotask(()=>{
          if(t.handle===handle&&t.loading===revision)this.loadWindow(t,sample)
        })
        throw Error('Voice window changed')
      }
      t.finished=undefined
      return transport.connect(ctx,input,route,time,sample,!!t.clock&&!mirror,t.skipped)
    }
    const textKey=take.line.key
    return audio.register(owner,key,{asset:{instrument},point,bus,gain,r:radius,R,bed:!point,send:point?1:0,mix,
      priority:r.priority,kind:role,speaker:r.speaker,textKey,language:r.language})
  }
  private attach(t:Turn,point?:Point){
    const {captions,residents}=this.options,r=t.request,take=t.take!
    let slot=0
    const prefix=this.generation+'/'
    while(this.occupied.has(prefix+slot))slot++
    const key=t.key=prefix+slot
    this.occupied.add(key)
    const segments=take.score.phrases.map(({id,start,end,line,language,writtenLanguage,original})=>{
      const textKey=line.key
      return {id,onset:start/rate,end:end/rate,textKey,language:writtenLanguage??language,original,fields:line.args}
    })
    t.lease=captions.attach(owner,key,{channel:'speech',role:paths[t.route].role,exchange:r.exchange,addressee:r.addressee,
      name:()=>r.namespace==='service'?undefined:residents.known('player',r.speaker)?.name,language:r.language,original:r.original,fields:r.line.args,
      segments,programme:()=>{
        const sample=t.sample()
        if(t.prepared?.stalled(sample))return take.score.frames/rate
        // A new receiver lease must not re-admit a phrase already skipped
        // by this turn. A later explicit seek clears the skip.
        if(t.skipped&&take.score.phrases[containing(take.score.phrases,sample)]?.id===t.skipped)
          return take.score.frames/rate
        return sample/rate
      }})
    t.handle=this.output(t,key,t.route,point)
    this.live.set(key,t)
    if(t.clock&&!t.prepared!.ready(t.sample())){this.loadWindow(t,t.sample());return true}
    if(!this.start(t))return false
    this.moveMirror(t,point)
    return true
  }
  speak(r:Request){return this.request(r)}
  programme(r:Request,clock:Clock,segments?:readonly Phrase[]){
    return this.request({...r,recorded:true},clock,segments)
  }
  private request(r:Request,clock?:Clock,segments?:readonly Phrase[]):Token{
    const token:Token=Object.freeze({get state(){return t.state},get reason(){return t.reason},
      move:()=>this.move(t),reroute:(route:Route,endpoints?:Endpoints)=>this.reroute(t,route),
      seek:(revision:number)=>this.seek(t,revision),current:()=>t.sequence?t.lease?.current(t.sequence):undefined,
      interruptPhrase:(expected?:Occurrence)=>this.skip(t,expected),
      mute:(source:'microphone'|'receiver')=>(source==='receiver'||!!r.outgoing)&&this.finish(t,'muted'),
      interrupt:(reason='interrupted')=>this.finish(t,reason),dispose:()=>this.finish(t,'disposed')})
    const t:Turn={request:r,key:'',token,state:'requested',reason:'',sample:()=>0,
      route:r.route??'direct',endpoints:r,clock,revision:0,changed:new Set()}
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
      !Object.hasOwn(paths,t.route)||typeof r.valid!=='function'||![0,10,20,30,40].includes(r.priority)||
      !['player','public','other'].includes(r.addressee)||t.route!=='phone'&&!r.point&&!r.receivers||
      r.pinnedTake!==undefined&&!valid(r.pinnedTake)||r.mirror&&(r.recorded||!r.body))return miss('malformed')
    try{
      const result=resolve(r.line,'en-CA')
      if(result.fallback||result.channel!=='speech')return miss('malformed')
      if(clock!==undefined)cursor(0,0,clock(),Infinity)
    }catch{return miss('malformed')}
    const priority=t.route==='phone'||t.route==='speaker'||r.addressee==='player'?30:
      clock||t.route==='pa'||t.route==='radio'?20:0
    if(priority>r.priority)r=t.request={...r,priority}
    if((this.serials.get(r.producer)??0)>=r.serial)return miss('stale')
    this.serials.set(r.producer,r.serial)
    t.cast=r.namespace==='service'?r.speaker:this.cast(r.speaker).key
    this.emit(t,'requested')
    if(t.state==='ended')return token
    for(const old of this.live.values()){
      const prior=old.request
      if(r.producer===prior.producer&&r.occurrence===prior.occurrence)return miss('duplicate')
      if(prior.speaker!==r.speaker||prior.recorded||r.recorded)continue
      if(r.priority<=prior.priority&&!(r.replace&&r.producer===prior.producer&&r.exchange===prior.exchange))return miss('busy')
      this.finish(old,'replaced')
    }
    const {audio,captions,enabled}=this.options
    if(!enabled()||audio.muted(paths[t.route].bus)||!captions.read().ready)return miss('disabled')
    if(!this.eligible(r))return miss('ineligible')
    try{
      const target=t.route==='phone'?undefined:receiver(audio,t.route,r)
      if(t.route!=='phone'&&!target)return miss('missing point')
      t.leader=target?.key
      const set=this.match(r)
      if(!set)return miss('missing rendition')
      const variation=JSON.stringify([r.speaker,r.line.key,r.language,set[0].style])
      const i=(this.cursors.get(variation)??seed(r.speaker))%set.length
      const take=t.take=set[i],{score}=take
      // A producer can identify the reviewed programme but cannot rewrite
      // its timings, dialogue, language or fields at playback.
      if(segments&&(segments.length!==score.phrases.length||segments.some((p,j)=>{
        const a=score.phrases[j]
        return p.id!==a.id||p.start!==a.start||p.end!==a.end||p.language!==a.language||
          p.writtenLanguage!==a.writtenLanguage||p.original!==a.original||lineId(p.line)!==lineId(a.line)
      })))return miss('mismatched programme')
      if(clock){
        t.sample=()=>{
          try{return cursor(0,0,clock(),score.frames)}catch{return score.frames}
        }
        if(t.sample()>=score.frames)return miss('past end')
      }
      const lowest=this.lowest()
      if(lowest&&lowest.priority>=r.priority)return miss('capacity')
      const prepared=t.prepared=this.library.take(take,interest(r))
      if(!prepared)return miss(this.library.gaps.get(take.asset)??'pending')
      if(!clock)t.sample=()=>prepared.sample()
      if(!r.pinnedTake){t.variation=variation;t.next=(i+1)%set.length}
      lowest?.remove()
      prepared.onEnd=(reason,missing)=>{t.finished=reason;t.missingChunk=missing}
      const requested=this.attach(t,target?.point)
      // A stream advances its own two-chunk window. Re-pinning its beginning
      // would starve the next contiguous chunk under an eight-stream load.
      if(!this.stopped&&prepared.lease.count<=2&&this.live.get(t.key)===t)void this.library.warm(take,interest(r))
      if(!requested)return miss('dropped')
      return token
    }catch{return miss('failed')}
  }
  update(){
    for(const breath of this.breaths.values())breath.update()
    for(const t of this.live.values()){
      if(t.state==='started'&&t.prepared?.stalled(t.sample())){
        t.missingChunk=t.prepared.boundary/chunkFrames
        this.finish(t,'underrun')
      }else if(t.clock&&t.sample()>=t.take!.score.frames)this.finish(t,'past end')
      else if(!t.handle?.requested&&t.loading===undefined)this.finish(t,'dropped')
      else if(!this.options.enabled()&&!t.clock)this.finish(t,'disabled')
      else if(this.move(t)&&t.state==='started'){this.pose(t);this.emit(t,'changed')}
    }
  }
  suspend(){
    for(const breath of this.breaths.values())breath.dispose()
    for(const t of this.live.values())if(!t.clock)this.finish(t,'suspended')
    for(const id of this.reservations.keys())this.forget(id)
    this.library.clear()
  }
  releaseReplies(producer:string,id:string){
    this.library.remove(owner=>owner.producer===producer&&owner.speaker===id&&owner.direct)
  }
  unload(id:string,localOnly=false){
    for(const t of this.live.values()){
      if(t.request.speaker===id&&(!localOnly||t.route==='direct'&&!t.request.recorded))this.finish(t,'unloaded')
    }
    this.forget(id)
    this.library.remove(owner=>owner.speaker===id&&(!localOnly||owner.direct))
  }
  clear(reason='cancelled'){
    for(const breath of this.breaths.values())breath.dispose()
    for(const t of this.live.values())this.finish(t,reason)
    for(const id of this.reservations.keys())this.forget(id)
    this.library.clear()
  }
  stop=()=>{
    if(this.stopped)return
    this.stopped=true
    for(const dispose of this.bindings)dispose()
    this.clear('disposed')
    for(const fn of this.remove.splice(0).reverse())fn()
    this.listeners.clear()
  }
}
