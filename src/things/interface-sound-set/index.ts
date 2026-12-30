import type {AudioService,Instrument} from '../audio-system/index.ts'
import type {SoundAssets,Occurrence} from '../sound-asset-pipeline/index.ts'
import {cues,score,sets,stroke,type Cue} from './bank.ts'
export type {Cue}
declare const identity:unique symbol
export type Token=Readonly<{[identity]:true}>
export type Result=Readonly<{token:Token,control:string,revision:number,outcome:Cue|'cancel',
  phase:'confirmed'|'pending'|'cancel',visible:boolean,device:string,previous?:number|boolean,
  final?:number|boolean,dedicated:boolean}>
type Request={owner:string,id:number,cue:Cue,revision:number}
type Pending={owner:string,id:number,reserved:boolean,best?:Request}
type Handle=ReturnType<AudioService['register']>
type Voice={handle:Handle,owner:string,occurrence:Occurrence,admitted:boolean}
const rank:Record<Cue,number>={urgent:0,error:1,'money-in':2,'money-out':2,'map-open':3,'map-close':3,
  waypoint:4,unlock:5,'phone-raise':6,'phone-lower':6,notification:7,toggle:8,back:9,select:10,slider:11,hover:12}
const group=(id:Cue)=>id==='hover'||id==='slider'?125:id.startsWith('money-')?180:id==='notification'?1500:id==='urgent'?750:60
const compare=(a:Request,b:Request)=>rank[a.cue]-rank[b.cue]||
  (a.owner<b.owner?-1:a.owner>b.owner?1:String(a.id)<String(b.id)?-1:String(a.id)>String(b.id)?1:0)
let generation=0
export class InterfaceSounds {
  private generation=++generation
  private serial=0
  private voices=new Map<string,Voice>()
  private owners=new Map<string,number>()
  private pending=new Map<Token,Pending>()
  private open=new Set<Map<number,Token>>()
  private batch:Request[]=[]
  private history:number[]=[]
  private last=new Map<number,number>()
  private drops:Record<string,number>={}
  private counts=Object.fromEntries(cues.map(id=>[id,0]))
  private retired=false
  private off:()=>void
  private audio:AudioService
  private assets:Pick<SoundAssets,'select'|'admit'|'cancel'>
  private gate:()=>boolean
  private now:()=>number
  private travelling=false
  constructor(audio:AudioService,assets:InterfaceSounds['assets'],gate:()=>boolean,now=()=>performance.now()){
    this.audio=audio;this.assets=assets;this.gate=gate;this.now=now
    this.off=audio.observe(e=>{
      if(e.owner!=='interface-sound-set')return
      const v=this.voices.get(e.key)
      if(!v)return
      if(e.phase==='start'&&e.active&&e.gain>0&&!v.admitted){
        if(!assets.admit(v.occurrence,e.sequence))return
        v.admitted=true
        const time=now(),cue=e.kind as Cue
        this.history.push(time);this.last.set(group(cue),time);this.counts[cue]++
      }else if(e.phase==='end'){
        // An interrupted voice still owns its nodes until the mixer calls stop.
        if(!e.interrupted)this.voices.delete(e.key)
        queueMicrotask(()=>v.handle.dispose())
      }
    })
  }
  read(){return {ready:!this.retired&&this.gate(),active:this.voices.size,drops:{...this.drops},admitted:{...this.counts}}}
  reserve(token:Token){
    const p=this.pending.get(token)
    if(!p||p.reserved)return false
    return p.reserved=true
  }
  attach(owner:string){
    if(this.retired||!owner.trim()||this.owners.has(owner))throw Error('Invalid interface owner')
    let max=-1,disposed=false
    this.owners.set(owner,-1)
    const tokens=new Map<number,Token>()
    this.open.add(tokens)
    const begin=(id:number)=>{
      if(disposed||this.retired||!Number.isSafeInteger(id)||id<=max)throw Error('Invalid occurrence')
      max=id
      const token=Object.freeze({}) as Token
      tokens.set(id,token)
      this.pending.set(token,{owner,id,reserved:false})
      return token
    }
    const result=(e:Result)=>{
      if(disposed||this.retired)return
      const p=this.pending.get(e.token)
      if(!p||p.owner!==owner||!Number.isSafeInteger(e.revision)||e.revision<this.owners.get(owner)!)return
      this.owners.set(owner,e.revision)
      if(e.dedicated||e.outcome==='cancel'||e.phase==='cancel'){p.reserved=true;return}
      if(!e.visible||!e.control||!e.device||e.phase!=='confirmed'||!cues.includes(e.outcome))return
      if([e.previous,e.final].some(v=>v!==undefined&&typeof v!=='boolean'&&!Number.isFinite(v)))return
      if((e.outcome==='slider'||e.outcome==='toggle')&&(e.previous===undefined||e.final===undefined||e.previous===e.final))return
      const next={owner,id:p.id,cue:e.outcome,revision:e.revision}
      if(!p.best||compare(next,p.best)<0)p.best=next
    }
    const end=(id:number)=>{
      const token=tokens.get(id)
      if(!token)return
      tokens.delete(id)
      const p=this.pending.get(token)
      this.pending.delete(token)
      if(p?.best&&!p.reserved)this.enqueue(p.best)
    }
    const dispose=()=>{
      if(disposed)return
      disposed=true
      for(const token of tokens.values())this.pending.delete(token)
      tokens.clear();this.open.delete(tokens);this.owners.delete(owner)
      this.batch=this.batch.filter(q=>q.owner!==owner)
      for(const v of this.voices.values())if(v.owner===owner)v.handle.stop()
    }
    return {begin,result,end,dispose}
  }
  private drop(reason:string){this.drops[reason]=(this.drops[reason]??0)+1}
  private enqueue(q:Request){
    if(!this.gate()||this.audio.muted('interface')||this.travelling&&q.cue!=='urgent')return this.drop('gate')
    if(!this.batch.length)queueMicrotask(()=>{
      const batch=this.batch
      this.batch=[]
      const winner=batch.filter(r=>this.owners.get(r.owner)===r.revision).sort(compare)[0]
      if(winner)this.play(winner)
    })
    this.batch.push(q)
  }
  private play({owner,cue}:Request){
    const audio=this.audio,time=this.now(),interval=group(cue)
    if(this.retired||!this.gate()||audio.muted('interface')||audio.batching)return this.drop('gate')
    this.history=this.history.filter(t=>time-t<1000)
    if(time-(this.last.get(interval)??-Infinity)<interval||
      cue!=='urgent'&&(time-(this.history.at(-1)??-Infinity)<60||this.history.length>=8))return this.drop('rate')
    if(this.voices.size>=2)return this.drop('capacity')
    const key=this.generation+'-'+(++this.serial),occurrence={owner:'interface-sound-set',key}
    const instrument:Instrument=(c,input,at)=>{
      const take=this.assets.select(sets[cue],'player',occurrence,0)
      if(take?.slot===undefined)throw Error('Unavailable stroke')
      const sound=stroke(c,input,at,cue,take.slot)
      return {ended:sound.ended,stop:()=>{sound.stop();this.voices.delete(key)}}
    }
    const priority=interval===125?10:cue==='urgent'?29:25
    let handle:Handle|undefined
    try{
      handle=audio.register(occurrence.owner,key,{bus:'interface',kind:cue,send:0,gain:score[cue].gain,
        asset:{instrument},priority,mix:{occurrence:key,role:'player'}})
      const voice:Voice={handle,owner,occurrence,admitted:false}
      this.voices.set(key,voice)
      handle.start()
      if(voice.admitted)return
    }catch{/* A failed audio path must not escape into input dispatch. */}
    this.voices.delete(key);this.assets.cancel(occurrence);handle?.dispose();this.drop('mixer')
  }
  interrupt(away=this.travelling){
    this.travelling=away
    this.batch=[];this.pending.clear()
    for(const tokens of this.open)tokens.clear()
    for(const v of this.voices.values())v.handle.stop()
  }
  dispose(){
    if(this.retired)return
    this.retired=true;this.off();this.interrupt()
    for(const v of this.voices.values())v.handle.dispose()
    this.voices.clear();this.owners.clear();this.open.clear()
  }
}
