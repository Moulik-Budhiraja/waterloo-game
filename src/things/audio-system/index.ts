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
  gain?:number,send?:number,r?:number,R?:number,priority?:number,family?:Family}
export type Start={loop?:boolean,delay?:number,offset?:number,programme?:()=>number}
export type Candidate={owner:string,key:string,id:string,priority:number,gain:number}
export type Policy=(list:Candidate[])=>string[]
export type Cue=Metadata & {phase:'start'|'update'|'end',owner:string,key:string,sequence:number,time:number,bus:Bus,position?:Point,
  right:number,forward:number,elevation:number,active:boolean,gain:number}
export type Shape=({a:Point,b:Point,base:number,top:number,radius:number}|{polygon:Point[],holes?:Point[][]}) & {replacement?:{layout:string,level:number,edge:number,interval:[number,number]}}
export type Material={kind:'opening'|'glass'|'solid door'|'wall'|'floor',open?:number}
export type Response={delay:number,decay:number,wet:number,priority?:number}
type Graph=ReturnType<typeof graph>
type Playback={node:ReturnType<Graph['voice']>,stop:()=>void,sequence:number,at:number,timer?:number}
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
  private sequence=0
  private slots=Array.from({length:48},()=>({} as {entry?:Entry,finish?:()=>void}))
  private ctx?:AudioContext
  private graph?:Graph
  private open=false
  private away=false
  private closed=false
  batching=false
  attach(c:AudioContext,output:GainNode){
    this.ctx=c;this.graph=graph(c,output)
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
    const e=new Entry(owner,key,id,{...source,gain,bus,point:source.point&&point(source.point)})
    this.entries.set(id,e);this.load(e)
    const alive=()=>this.entries.get(id)===e
    const stop=()=>{
      if(!alive())return false
      e.intent=undefined;this.release(e);return true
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
        if(!alive()||e.failed||!valid(opts.delay??0)||!valid(opts.offset??0))return false
        if(opts.loop&&e.intent?.loop)return true
        stop()
        if(!opts.loop&&(!this.open||this.away&&bus!=='interface'||!e.buffer&&!e.instrument||(opts.offset??0)>=(e.buffer?.duration??Infinity)))return false
        e.intent={...opts,at:(this.ctx?.currentTime??0)+(opts.delay??0)}
        this.refresh()
        return !!e.intent
      },
      move:(p:Point)=>{if(!alive()||!e.s.point)return false;e.s.point=point(p);this.refresh();return true},
      setGain:(g:number)=>{if(!alive()||!valid(g))return false;e.s.gain=g;this.refresh();return true},
      stop,dispose:()=>{if(!stop())return false
        this.entries.delete(id)
        const clip=this.assets.get(asset as Loader)
        if(clip?.owners.delete(e)&&!clip.owners.size){clip.abort.abort();this.assets.delete(asset as Loader)}
        e.data.reject(new Error('Disposed'));return true}
    }
  }
  private publish(e:Entry,active:boolean){
    const v=e.live,c=this.ctx
    if(!v||!c||active&&c.currentTime<v.at||!active&&!e.last)return
    const {owner,key,s,target}=e,{kind,speaker,textKey,language,bus}=s
    const event:Cue={phase:active?e.last?'update':'start':'end',owner,key,kind,speaker,textKey,language,bus,sequence:v.sequence,time:c.currentTime,position:s.point,
      right:target.right,forward:target.forward,elevation:target.elevation,active,gain:active?this.level(e):0}
    const old=e.last
    if(active&&old&&old.gain===event.gain&&old.right===event.right&&old.forward===event.forward&&old.elevation===event.elevation&&
      old.position?.x===s.point?.x&&old.position?.y===s.point?.y&&old.position?.z===s.point?.z)return
    e.last=active?event:undefined
    for(const fn of this.observers)try{fn({...event,position:s.point&&{...s.point}})}catch{}
  }
  private release(e:Entry,immediate=false){
    const v=e.live,c=this.ctx
    if(!v||!c)return
    const slot=this.slots.find(s=>s.entry===e)!
    clearTimeout(v.timer)
    this.publish(e,false);e.live=undefined;slot.entry=undefined
    v.node.set(0,e.target.pan,c.currentTime,e.strength)
    let timer=0
    const finish=()=>{
      clearTimeout(timer)
      try{v.stop()}catch{}
      v.node.disconnect();slot.finish=undefined;this.refresh()
    }
    if(immediate||v.at>c.currentTime){v.node.disconnect();try{v.stop()}catch{}}
    else {slot.finish=finish;timer=window.setTimeout(finish,20)}
  }
  private play(e:Entry,slot:typeof this.slots[number]){
    const c=this.ctx!,s=e.s,i=e.intent!,at=Math.max(c.currentTime,i.at)
    if(e.buffer&&typeof s.asset==='function'&&(s.asset as Loader).approved?.()===false){
      e.intent=undefined;return
    }
    let offset:number
    try{offset=i.programme?.()??((i.offset??0)+(i.loop?at-i.at:0))}
    catch{e.intent=undefined;return}
    if(!valid(offset)||!i.loop&&offset>=(e.buffer?.duration??Infinity)){e.intent=undefined;return}
    const node=this.graph!.voice(s.bus,!!s.point,s.send??(s.point&&s.bus!=='interface'?1:0))
    node.set(s.gain*e.target.gain,e.target.pan,c.currentTime,e.strength)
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
    const end=()=>{if(e.live===live){e.intent=undefined;this.release(e,true);this.refresh()}}
    instrument.ended.then(end,end)
    const announce=()=>{
      if(e.live!==live)return
      if(c.currentTime<at)live.timer=window.setTimeout(announce,Math.max(2,(at-c.currentTime)*1000))
      else this.publish(e,true)
    }
    announce()
  }
  private level(e:Entry){
    const f=this.factors[e.s.bus]
    return e.target.gain*e.s.gain*f.user*f.policy*f.duck*this.master
  }
  private refresh(){
    const c=this.ctx,g=this.graph
    if(!c||!g||this.batching||this.closed)return
    const t=c.currentTime
    if(this.open&&!this.away)g.profile(this.response(),t)
    g.master(this.master,t)
    for(const [bus,b] of g.channels){
      const f=this.factors[bus]
      b.set(this.away&&bus!=='interface'?0:f.user*f.policy*f.duck,t)
    }
    const list:Candidate[]=[]
    const strength=this.geometry.paths(this.pose.ear)
    for(const e of this.entries.values()){
      if(!e.intent||!this.open||this.away&&e.s.bus!=='interface'||!e.buffer&&!e.instrument||e.s.family&&this.leases.has(e.s.family))continue
      e.target=transfer(this.pose,e.s.point,e.s.r,e.s.R)
      const p=e.s.point
      if(p&&e.target.gain&&e.s.gain){
        const s=strength(p)
        e.strength=s;e.target.gain*=4**-s
      }
      if(this.level(e)>0)list.push({owner:e.owner,key:e.key,id:e.id,priority:e.s.priority??0,gain:e.target.gain*e.s.gain})
    }
    list.sort((a,b)=>b.priority-a.priority||b.gain-a.gain||compare(a.owner,b.owner)||compare(a.key,b.key))
    const candidates=new Map(list.map(q=>[q.id,q]))
    let order=list.map(q=>q.id)
    if(this.selector)try{
      const ids=this.selector(list.map(q=>({...q})))
      order=[...new Set(ids.map(k=>candidates.has(k)?k:list.find(q=>q.key===k)?.id).filter((k):k is string=>!!k))]
    }catch{}
    // Reserve a fading slot for the latest selection. Never restart a stolen shot.
    const selected=new Set(order.slice(0,48))
    for(const e of this.entries.values())if(e.intent&&!selected.has(e.id)){
      if(!e.intent.loop)e.intent=undefined
      this.release(e)
    }
    for(const id of selected){
      const e=this.entries.get(id)!
      if(e.live){
        e.live.node.set(e.s.gain*e.target.gain,e.target.pan,t,e.strength);this.publish(e,true)
      }else{
        const slot=this.slots.find(s=>!s.entry&&!s.finish)
        if(slot)this.play(e,slot)

      }
    }
  }
  commit(pose:Pose,snap=false){
    const old=this.pose.ear,next=pose.ear
    if(snap&&(old.x!==next.x||old.y!==next.y||old.z!==next.z)){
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
  setPolicy(fn:Policy){
    if(this.closed||this.selector)throw Error('Policy already installed')
    this.selector=fn;this.refresh()
    return ()=>{if(this.selector===fn){this.selector=undefined;this.refresh()}}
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
    const sync=()=>{this.geometry.rebuild(this.surfaces.values());this.refresh()}
    sync()
    return {update:(shape:Shape,material:Material)=>{
        if(this.surfaces.get(id)===item){Object.assign(item,{shape,material});sync()}
      },
      remove:()=>{if(this.surfaces.get(id)===item){this.surfaces.delete(id);sync()}}}
  }
  profile(owner:string,key:string,contains:(p:Point)=>boolean,response:Response){
    const id=JSON.stringify([owner,key]),{delay,decay,wet,priority=0}=response
    if(this.closed||this.zones.has(id)||!(delay>=.001&&delay<=.1&&decay>=.05&&decay<=5&&unit(wet)&&Number.isInteger(priority)))throw RangeError('Invalid profile')
    const item={contains,response};this.zones.set(id,item);this.refresh()
    return ()=>{if(this.zones.get(id)===item){this.zones.delete(id);this.refresh()}}
  }
  stats(){return {handles:this.entries.size,active:this.slots.flatMap(s=>s.entry?[s.entry.key]:[])}}
  detach(){
    this.open=false;this.batching=false
    for(const e of this.entries.values()){
      this.release(e,true)
      if(!e.intent?.loop)e.intent=undefined
      if(typeof e.s.asset==='function'&&!e.instrument)e.buffer=undefined
    }
    for(const slot of this.slots)slot.finish?.()
    for(const a of this.assets.values())a.abort.abort()
    this.graph?.clear();this.assets.clear();this.ctx=undefined;this.graph=undefined
  }
  dispose(){
    this.closed=true;this.selector=undefined;this.detach()
    for(const e of this.entries.values())e.data.reject(new Error('Audio service disposed'))
    this.entries.clear();this.observers.clear();this.leases.clear();this.surfaces.clear();this.geometry=new Geometry();this.zones.clear()
  }
}
export type Handle=ReturnType<AudioService['register']>
