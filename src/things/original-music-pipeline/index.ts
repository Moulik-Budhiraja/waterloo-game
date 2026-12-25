import type {SoundAssets,Lease,Area} from '../sound-asset-pipeline/index.ts'
import {Pages,frozen,type Loader} from './pages.ts'

type Bank=Pick<SoundAssets,'revision'|'lookup'|'verifyRights'|'credits'|'prepare'|'release'|'stats'|'subscribe'>
export type Cut='clean'|'full'|'backing'
export type Route={consumer:string,use:string,cut:Cut}
export type Summary=Readonly<{
  id:string,work:string,revision:number,title:string,artist:string,genre:string,languages:readonly string[],
  moods:readonly string[],instruments:readonly string[],energy:number,tempo:number,theme:string,role:string,
  tags:readonly string[],stations:readonly string[],routes:readonly Readonly<Route>[],
  start:number,end:number|null,assets:readonly string[],pages:readonly string[]
}>
export type Filter=Partial<Route>&{language?:string,genre?:string,mood?:string,instrument?:string,
  energy?:readonly [number,number],tempo?:readonly [number,number],theme?:string,role?:string}
type Cursor={release:string,id:string}
export type Clip=Readonly<{assetId:string,revision:number,scope:string,frames:number,lufs:number,peak:number,
  rights:string,language:string,spoken:readonly {start:number,end:number,text:string}[],stem?:string}>
export type Variant=Route&{combination?:string,loop?:string,clips:readonly Clip[]}
export type Track=Readonly<{id:string,revision:number,credits:readonly string[],variants:readonly Variant[],
  sections:readonly {id:string,start:number,end:number}[],grid:readonly number[],markers:readonly number[]}>
export type Request=Omit<Route,'cut'>&{cut?:Cut,section?:string,loop?:string,combination?:string,
  stems?:readonly string[],offset?:number,signal?:AbortSignal}
export type Resolved=Readonly<{summary:Summary,track:Track,variant:Variant,offset:number,end:number,release:string}>
export type Owner={id:string,generation:number,current:()=>boolean,stop:()=>void}
export type Event={event:'release'|'unavailable'|'withdrawn'|'queued'|'ready'|'failed'|'revoked'|'released',
  ids:readonly string[],reason:string,token?:number}
export class MusicError extends Error{
  readonly reason:string
  constructor(reason:string){super(reason);this.reason=reason}
}
function need(ok:unknown,reason:string):asserts ok{if(!ok)throw new MusicError(reason)}
function valid(f:Filter){
  need(f&&Object.getPrototypeOf(f)===Object.prototype,'filter')
  for(const [key,v] of Object.entries(f)){
    if(key==='energy'||key==='tempo'){
      const [a,b]=key==='energy'?[1,5]:[30000,300000]
      need(Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)&&a<=v[0]&&v[0]<=v[1]&&v[1]<=b,key)
    }else need(['consumer','use','language','genre','mood','instrument','theme','role','cut'].includes(key)
      &&typeof v==='string'&&/^[a-zA-Z0-9._-]+$/.test(v),'filter')
  }
  need(['clean','full','backing'].includes(f.cut??'clean')&&(f.cut!=='full'||f.consumer),'cut')
}
function matches(s:Summary,f:Filter){
  return (!f.language||s.languages.includes(f.language))&&(!f.genre||f.genre===s.genre)&&
    (!f.mood||s.moods.includes(f.mood))&&(!f.instrument||s.instruments.includes(f.instrument))&&
    (!f.theme||f.theme===s.theme)&&(!f.role||f.role===s.role)&&
    (!f.tempo||f.tempo[0]<=s.tempo&&s.tempo<=f.tempo[1])&&(!f.energy||f.energy[0]<=s.energy&&s.energy<=f.energy[1])&&
    s.routes.some(r=>r.cut===(f.cut??'clean')&&(!f.consumer||r.consumer===f.consumer)&&(!f.use||r.use===f.use))
}
export function radioClip(r:Resolved,station:string){
  const {summary:s,variant:v}=r,c=v.clips[0]
  need(v.cut==='clean'&&v.consumer.startsWith('radio-')&&s.stations.includes(station)&&
    v.clips.length===1&&!v.loop&&!v.combination&&!c.stem&&c.lufs>=-23&&c.lufs<=-21&&c.peak<=-2,'radio')
  const seconds=c.frames/48000
  if(v.use==='song')need(Number.isInteger(seconds)&&seconds>=129&&seconds<=506,'duration')
  return frozen({...c,title:s.title,artist:s.artist,track:s.id,work:s.work,tempo:s.tempo,mood:s.moods[0],clean:c.assetId})
}

const unavailable=Object.freeze({available:false,reason:'unavailable'} as const)
export class Music{
  private rows=new Map<string,Summary>()
  private listeners=new Set<(e:Event)=>void>()
  private groups=new Map<number,{id:string,close:(reason?:string)=>void}>()
  private issued=new WeakSet<Resolved>()
  private serial=0
  private bank:Bank
  private pages:Pages
  private host=new AbortController()
  private clock:()=>number
  readonly release:string
  constructor(bank:Bank,signal:AbortSignal,index?:{release:string,sound:string,rows:readonly Summary[]},
    load:Loader=async(hash,signal)=>{
      const response=await fetch('/assets/things/original-music-pipeline/'+hash+'.json',{signal})
      need(response.ok,'detail')
      return response.text()
    },clock=Date.now){
    this.clock=clock
    this.bank=bank
    this.pages=new Pages(load)
    this.release=index?.release??''
    if(signal.aborted){this.host.abort();return}
    let previous=''
    if(index?.sound===bank.revision)for(const row of index.rows){
      need(row.id>previous&&row.pages.length&&row.routes.some(r=>r.cut==='clean'),'summary order')
      previous=row.id
      this.rows.set(row.id,frozen(structuredClone(row)))
    }
    const off=bank.subscribe(e=>{
      if(e.event==='revoked')for(const s of this.rows.values())if(s.assets.includes(e.assetId)&&s.revision===e.revision)
        this.withdraw(s.work,e.reason)
    })
    let timer:ReturnType<typeof setTimeout>
    const scan=()=>{
      clearTimeout(timer)
      let delay=Infinity
      for(const s of this.rows.values())if(s.end!==null)delay=Math.min(delay,s.end-this.clock())
      if(delay<=0){
        for(const s of this.rows.values())if(s.end!==null&&s.end<=this.clock())this.remove([s.id],'expired')
        scan()
      }else if(isFinite(delay))timer=setTimeout(scan,Math.min(delay,2147483647))
    }
    if(this.rows.size){
      globalThis.document?.addEventListener('visibilitychange',scan,{signal})
      globalThis.window?.addEventListener('pageshow',scan,{signal})
      scan()
    }
    signal.addEventListener('abort',()=>{
      this.host.abort()
      clearTimeout(timer);off()
      for(const g of this.groups.values())g.close()
      this.rows.clear();this.pages.clear();this.listeners.clear()
    },{once:true})
  }
  stats(){return {...this.pages.stats(),groups:this.groups.size,sound:this.bank.stats()}}
  subscribe(fn:(e:Event)=>void){
    if(!this.host.signal.aborted){
      this.listeners.add(fn)
      try{fn(frozen({event:'release',ids:[...this.rows.keys()],reason:this.release}))}catch{}
    }
    return ()=>this.listeners.delete(fn)
  }
  private emit(e:Event){for(const fn of this.listeners)try{fn(frozen(e))}catch{}}
  private remove(ids:string[],reason:string){
    if(!ids.length)return
    for(const id of ids)this.rows.delete(id)
    for(const g of this.groups.values())if(ids.includes(g.id))g.close(reason)
    this.pages.clear()
    this.emit({event:'withdrawn',ids,reason})
  }
  withdraw(work:string,reason='dispute'){
    this.remove([...this.rows.values()].filter(s=>s.work===work).map(s=>s.id),reason)
  }
  private eligible(id:string){
    const s=this.rows.get(id)
    if(s){
      const now=this.clock()
      if(s.end!==null&&now>=s.end)this.remove([id],'expired')
      else if(now>=s.start)return s
    }
    return undefined
  }
  summary(id:string){
    return this.eligible(id)??unavailable
  }
  credits(id:string){
    const row=this.activeSummary(id)
    return frozen(this.bank.credits().filter(c=>row.assets.includes(c.assetId)&&c.revision===row.revision))
  }
  find(filter:Filter={},afterId?:Cursor,limit=32){
    valid(filter)
    need(Number.isInteger(limit)&&limit>=1&&limit<=64,'limit')
    if(afterId!==undefined)need(afterId?.release===this.release&&this.rows.has(afterId.id),'cursor')
    const rows:Summary[]=[]
    let next:Cursor|null=null
    for(const [id,s] of this.rows){
      if(afterId&&id<=afterId.id||!this.eligible(id)||!matches(s,filter))continue
      if(rows.length===limit){next={id:rows.at(-1)!.id,release:this.release};break}
      rows.push(s)
    }
    return frozen({rows,next})
  }
  private activeSummary(id:string){
    const s=this.eligible(id)
    need(s,'unavailable')
    return s
  }
  private active(id:string,revision:number){
    const s=this.activeSummary(id)
    need(s&&s.revision===revision,'unavailable')
    return s
  }
  async track(id:string,revision:number,signal?:AbortSignal):Promise<Track>{
    const s=this.active(id,revision)
    const guard=AbortSignal.any([this.host.signal,AbortSignal.timeout(15000),...signal?[signal]:[]])
    const parts:string[]=[]
    try{
      for(const hash of s.pages){
        const raw=await this.pages.read(hash,guard)
        guard.throwIfAborted();this.active(id,revision)
        const page=JSON.parse(raw)
        need(page.id===id&&page.revision===revision&&page.ordinal===parts.length,'continuation')
        parts.push(page.data)
      }
      const track=JSON.parse(parts.join(''))
      need(track.id===id&&track.revision===revision,'detail identity')
      return frozen(track)
    }catch(error){
      this.emit({event:'unavailable',ids:[id],reason:String(error)})
      throw error
    }
  }
  async resolve(id:string,revision:number,q:Request):Promise<Resolved>{
    // Capture the selection before yielding to a shared detail load.
    q={...q,stems:q.stems&&[...q.stems]}
    const cut=q.cut??'clean'
    need(q.consumer&&q.use&&matches(this.active(id,revision),{consumer:q.consumer,use:q.use,cut}),'route')
    need((q.loop===undefined||q.section===undefined)&&(!q.stems||q.stems.every(s=>typeof s==='string'&&s.length))&&(q.combination===undefined||q.stems===undefined)&&(!q.stems||q.stems.length),'selection')
    const track=await this.track(id,revision,q.signal)
    q.signal?.throwIfAborted()
    const summary=this.active(id,revision)
    const variant=track.variants.find(v=>v.consumer===q.consumer&&v.use===q.use&&v.cut===cut&&v.loop===q.loop&&
      (q.stems?JSON.stringify(q.stems)===JSON.stringify(v.clips.map(c=>c.stem)):v.combination===q.combination))
    need(variant&&variant.clips.length,'variant')
    const section=q.section===undefined?undefined:track.sections.find(s=>s.id===q.section)
    need(q.section===undefined||section,'section')
    const start=section?.start??0,end=section?.end??variant.clips[0].frames,offset=start+(q.offset??0)
    need(Number.isSafeInteger(offset)&&offset>=start&&offset<end,'offset')
    for(const c of variant.clips)need(summary.assets.includes(c.assetId)&&c.revision===revision&&
      c.frames===variant.clips[0].frames&&end<=c.frames&&c.rights,'clip')
    const r=frozen({summary,track,variant,offset,end,release:this.release})
    this.issued.add(r)
    return r
  }
  async acquire(r:Resolved,owner:Owner,signal:AbortSignal){
    need(this.issued.has(r),'release')
    const {id,revision}=r.summary,token=++this.serial,abort=new AbortController()
    const leases:Lease[]=[],areas=new Map<Area,string>()
    let closed=false,ready=false
    const event=(event:Event['event'],reason='')=>this.emit({event,ids:[id],reason,token})
    const dispose=()=>close()
    const close=(reason?:string)=>{
      if(closed)return
      closed=true;this.groups.delete(token);signal.removeEventListener('abort',dispose)
      if(reason)event('revoked',reason)
      const release=()=>{
        abort.abort()
        for(const l of leases)l.dispose()
        for(const [area,key] of areas)this.bank.release(key,area)
        event('released')
      }
      if(ready){
        try{owner.stop()}catch(error){event('failed',String(error))}
        setTimeout(release,20)
      }else release()
    }
    const check=()=>{
      need(!closed&&!signal.aborted&&owner.current(),'generation')
      this.active(id,revision)
      for(const c of r.variant.clips)need(this.bank.verifyRights(c.assetId,c.revision).approved,'rights')
      for(const l of leases)l.check()
    }
    this.groups.set(token,{id,close})
    signal.addEventListener('abort',dispose,{once:true})
    event('queued')
    try{
      check()
      await Promise.all(r.variant.clips.map(async c=>{
        const found=this.bank.lookup(c.assetId,c.revision)
        need(found.available&&found.deliveries.every(d=>d.areas.includes(c.scope)&&d.assetId===c.assetId)&&
          Math.max(...found.deliveries.map(d=>d.chunk[1]))===c.frames,'sound revision')
        const area={owner:owner.id,generation:owner.generation,scope:c.scope,revision:c.revision,offset:r.offset,
          timing:found.deliveries[0].timing}
        areas.set(area,c.assetId)
        const l=await this.bank.prepare(c.assetId,area,abort.signal)
        if(closed){l.dispose();throw new MusicError('released')}
        leases.push(l);check()
      }))
      check()
      const order=(l:Lease)=>r.variant.clips.findIndex(c=>c.assetId===l.assetId)
      leases.sort((a,b)=>order(a)-order(b))
      ready=true;event('ready');check()
      return Object.freeze({token,leases:Object.freeze(leases),check,dispose})
    }catch(error){if(!closed)event('failed',String(error));dispose();throw error}
  }
}
