import {convertQueries} from './query-codec.ts'
import {insideWorld} from '../../geo.ts'
import {consumeJSON} from './input.ts'
export type AreaKey=`${number}_${number}`
export type Position={x:number,z:number,y?:number,level?:number,interior?:string}
type Reason='start'|'move'|'flight'|'pin'|'restore'|'preview'
type Ref={url:string,bytes:number,digest:string}
export type Page={schema:number,key:AreaKey,version:string,bounds:number[],covered:boolean,ground:Ref,land:Ref,records?:Ref,compact?:{local:Ref,groups:Ref[]},namespace?:string,dx?:number}
export type Snapshot=Readonly<{generation:number,version:string,keys:readonly AreaKey[],bounds:readonly number[],level:number,ids:readonly string[],time:number}>
export type Ticket={sample(k:AreaKey,id:string):unknown,generation:number,staged:Promise<void>,ready:Promise<Snapshot>,cancel():void,commit():Promise<Snapshot>}
type Batch={publish():void,rollback():void,snapshot():unknown,dispose():void}
export type Provider={id:string,layer:string,stage(page:Page,signal:AbortSignal,local:{visible:boolean,target?:Position,onCleanup(fn:()=>void):void}):Batch|Promise<Batch>}
type EventName='request'|'progress'|'staged'|'entering'|'ready'|'leaving'|'removed'|'cancelled'|'failed'
type Notice={event:EventName,generation:number,reason:Reason,key:string,provider:string,completed:number,total:number,error?:string}
type Entry={page:Page,batches:Map<string,Batch>}
const abort=()=>new DOMException('Area cancelled','AbortError')
const root='/assets/things/world-streaming/'
function index(n:number){
  const v=Math.floor(n/256)
  if(!Number.isSafeInteger(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER-4)throw RangeError('Invalid area')
  return v
}
export function key(x:number,z:number):AreaKey{return `${index(x)}_${index(z)}`}
export function select(x:number,z:number){
  const keys:AreaKey[]=[]
  for(let i=index(x-32)-2;i<=index(x+32)+2;i++)for(let j=index(z-32)-2;j<=index(z+32)+2;j++)keys.push(`${i}_${j}`)
  return keys
}
function distance(k:string,x:number,z:number){
  const [i,j]=k.split('_').map(Number)
  return Math.hypot(Math.max(0,Math.abs(x-i*256-128)-128),Math.max(0,Math.abs(z-j*256-128)-128))
}
function deferred<T>(){
  let resolve!:(v:T)=>void,reject!:(e:unknown)=>void
  const promise=new Promise<T>((yes,no)=>{resolve=yes;reject=no})
  promise.catch(()=>{})
  return {resolve,reject,promise}
}
function pool(limit:number){
  let active=0,peak=0
  const queue=new Set<()=>void>()
  function run<T>(signal:AbortSignal,job:()=>Promise<T>){
    return new Promise<T>((resolve,reject)=>{
      const cancel=()=>{queue.delete(start);reject(abort())}
      function start(){
        signal.removeEventListener('abort',cancel)
        if(signal.aborted)return cancel()
        peak=Math.max(peak,++active)
        job().then(resolve,reject).finally(()=>{
          active--
          const next=queue.values().next().value
          if(next){queue.delete(next);next()}
        })
      }
      if(signal.aborted)return cancel()
      if(active<limit)start()
      else{queue.add(start);signal.addEventListener('abort',cancel,{once:true})}
    })
  }
  return {run,get count(){return active+queue.size},get peak(){return peak}}
}
function originalTransport(){
  return typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&
    new URLSearchParams(location.search).get('detail')==='source'
}
function safely(fn:()=>void){try{fn()}catch(e){console.error(e)}}
function dispose(e:Entry){for(const b of [...e.batches.values()].reverse())safely(()=>b.dispose());e.batches.clear()}
async function read(url:string,signal:AbortSignal){
  const r=await fetch(root+url,{cache:'no-cache',signal:AbortSignal.any([signal,AbortSignal.timeout(45000)])})
  if(!r.ok)throw Error(url+' HTTP '+r.status)
  return r.arrayBuffer()
}
function validate(ref:Ref){
  if(!/^[0-9a-f]{64}$/.test(ref.digest)||!['bin','json','png'].some(ext=>ref.url===ref.digest+'.'+ext)||!Number.isSafeInteger(ref.bytes)||ref.bytes<1)throw Error('Invalid payload reference')
}
async function verify(ref:Ref,b:ArrayBuffer){
  if(b.byteLength!==ref.bytes||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('')!==ref.digest)throw Error('Integrity '+ref.url)
  return b
}
async function stage(p:Provider,page:Page,signal:AbortSignal,visible=false,target?:Position){
  const stack:(()=>void)[]=[]
  const drain=()=>{for(const f of stack.splice(0).reverse())safely(f)}
  try{
    const b=await p.stage(page,signal,{visible,target,onCleanup:f=>stack.push(f)})
    let disposed=false
    return {publish:()=>b.publish(),rollback:()=>b.rollback(),snapshot:()=>b.snapshot(),dispose(){
      if(disposed)return
      disposed=true
      try{b.dispose()}finally{drain()}
    }}
  }catch(e){drain();throw Error('stage '+p.id+' '+page.key+' '+e)}
}
export class WorldStreaming{
  private live=new Map<AreaKey,Entry>()
  private providers=new Map<string,Provider>()
  private registrations=new Map<Provider,AbortController>()
  private starting=new Set<Promise<void>>()
  private listeners=new Map<EventName,Set<(n:Notice)=>void>>()
  private jobs=pool(6)
  private decodes=pool(2)
  private groups=new WeakMap<AbortSignal,Map<string,Promise<string[]>>>()
  private reserved=0
  private reservePeak=0
  private livePeak=0
  private views=0
  private viewPeak=0
  private serial=0
  private stopped=false
  private pending?:{tag:string,reason:Reason,join:()=>Ticket,cancel:()=>void}
  private state?:Snapshot
  time=0
  version:string
  constructor(version:string){this.version=version}
  key=key
  current(){return this.state}
  stats(){return {reserved:this.reserved,reservePeak:this.reservePeak,livePeak:this.livePeak,viewPeak:this.viewPeak,
    handles:[...this.live.values()].reduce((n,e)=>n+e.batches.size,0),ids:this.state?.ids.length,pages:this.live.size,jobs:this.jobs.count+this.decodes.count,fetchPeak:this.jobs.peak,decodePeak:this.decodes.peak,providers:this.providers.size,subscribers:[...this.listeners.values()].reduce((n,s)=>n+s.size,0)}}
  sample(k:AreaKey,layer:string,id:string){
    const e=this.live.get(k)
    for(const [name,p] of this.providers)if(p.layer===layer&&p.id===id&&e?.batches.has(name))return e.batches.get(name)!.snapshot()
    return {unavailable:true}
  }
  on(event:EventName,fn:(n:Notice)=>void){
    if(this.stopped)throw abort()
    const list=this.listeners.get(event)??new Set()
    this.listeners.set(event,list);list.add(fn)
    return ()=>{list.delete(fn)}
  }
  register(p:Provider){
    if(this.stopped||this.providers.has(p.id)||this.pending)throw Error('Unavailable provider '+p.id)
    this.providers.set(p.id,p)
    const ctrl=new AbortController()
    this.registrations.set(p,ctrl)
    const remove=()=>{
      if(this.providers.get(p.id)!==p)return
      ctrl.abort();this.providers.delete(p.id);this.registrations.delete(p)
      this.pending?.cancel()
      for(const e of this.live.values()){
        const b=e.batches.get(p.id);e.batches.delete(p.id)
        if(b)safely(()=>b.dispose())
      }
    }
    if(this.live.size){
      const entries=[...this.live.values()]
      const startup=Promise.allSettled(entries.map(e=>stage(p,e.page,ctrl.signal))).then(results=>{
        const batches=results.flatMap(q=>q.status==='fulfilled'?[q.value]:[])
        try{
          if(this.stopped||ctrl.signal.aborted||entries.some(e=>this.live.get(e.page.key)!==e)||batches.length!==entries.length)throw abort()
          batches.forEach((b,i)=>{b.publish();entries[i].batches.set(p.id,b)})
        }catch(error){
          for(const b of batches.reverse()){safely(()=>b.rollback());safely(()=>b.dispose())}
          remove()
          if((error as Error).name!=='AbortError')console.error(error)
        }
      })
      this.starting.add(startup)
      void startup.finally(()=>this.starting.delete(startup))
    }
    return remove
  }
  page(k:AreaKey){return this.live.get(k)?.page}
  decode<T>(signal:AbortSignal,job:()=>Promise<T>){return this.decodes.run(signal,job)}
  async roles(k:number,signal:AbortSignal){
    const bytes=await this.jobs.run(signal,()=>read('roles-'+k+'.json',signal))
    const {version,ref}=consumeJSON(bytes)
    if(version!==this.version)throw Error('Role version')
    return consumeJSON(await this.payload(ref,signal)) as Record<number,[string,string,number]>
  }
  async identity(id:string,signal:AbortSignal){
    if(!/^p[0-9]+$/.test(id))throw Error('Invalid identity')
    const bytes=await this.jobs.run(signal,()=>read('identity-'+Math.floor(Number(id.slice(1))/64)+'.json',signal))
    const {version,ref}=consumeJSON(bytes)
    if(version!==this.version)throw Error('Identity version')
    const rows=consumeJSON(await this.payload(ref,signal)) as import('../../household.ts').Town[]
    const batch=rows.find(row=>row.people.some(p=>p.id===id))
    if(signal.aborted)throw abort()
    if(!batch)throw Error('Identity mismatch')
    return batch
  }
  private async sheet(k:string,signal:AbortSignal){
    const b=await this.jobs.run(signal,()=>read('view-'+k+'.json',signal))
    const page=consumeJSON(b)
    if(page.version!==this.version||page.key!==k)throw Error('Invalid overview '+k)
    return page
  }
  async view(k:string,signal:AbortSignal){
    const page=await this.sheet(k,signal)
    return new Int16Array(await this.payload(page.raster,signal))
  }
  async vectors(k:string,layer:'map'|'air',signal:AbortSignal){
    this.viewPeak=Math.max(this.viewPeak,++this.views)
    try{
      const page=await this.sheet(k,signal)
      return consumeJSON(await this.payload(page[layer],signal))
    }finally{this.views--}
  }
  // A staging ticket may read the same route from several pages. Keep
  // shared rows serialized so each page receives independent objects.
  async records(page:Page,signal:AbortSignal){
    const {records,compact}=page
    if(!records)return
    validate(records)
    const cache=this.groups.get(signal)
    if(compact&&cache&&!originalTransport()){
      try{
        const {local,groups}=compact
        if(!Array.isArray(groups)||groups.length>128||local.bytes>records.bytes)throw Error('Invalid row groups')
        let total=0
        for(const ref of groups){
          validate(ref)
          if((total+=ref.bytes)>records.bytes)throw Error('Oversized row groups')
        }
        const [bytes,...tables]=await Promise.all([this.payload(local,signal),...groups.map(ref=>{
          let job=cache.get(ref.digest)
          if(!job){
            job=this.payload(ref,signal).then(b=>consumeJSON(b).map((r:unknown)=>JSON.stringify(r)))
            cache.set(ref.digest,job)
          }
          return job
        })])
        const data=await this.decodes.run(signal,async()=>{
          const rows=consumeJSON(bytes)
          let size=0
          const text=rows.map((r:unknown)=>{
            const value=Array.isArray(r)?tables[r[0]]?.[r[1]]:JSON.stringify(r)
            if(typeof value!=='string'||(size+=value.length)>records.bytes)throw Error('Invalid row')
            return value
          })
          return verify(records,new TextEncoder().encode('['+text.join(',')+']').buffer)
        })
        signal.throwIfAborted()
        return data
      }catch{signal.throwIfAborted()}
    }
    return this.payload(records,signal)
  }
  async queries({queries,predicted}:{queries:Ref,predicted?:Ref},signal:AbortSignal){
    validate(queries)
    if(predicted&&!originalTransport()){
      try{
        const wire=await this.payload(predicted,signal)
        const data=await this.decodes.run(signal,async()=>verify(queries,convertQueries(wire,true)))
        signal.throwIfAborted()
        return data
      }catch{signal.throwIfAborted()}
    }
    return this.payload(queries,signal)
  }
  async payload(ref:Ref,signal:AbortSignal){
    validate(ref)
    this.reserved+=ref.bytes
    this.reservePeak=Math.max(this.reservePeak,this.reserved)
    try{
      const b=await this.jobs.run(signal,()=>read(ref.url,signal))
      try{return await this.decodes.run(signal,()=>verify(ref,b))}
      catch(error){b.transfer?.(0);throw error}
    }finally{this.reserved-=ref.bytes}
  }
  // Isolated single-sheet audit includes non-playable survey margins.
  previewPage(k:AreaKey){
    const [i,j]=k.split('_').map(Number)
    if(key(i*256,j*256)!==k)throw RangeError('Invalid survey key')
    return this.ticket({x:i*256+128,z:j*256+128},'preview',k)
  }
  prepare(target:Position,reason:Reason):Ticket{return this.ticket(target,reason)}
  private ticket(target:Position,reason:Reason,single?:AreaKey):Ticket{
    const {x,z,level=0}=target,centre=key(x,z),keys=single?[single]:select(x,z)
    if(this.stopped||!Number.isFinite(target.y??0)||!Number.isFinite(level)||(!single&&!insideWorld(x,z)))throw RangeError('Unavailable destination')
    const tag=[x,z,level,target.y,target.interior,reason,single].join('/')
    if(this.pending?.tag===tag)return this.pending.join()
    if(reason==='preview'&&this.pending&&this.pending.reason!=='preview')throw Error('Busy')
    this.pending?.cancel()
    const generation=++this.serial,ctrl=new AbortController(),signal=ctrl.signal
    const fresh=new Map<AreaKey,Entry>(),staged=deferred<void>(),ready=deferred<Snapshot>()
    let completed=0,total=0,leases=0,done=false,committing=false
    const emit=(event:EventName,k:string=centre,error?:string)=>{
      const n={event,key:k,reason,generation,completed,total,provider:'ground',error}
      for(const fn of this.listeners.get(event)??[])safely(()=>fn(n))
    }
    const check=()=>{if(signal.aborted||this.stopped||generation!==this.serial)throw abort()}
    const finish=(error:unknown)=>{
      if(done)return
      done=true;ctrl.abort()
      if(this.serial===generation)this.pending=undefined
      for(const e of fresh.values())dispose(e)
      staged.reject(error);ready.reject(error)
      emit((error as Error)?.name==='AbortError'?'cancelled':'failed',centre,String(error))
    }
    const commit=()=>{
      check()
      if(done)return
      const next=new Map<AreaKey,Entry>()
      for(const k of keys){
        const e=this.live.get(k)??fresh.get(k)
        if(e)next.set(k,e)
      }
      const outgoing=[...this.live.values()].filter(e=>!next.has(e.page.key))
      const published:Batch[]=[]
      try{
        for(const p of providers)for(const [k,e] of next)if(fresh.has(k)){
          const b=e.batches.get(p.id)!
          published.push(b);b.publish()
        }
      }catch(e){for(const b of published.reverse())safely(()=>b.rollback());throw e}
      for(const e of outgoing){
        emit('leaving',e.page.key)
        for(const b of e.batches.values())safely(()=>b.snapshot())
      }
      this.live=next;this.pending=undefined;done=true
      const ks=Object.freeze([...next.keys()])
      const boxes=[...next.values()].map(e=>e.page.bounds)
      const bounds=Object.freeze([0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...boxes.map(b=>b[i]))))
      const ids=new Set(ks.map(k=>'ground:'+k))
      for(const entry of next.values())for(const name of ['shells','props','rooms','people']){
        const list=entry.batches.get(name)?.snapshot()
        if(Array.isArray(list))for(const id of list)ids.add(id)
      }
      this.state=Object.freeze({generation,keys:ks,version:this.version,bounds,level,time:this.time,ids:Object.freeze([...ids].sort())})
      for(const k of ks)if(fresh.has(k))emit('entering',k)
      emit('ready');ready.resolve(this.state)
      for(const e of outgoing){dispose(e);emit('removed',e.page.key)}
      fresh.clear()
    }
    const join=()=>{
      leases++
      const local=deferred<Snapshot>(),stageLocal=deferred<void>()
      ready.promise.then(local.resolve,local.reject);staged.promise.then(stageLocal.resolve,stageLocal.reject)
      let cancelled=false
      return {generation,sample:(k:AreaKey,id:string)=>{check();return (fresh.get(k)??this.live.get(k))?.batches.get(id)?.snapshot()},staged:stageLocal.promise,ready:local.promise,cancel(){
        if(cancelled||done)return
        cancelled=true;local.reject(abort());stageLocal.reject(abort())
        if(!--leases)finish(abort())
      },commit(){
        if(reason==='preview'||cancelled)throw Error('Cannot commit ticket')
        if(!committing){committing=true;staged.promise.then(commit).catch(finish)}
        return local.promise
      }}
    }
    const order=['terrain','shells','props','rooms','people']
    const rank=(p:Provider)=>(order.indexOf(p.layer)+1||6)
    const providers=[...this.providers.values()].sort((a,b)=>rank(a)-rank(b))
    this.pending={tag,reason,join,cancel:()=>finish(abort())}
    const load=async()=>{
      emit('request')
      if(this.starting.size){await Promise.all(this.starting);check()}
      const missing=keys.filter(k=>!this.live.has(k)).sort((a,b)=>distance(a,x,z)-distance(b,x,z))
      const visible=(p:Page)=>reason!=='preview'&&distance(p.key,x,z)<410&&!!p.land
      const cost=(p:Page)=>p.ground.bytes+(p.records?.bytes??0)+(visible(p)?p.land.bytes:0)
      const pages=await Promise.all(missing.map(async k=>{
        const bytes=await this.jobs.run(signal,()=>read(k+'.json',signal))
        if(signal.aborted)bytes.transfer?.(0)
        check()
        const page:Page=consumeJSON(bytes)
        if(page.schema!==1||page.version!==this.version||page.key!==k||typeof page.covered!=='boolean')throw Error('directory '+k)
        if((page.namespace||page.dx)&&(!single||!page.dx||page.namespace!==page.dx/32768+'/'))throw Error('Invalid preview instance')
        if(page.covered)total+=cost(page)
        return page
      }))
      check()
      if(!pages.some(p=>p.covered)&&!keys.some(k=>this.live.has(k)))throw Error('No coverage')
      emit('progress')
      await Promise.all(pages.filter(p=>p.covered).map(async page=>{
        const e:Entry={page,batches:new Map()}
        fresh.set(page.key,e)
        this.livePeak=Math.max(this.livePeak,this.live.size+fresh.size)
        for(const p of providers){
          const batch=await stage(p,page,signal,visible(page),target)
          if(signal.aborted||this.providers.get(p.id)!==p){batch.dispose();throw abort()}
          e.batches.set(p.id,batch)
        }
        completed+=cost(page);emit('progress',page.key)
      }))
      check();emit('staged');staged.resolve()
    }
    const ticket=join()
    this.groups.set(signal,new Map())
    void load().finally(()=>this.groups.delete(signal)).catch(finish)
    return ticket
  }
  stop(){
    if(this.stopped)return
    this.stopped=true;this.pending?.cancel()
    for(const e of [...this.live.values()].reverse())dispose(e)
    for(const c of this.registrations.values())c.abort()
    this.registrations.clear();this.starting.clear()
    this.live.clear();this.listeners.clear();this.providers.clear();this.state=undefined
  }
}
export async function header(){
  const b=await read('start.json',new AbortController().signal)
  const size=b.byteLength,h=consumeJSON(b)
  if(size>4096||h.schema!==1||h.width!==1825||!/^\w{64}$/.test(h.version))throw Error('Area header')
  return h as {version:string,chart:Ref,queries:Ref,predicted?:Ref,cast:Ref}
}
