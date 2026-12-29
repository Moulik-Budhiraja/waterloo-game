import {metadata,type MixInfo,type PolicyHooks,type Admitted} from './admission.ts'
import type {Insert,InsertStage} from './graph.ts'
export type {MixInfo,Spoken,Span,Role,Recording,Admitted,PolicyHooks} from './admission.ts'
import {Geometry} from './geometry.ts'
import {inside,outside,buses,graph,point,transfer,type Bus,type Point,type Pose} from './graph.ts'
export * from './graph.ts'
export type Instrument=(ctx:AudioContext,input:AudioNode,time:number,offset:number)=>{stop:()=>void,ended:Promise<void>}
export type Loader=((ctx:AudioContext,signal:AbortSignal)=>Promise<AudioBuffer>) & {
  grant?:AbortSignal,approved?:()=>boolean
}
export type Family='beds'|'road'|'rail'|'footsteps'
export type Metadata={kind?:string,speaker?:string,textKey?:string,language?:string}
export type Source=Metadata & {bus?:Bus,point?:Point,bed?:boolean,asset:AudioBuffer|Loader|{instrument:Instrument}|Instrument,
  gain?:number,send?:number,r?:number,R?:number,priority?:number,family?:Family,mix?:MixInfo}
// expires is an exclusive audio-clock deadline for a missed attack. Owners
// can invalidate a reservation (including a superseded seek) via valid.
export type Start={loop?:boolean,delay?:number,offset?:number,programme?:()=>number,valid?:()=>boolean,expires?:number}
export type Candidate={owner:string,key:string,id:string,priority:number,gain:number,bus:Bus,role?:MixInfo['role'],address?:MixInfo['address'],crowd?:boolean}
export type Policy=(list:Candidate[])=>string[]
export type Cue=Metadata & {phase:'start'|'update'|'end',owner:string,key:string,sequence:number,time:number,bus:Bus,position?:Point,
  right:number,forward:number,elevation:number,active:boolean,gain:number,interrupted?:boolean}
export type Shape=({a:Point,b:Point,base:number,top:number,radius:number}|{polygon:Point[],holes?:Point[][]}) & {replacement?:{layout:string,level:number,edge:number,interval:[number,number]}}
export type Material={kind:'opening'|'glass'|'solid door'|'wall'|'floor',open?:number}
export type Response={delay:number,decay:number,wet:number,priority?:number}
type Graph=ReturnType<typeof graph>
type Playback={node:ReturnType<Graph['voice']>,stop:()=>void,sequence:number,at:number}
type Clip={owners:Set<Entry>,abort:AbortController}
function deferred(){
  let resolve!:()=>void,reject!:(error:unknown)=>void
  const ready=new Promise<void>((yes,no)=>{resolve=yes;reject=no})
  void ready.catch(()=>{})
  return {ready,resolve,reject}
}
class Entry {
  data=deferred()
  failed=false
  buffer?:AudioBuffer
  instrument?:Instrument
  intent?:Start & {at:number}
  live?:Playback
  last?:Cue
  strength=0
  target=transfer({ear:{x:0,y:0,z:0},right:{x:1,y:0,z:0},forward:{x:0,y:0,z:-1}})
  owner:string
  key:string
  id:string
  s:Source & {gain:number,bus:Bus}
  constructor(owner:string,key:string,id:string,s:Source & {gain:number,bus:Bus}){
    this.owner=owner;this.key=key;this.id=id;this.s=s
  }
}
const valid=(n:number)=>Number.isFinite(n)&&n>=0
const unit=(n:number)=>valid(n)&&n<=1
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
export class AudioService {
  pose:Pose={ear:{x:0,y:0,z:0},right:{x:1,y:0,z:0},forward:{x:0,y:0,z:-1}}
  geometry=new Geometry()
  response(){
    let chosen:Response|undefined,best=''
    for(const [id,{contains,response}] of this.zones){
      const d=(response.priority??0)-(chosen?.priority??0)
      if(chosen&&(d<0||!d&&id>=best))continue
      try{if(contains(this.pose.ear)){chosen=response;best=id}}catch{}
    }
    return chosen??(this.geometry.world?.rooms.active?inside:outside)
  }
  private entries=new Map<string,Entry>()
  private assets=new Map<Loader,Clip & {buffer?:AudioBuffer}>()
  private observers=new Set<(event:Cue)=>void>()
  private leases=new Set<Family>()
  private surfaces=new Map<string,{shape:Shape,material:Material}>()
  private zones=new Map<string,{contains:(p:Point)=>boolean,response:Response}>()
  private factors=Object.fromEntries(buses.map(b=>[b,{user:1,policy:1,duck:1}])) as Record<Bus,{user:number,policy:number,duck:number}>
  private master=1
  private selector?:Policy
  private hooks?:PolicyHooks
  private descriptions=new Map<string,MixInfo>()
  private inserts=new Map<InsertStage,{factory:Insert,remove?:()=>void}>()
  private crowd=1
  private resetMix=false
  private refreshing=false
  private again=false
  private dropped=0
  private counts={eligible:0,selected:0,sounding:0,releasing:0,waiting:0,virtual:0,pending:0,dropped:0}
  private alarm?:{at:number,cancel:()=>void}
  private schedule:(ms:number,wake:()=>void)=>()=>void
  constructor(schedule=(ms:number,wake:()=>void)=>{
    const timer=setTimeout(wake,ms)
    return ()=>clearTimeout(timer)
  }){this.schedule=schedule}
  private sequence=0
  private slots=Array.from({length:48},()=>({} as {entry?:Entry,finish?:()=>void,until?:number}))
  private ctx?:AudioContext
  private graph?:Graph
  private open=false
  private away=false
  private closed=false
  batching=false
  attach(c:AudioContext,output:GainNode){
    this.ctx=c;this.graph=graph(c,output)
    for(const [stage,lease] of this.inserts){
      try{lease.remove=this.graph.insert(stage,lease.factory)}catch{this.inserts.delete(stage)}
    }
    for(const e of this.entries.values())this.load(e)
    this.refresh()
  }
  private load(e:Entry){
    const a=e.s.asset
    if(typeof a!=='function'){
      if('instrument' in a)e.instrument=a.instrument
      else e.buffer=a
    }else if(a.length>=3)e.instrument=a as Instrument
    else {
      const c=this.ctx
      if(!c)return
      const loader=a as Loader
      let clip=this.assets.get(loader)
      if(!clip){
        const item:Clip & {buffer?:AudioBuffer}={owners:new Set(),abort:new AbortController()}
        clip=item;this.assets.set(loader,item)
        // A grant can end after ready, including while a loop is virtual.
        // Invalidate the cached clip and every owner before another admission.
        loader.grant?.addEventListener('abort',()=>{
          if(this.assets.get(loader)!==item)return
          this.assets.delete(loader);item.abort.abort()
          for(const v of item.owners){
            v.intent=undefined;v.failed=true;v.buffer=undefined
            v.data.reject(loader.grant!.reason);this.release(v)
          }
          this.refresh()
        },{once:true,signal:item.abort.signal})
        Promise.resolve().then(()=>loader(c,item.abort.signal)).then(b=>{
          if(item.abort.signal.aborted)return
          if(!valid(b.duration)||!b.duration)throw RangeError('Empty clip')
          item.buffer=b
          for(const v of item.owners){v.buffer=b;v.data.resolve()}
          this.refresh()
        }).catch(error=>{
          if(item.abort.signal.aborted)return
          this.assets.delete(loader);item.abort.abort()
          for(const v of item.owners){v.intent=undefined;v.failed=true;v.data.reject(error)}
          this.refresh()
        })
      }
      clip.owners.add(e)
      if(!clip.buffer)return
      e.buffer=clip.buffer
    }
    e.data.resolve()
  }
  register(owner:string,key:string,source:Source){
    const id=JSON.stringify([owner,key]),{gain=1,bus='effects',r=2,R=32,priority=0,asset}=source
    if(this.closed||this.entries.has(id)||!valid(gain)||!unit(source.send??1)||!buses.includes(bus)||!Number.isInteger(priority)||
      !(r>=.25&&r<=32&&R>=2*r&&R<=512)||!asset||source.bed&&source.point||
      typeof asset!=='function'&&!('instrument' in asset)&&!(asset.duration>0))throw RangeError('Invalid audio source '+id)
    if(source.mix!==undefined&&this.descriptions.has(id))throw Error('Duplicate mix metadata')
    const mix=source.mix===undefined?undefined:metadata(source.mix)
    const info=mix??this.descriptions.get(id)
    if(info)this.hooks?.audit(bus,info)
    const e=new Entry(owner,key,id,{...source,gain,bus,mix,point:source.point&&point(source.point)})
    this.entries.set(id,e);this.load(e)
    const alive=()=>this.entries.get(id)===e
    const stop=()=>{
      if(!alive())return false
      if(e.intent||e.live){
        e.intent=undefined;this.release(e);this.refresh()
      }
      return true
    }
    return {
      get ready(){return e.data.ready},
      retry:()=>{
        if(!alive()||!e.failed)return false
        e.failed=false;e.data=deferred();this.load(e)
        return true
      },
      get requested(){return !!e.intent},
      start:(opts:Start={})=>{
        if(!alive()||!valid(opts.delay??0)||!valid(opts.offset??0)||opts.expires!==undefined&&!valid(opts.expires))return false
        if(opts.loop&&e.intent?.loop)return true
        this.drop(e);e.intent=undefined;this.release(e)
        if(e.failed||!opts.loop&&(!this.open||this.away&&bus!=='interface'||!e.buffer&&!e.instrument||(opts.offset??0)>=(e.buffer?.duration??Infinity))){
          if(!opts.loop)this.dropped++
          this.refresh();return false
        }
        e.intent={...opts,at:(this.ctx?.currentTime??0)+(opts.delay??0)}
        this.refresh()
        return !!e.intent
      },
      move:(p:Point)=>{if(!alive()||!e.s.point)return false;e.s.point=point(p);this.refresh();return true},
      setGain:(g:number)=>{if(!alive()||!valid(g))return false;e.s.gain=g;this.refresh();return true},
      stop,dispose:()=>{if(!stop())return false
        this.entries.delete(id);this.descriptions.delete(id)
        const clip=this.assets.get(asset as Loader)
        if(clip?.owners.delete(e)&&!clip.owners.size){clip.abort.abort();this.assets.delete(asset as Loader)}
        e.data.reject(new Error('Disposed'));return true}
    }
  }
  private drop(e:Entry){
    if(e.intent&&!e.intent.loop){this.dropped++;e.intent=undefined}
  }
  private info(e:Entry){return e.s.mix??this.descriptions.get(e.id)}
  private sourceGain(e:Entry){
    return e.target.gain*e.s.gain*(this.crowd!==1&&this.info(e)?.crowd?this.crowd:1)
  }
  private publish(e:Entry,active:boolean,interrupted=false){
    const v=e.live,c=this.ctx
    if(!v||!c||!active&&!e.last)return
    const {owner,key,s,target}=e,{kind,speaker,textKey,language,bus}=s
    const event:Cue={phase:active?e.last?'update':'start':'end',owner,key,kind,speaker,textKey,language,bus,sequence:v.sequence,time:c.currentTime,position:s.point,
      right:target.right,forward:target.forward,elevation:target.elevation,active,gain:active?this.level(e):0}
    if(interrupted)event.interrupted=true
    const old=e.last
    if(active&&old&&old.gain===event.gain&&old.right===event.right&&old.forward===event.forward&&old.elevation===event.elevation&&
      old.position?.x===s.point?.x&&old.position?.y===s.point?.y&&old.position?.z===s.point?.z)return
    e.last=active?event:undefined
    for(const fn of this.observers)try{fn({...event,position:s.point&&{...s.point}})}catch{}
  }
  private release(e:Entry,immediate=false,interrupted=true){
    const v=e.live,c=this.ctx
    if(!v||!c)return
    const slot=this.slots.find(s=>s.entry===e)!
    this.publish(e,false,interrupted);e.live=undefined;slot.entry=undefined
    v.node.set(0,e.target.pan,c.currentTime,e.strength)
    const finish=()=>{
      slot.finish=undefined;slot.until=undefined
      try{v.stop()}catch{}
      v.node.disconnect()
    }
    if(immediate)finish()
    else {slot.finish=finish;slot.until=c.currentTime+.02}
  }
  private play(e:Entry,slot:typeof this.slots[number]){
    const c=this.ctx!,s=e.s,i=e.intent!,at=Math.max(c.currentTime,i.at)
    let offset:number
    try{offset=i.programme?.()??((i.offset??0)+(i.loop||i.delay?at-i.at:0))}
    catch{e.intent=undefined;return}
    if(!valid(offset)||!i.loop&&offset>=(e.buffer?.duration??Infinity)){e.intent=undefined;return}
    const node=this.graph!.voice(s.bus,!!s.point,s.send??(s.point&&s.bus!=='interface'?1:0))
    node.set(this.sourceGain(e),e.target.pan,c.currentTime,e.strength)
    let instrument:ReturnType<Instrument>
    try{
      if(e.buffer){
        const src=c.createBufferSource()
        src.buffer=e.buffer;src.loop=!!i.loop
        if(i.loop)offset%=e.buffer.duration
        const ended=new Promise<void>(done=>src.onended=()=>done())
        src.connect(node.input);src.start(at,offset)
        instrument={stop:()=>src.stop(),ended}
      }else instrument=e.instrument!(c,node.input,at,offset)
    }catch{node.disconnect();e.intent=undefined;return}
    const live:Playback={node,at,sequence:++this.sequence,stop:instrument.stop}
    e.live=live;slot.entry=e
    const end=(failed:boolean)=>{
      if(e.live===live){e.intent=undefined;this.release(e,true,failed);this.refresh()}
    }
    instrument.ended.then(()=>end(false),()=>end(true))
    this.publish(e,true)
  }
  private level(e:Entry){
    const f=this.factors[e.s.bus]
    return this.sourceGain(e)*f.user*f.policy*f.duck*this.master
  }
  // One wake on the device clock for armed attacks, occupied releases and
  // producer phrase boundaries. A suspended or early timer cannot spend time.
  private wake(at=Infinity){
    if(this.alarm?.at===at)return
    this.alarm?.cancel();this.alarm=undefined
    if(!this.ctx||!Number.isFinite(at)||this.closed)return
    const ms=Math.max(1,Math.min(2147483647,Math.ceil((at-this.ctx.currentTime)*1000)))
    const alarm=this.alarm={at,cancel:this.schedule(ms,()=>{
      if(this.alarm!==alarm)return
      this.alarm=undefined;this.refresh()
    })}
  }
  refresh(){
    if(this.batching||this.closed||!this.ctx||!this.graph)return
    if(this.refreshing){this.again=true;return}
    this.refreshing=true
    try{
      do{this.again=false;this.allocate(this.ctx,this.graph)}while(this.again&&!this.closed&&this.ctx&&this.graph)
    }finally{this.refreshing=false}
  }
  private allocate(c:AudioContext,g:Graph){
    const t=c.currentTime
    let next=Infinity,pending=0
    for(const slot of this.slots)if(slot.until!==undefined&&slot.until<=t+1e-9)slot.finish?.()
    if(this.open&&!this.away)g.profile(this.response(),t)
    g.master(this.master,t)
    const list:Candidate[]=[]
    const strength=this.geometry.paths(this.pose.ear)
    for(const e of this.entries.values()){
      const i=e.intent,s=e.s,info=this.info(e)
      if(!i||!this.open||this.away&&s.bus!=='interface'||s.family&&this.leases.has(s.family))continue
      if(i.at>t+1e-9){pending++;next=Math.min(next,i.at);continue}
      if(!e.buffer&&!e.instrument){pending++;continue}
      try{
        if(!e.live&&info?.record)this.hooks?.audit(s.bus,info)
        if(i.valid&&!i.valid()||!e.live&&(i.expires!==undefined&&t>=i.expires||
          !i.loop&&e.buffer&&(i.offset??0)+t-i.at>=e.buffer.duration||
          typeof s.asset==='function'&&(s.asset as Loader).approved?.()===false)){
          this.drop(e);e.intent=undefined;this.release(e);continue
        }
      }catch{this.drop(e);e.intent=undefined;this.release(e);continue}
      e.target=transfer(this.pose,s.point,s.r,s.R)
      if(s.point&&e.target.gain&&s.gain){
        e.strength=strength(s.point);e.target.gain*=4**-e.strength
      }
      if(this.level(e)>0)list.push({owner:e.owner,key:e.key,id:e.id,priority:s.priority??0,gain:e.target.gain*s.gain,
        bus:s.bus,role:info?.role,address:info?.address,crowd:info?.crowd})
    }
    const fallback=()=>list.sort((a,b)=>b.priority-a.priority||b.gain-a.gain||compare(a.owner,b.owner)||compare(a.key,b.key))
    // The original standalone selector contract takes an already sorted list.
    if(!this.hooks)fallback()
    const capacity=this.hooks?.limit()??48
    let order:string[]|undefined
    if(this.selector)try{
      const ids=this.selector(list.map(q=>({...q})))
      const candidates=new Set(list.map(q=>q.id))
      order=ids.map(k=>candidates.has(k)?k:!this.hooks?list.find(q=>q.key===k)?.id:undefined)
        .filter((k):k is string=>!!k)
    }catch{fallback()}
    const selected=new Set<string>()
    for(const id of order??list.map(q=>q.id)){
      selected.add(id)
      if(selected.size===capacity)break
    }
    let virtual=0
    for(const q of list)if(!selected.has(q.id)&&this.entries.get(q.id)?.intent?.loop)virtual++
    for(const e of this.entries.values())if(e.intent&&!selected.has(e.id)){
      if(e.intent.at<=t+1e-9||!this.open||this.away&&e.s.bus!=='interface'||e.s.family&&this.leases.has(e.s.family))this.drop(e)
      this.release(e)
    }
    // A fading slot still counts against B even if the physical array has space.
    let occupied=0
    for(const s of this.slots)if(s.entry||s.finish)occupied++
    for(const id of selected){
      const e=this.entries.get(id)
      if(!e?.intent)continue
      if(e.live){
        e.live.node.set(this.sourceGain(e),e.target.pan,t,e.strength);this.publish(e,true)
      }else if(occupied<capacity){
        const slot=this.slots.find(s=>!s.entry&&!s.finish)!
        const shot=!e.intent.loop
        this.play(e,slot)
        if(slot.entry)occupied++
        else {if(shot)this.dropped++;this.again=true}
      }
    }
    let sounding=0,releasing=0
    const live:Admitted[]=[]
    for(const slot of this.slots){
      if(slot.until!==undefined){releasing++;next=Math.min(next,slot.until)}
      const e=slot.entry,q=e?.last
      if(!e||!q)continue
      sounding++
      if(this.hooks)live.push({owner:q.owner,key:q.key,bus:q.bus,gain:q.gain,sequence:q.sequence,mix:this.info(e)})
    }
    this.counts={eligible:list.length,selected:selected.size,sounding,releasing,
      waiting:selected.size-sounding,virtual,pending,dropped:this.dropped}
    // Resolve once after the whole batch's starts/ends. Duck factors are
    // positive, so this pass changes levels only, never the winning prefix.
    if(this.hooks){
      const d=this.hooks.resolve(t,live,this.resetMix||!this.open||this.away)
      if(d.next!==undefined&&d.next>t)next=Math.min(next,d.next)
      if(d.radio!==this.factors.radio.duck||d.crowd!==this.crowd){
        this.factors.radio.duck=d.radio;this.crowd=d.crowd
        for(const {entry:e} of this.slots)if(e?.live){
          e.live.node.set(this.sourceGain(e),e.target.pan,t,e.strength)
          this.publish(e,true)
        }
      }
    }
    this.resetMix=false
    for(const [bus,b] of g.channels){
      const f=this.factors[bus]
      b.set(this.away&&bus!=='interface'?0:f.user*f.policy*f.duck,t)
    }
    this.wake(next)
    this.hooks?.changed()
  }
  commit(pose:Pose,snap=false){
    const old=this.pose.ear,next=pose.ear
    if(snap&&(old.x!==next.x||old.y!==next.y||old.z!==next.z)){
      this.resetMix=true
      // Local teleports can bypass travel(). Drop old contacts and tails
      // before the first refresh at the new ear. Keep programme ownership.
      for(const e of this.entries.values())if(e.intent&&!e.intent.loop&&e.s.bus!=='interface'){
        e.intent=undefined;this.release(e,true)
      }
      this.graph?.clear()
    }
    this.pose=pose;this.batching=false
    if(snap&&this.open&&!this.away&&this.ctx)this.graph?.profile(this.response(),this.ctx.currentTime,true)
    this.refresh()
  }
  gate(open:boolean){if(open&&!this.open)this.graph?.clear();this.open=open;this.refresh()}
  travel(away:boolean){if(!away&&this.away)this.graph?.clear();this.away=away;this.refresh()}
  batchLevels(write:()=>void){
    const outer=this.batching
    this.batching=true
    try{write()}finally{
      this.batching=outer
      if(!outer)this.refresh()
    }
  }
  setBus(bus:Bus,user:number,policy=1,duck=1){
    if(!buses.includes(bus)||![user,policy,duck].every(unit))return false
    this.factors[bus]={user,policy,duck};this.refresh();return true
  }
  setMaster(n:number){if(!unit(n))return false;this.master=n;this.refresh();return true}
  levels(){return structuredClone({master:this.master,buses:this.factors})}
  setPolicy(fn:Policy,hooks?:PolicyHooks){
    if(this.closed||this.selector)throw Error('Policy already installed')
    this.selector=fn;this.hooks=hooks
    try{this.refresh()}catch(error){this.selector=undefined;this.hooks=undefined;throw error}
    return ()=>{if(this.selector===fn){
      this.selector=undefined;this.hooks=undefined
      if(hooks){this.crowd=1;this.factors.radio.duck=1}
      this.refresh()
    }}
  }
  describe(owner:string,key:string,info:MixInfo){
    const id=JSON.stringify([owner,key]),entry=this.entries.get(id)
    if(this.closed||this.descriptions.has(id)||entry?.s.mix||entry?.intent)throw Error('Conflicting audio description')
    const value=metadata(info)
    if(entry)this.hooks?.audit(entry.s.bus,value)
    this.descriptions.set(id,value)
    return ()=>{
      if(this.descriptions.get(id)!==value)return
      this.descriptions.delete(id);this.refresh()
    }
  }
  insert(stage:InsertStage,factory:Insert){
    if(this.closed||this.inserts.has(stage)||!['world','accessibility'].includes(stage))throw Error('Invalid audio insert')
    const lease={factory,remove:this.graph?.insert(stage,factory)}
    this.inserts.set(stage,lease)
    return ()=>{
      if(this.inserts.get(stage)!==lease)return
      this.inserts.delete(stage);lease.remove?.()
    }
  }
  // A subscriber joining after playback began can reconcile published voices only.
  activeCues():Cue[]{
    return [...this.entries.values()].flatMap(({last})=>last?[structuredClone(last)]:[])
  }
  muted(bus:Bus){
    const {user,policy,duck}=this.factors[bus]
    return !this.open||this.away&&bus!=='interface'||this.master*user*policy*duck===0
  }
  observe(fn:(event:Cue)=>void){
    if(!this.closed)this.observers.add(fn)
    return ()=>this.observers.delete(fn)
  }
  replace(f:Family){
    if(this.closed||this.leases.has(f))throw Error('Family already replaced')
    this.leases.add(f);this.refresh()
    let held=true
    return ()=>{if(held){held=false;this.leases.delete(f);this.refresh()}}
  }
  surface(owner:string,key:string,shape:Shape,material:Material){
    const id=JSON.stringify([owner,key])
    if(this.closed||this.surfaces.has(id))throw Error('Duplicate surface')
    const item={shape,material};this.surfaces.set(id,item)
    let detach=this.geometry.insert(item)
    this.refresh()
    return {update:(shape:Shape,material:Material)=>{
        if(this.surfaces.get(id)!==item)return
        detach()
        Object.assign(item,{shape,material})
        detach=this.geometry.insert(item)
        this.refresh()
      },
      remove:()=>{if(this.surfaces.get(id)===item){this.surfaces.delete(id);detach();this.refresh()}}}
  }
  profile(owner:string,key:string,contains:(p:Point)=>boolean,response:Response){
    const id=JSON.stringify([owner,key]),{delay,decay,wet,priority=0}=response
    if(this.closed||this.zones.has(id)||!(delay>=.001&&delay<=.1&&decay>=.05&&decay<=5&&unit(wet)&&Number.isInteger(priority)))throw RangeError('Invalid profile')
    const item={contains,response};this.zones.set(id,item);this.refresh()
    return ()=>{if(this.zones.get(id)===item){this.zones.delete(id);this.refresh()}}
  }
  stats(){return {...this.counts,dropped:this.dropped,handles:this.entries.size,active:this.slots.flatMap(s=>s.entry?[s.entry.key]:[])}}
  detach(){
    this.open=false;this.batching=true;this.wake()
    for(const e of this.entries.values()){
      this.release(e,true)
      if(this.closed||!e.intent?.loop)e.intent=undefined
      if(typeof e.s.asset==='function'&&!e.instrument)e.buffer=undefined
    }
    for(const slot of this.slots)slot.finish?.()
    for(const lease of this.inserts.values()){lease.remove?.();lease.remove=undefined}
    this.hooks?.resolve(this.ctx?.currentTime??0,[],true)
    if(this.hooks){this.crowd=1;this.factors.radio.duck=1}
    this.counts={eligible:0,selected:0,sounding:0,releasing:0,waiting:0,virtual:0,pending:0,dropped:this.dropped}
    this.batching=false
    for(const a of this.assets.values())a.abort.abort()
    this.graph?.clear();this.assets.clear();this.ctx=undefined;this.graph=undefined
    this.hooks?.changed()
  }
  dispose(){
    this.closed=true;this.selector=undefined;this.detach();this.hooks=undefined;this.inserts.clear();this.descriptions.clear()
    for(const e of this.entries.values())e.data.reject(new Error('Audio service disposed'))
    this.entries.clear();this.observers.clear();this.leases.clear();this.surfaces.clear();this.geometry=new Geometry();this.zones.clear()
  }
}
export type Handle=ReturnType<AudioService['register']>
