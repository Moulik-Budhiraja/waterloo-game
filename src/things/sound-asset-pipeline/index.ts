// Packed into the same bundle as the Thing. The build checks these bytes against
// the ledger and staged files, so reading credits needs no network or device.
import manifest from '../../../public/assets/things/sound-asset-pipeline/manifest.json' with {type:'json'}
import rows from '../../../public/assets/things/sound-asset-pipeline/credits.json' with {type:'json'}

import type {Loader} from '../audio-system/index.ts'
import {ScopeIndex,type Place} from './scopes.ts'
import {Leases,type Area,type Notice} from './leases.ts'
import {Residency} from './residency.ts'
import {AssetError} from './store.ts'
export type {Area,Notice,Lease,Chunk} from './leases.ts'
export {resolveScopes,roomScope,emitterAreas,chunkFrames} from './scopes.ts'
export {AssetError} from './store.ts'
export {programme,type StreamEnd} from './programme.ts'
import {Variations,sprite,type Takes} from './variations.ts'
export type {Takes,Take,Occurrence} from './variations.ts'

// Exact pending catalogue allowed by the isolated-view migration gate only.
// This exception cannot grant a lease or change verifyRights or production pack.
const migration='352b79ff00633cb6fae2f0b86e4904005a3e479110b1e156d42dbc2de12b0847'
type Immutable<T>={readonly [K in keyof T]:Immutable<T[K]>}
export type Credit=Immutable<typeof rows[number]>
export type Delivery=Immutable<Omit<typeof manifest.deliveries[number],'expires'|'loop'|'aliases'> & {
  expires:string|null,loop:number[]|null,aliases:string[],timing?:{digest:string,frames:number}
}>
export type Lookup=Readonly<{available:false,reason:string}|{available:true,deliveries:readonly Delivery[],credits:readonly Credit[]}>
export type Rights=Readonly<{approved:boolean,reason:string}>

export class SoundAssets extends Variations {
  readonly revision=manifest.revision
  private readonly signal:AbortSignal
  private loaders=new Map<string,Loader>()
  private feet?:AbortSignal
  private stage?:AbortSignal
  private leases:Leases
  private residency:Residency
  private position?:()=>Place|undefined
  private grants=new Map<string,AbortController>()
  private withdrawn=new Map<string,string>()
  private coreFailure?:(error:Error)=>void
  private serial=0
  constructor(signal:AbortSignal,tiles:readonly string[]=[],position?:()=>Place|undefined){
    super()
    this.signal=signal
    this.position=position
    const index=new ScopeIndex(tiles,manifest.deliveries)
    this.leases=new Leases(signal,index,d=>{
      const rights=this.verifyRights(d.assetId,d.revision)
      if(!rights.approved)throw new AssetError('rights',d.assetId+' '+rights.reason)
    },(d,reason)=>this.withdraw(d.assetId,reason,d.revision))
    this.residency=new Residency(this.leases,signal)
    const terms=(manifest.deliveries as Delivery[]).filter(d=>d.expires&&d.expires!=='perpetual')
    let timer:ReturnType<typeof setTimeout>
    const scan=()=>{
      clearTimeout(timer)
      if(signal.aborted)return
      let delay=Infinity
      for(const d of terms){
        const left=Date.parse(d.expires!)-Date.now()
        if(left<=0)this.withdraw(d.assetId,'expired grant',d.revision)
        else delay=Math.min(delay,left)
      }
      if(Number.isFinite(delay))timer=setTimeout(scan,Math.min(2147483647,delay))
    }
    if(terms.length){
      document.addEventListener('visibilitychange',scan,{signal})
      window.addEventListener('pageshow',scan,{signal})
      scan()
    }
    signal.addEventListener('abort',()=>{
      clearTimeout(timer);this.clear();this.loaders.clear();this.grants.clear();this.coreFailure=undefined
    },{once:true})
  }
  stats(){return {...this.leases.store.stats(),leases:this.leases.active,...this.residency.snapshot()}}
  subscribe(listener:(event:Notice)=>void){return this.leases.subscribe(listener)}
  prepare(assetId:string,area:Area,signal?:AbortSignal){
    if(!this.stage||this.stage.aborted)return Promise.reject(new AssetError('disabled',assetId))
    const canonical=this.lookup(assetId,area.revision)
    if(!canonical.available)return Promise.reject(new AssetError('unavailable',assetId))
    return this.leases.prepare(canonical.deliveries[0].assetId,area,signal)
  }
  release(assetId:string,area:Area){
    const found=this.lookup(assetId,area.revision)
    if(found.available)this.leases.release(found.deliveries[0].assetId,area)
  }
  withdraw(id:string,reason:string,revision?:number){
    for(const d of manifest.deliveries as Delivery[]){
      const version=d.assetId+'@'+d.revision
      if(revision!==undefined&&d.revision!==revision||this.withdrawn.has(version))continue
      if(d.assetId!==id&&!d.aliases.includes(id)&&!d.sources.includes(id))continue
      this.withdrawn.set(version,reason)
      this.leases.withdraw(d.assetId,reason,d.revision)
      this.grants.get(version)?.abort(new AssetError('rights',reason))
      if(d.areas.includes('core'))this.coreFailure?.(new AssetError('rights',d.assetId+' '+reason))
    }
  }
  owners(scopes:readonly string[]){this.residency.owners(scopes);this.update()}
  travel(away:boolean,target?:Place){
    this.residency.travel(away,this.stage&&!this.stage.aborted?target:undefined)
    if(!away){this.update();this.residency.finishTravel()}
  }
  update(){
    if(!this.stage||this.stage.aborted||this.signal.aborted)return false
    const p=this.position?.()
    return p?this.residency.update(p.x,p.z,p.layout,p.level):false
  }
  set(id:string,revision=1):Takes{
    const result:Takes={id,revision,ready:[],missing:[]}
    if(this.signal.aborted)return result
    if(id==='hard'||id==='soft')return revision===1?sprite(id==='soft',!!this.feet&&!this.feet.aborted):result
    const takes=new Map<string,boolean>()
    for(const d of manifest.deliveries)if(d.set===id&&d.revision===revision)
      takes.set(d.take,!!takes.get(d.take)||this.leases.store.has(d)&&this.verifyRights(d.assetId,revision).approved)
    const group=(ready:boolean)=>[...takes.keys()].sort().filter(key=>takes.get(key)===ready).map(id=>({id}))
    return {id,revision,ready:group(true),missing:group(false)}
  }

  // A short clip shares its lease with the spatial mixer's loader cache.
  loader(assetId:string,revision:number):Loader{
    const key=JSON.stringify([assetId,revision])
    const cached=this.loaders.get(key)
    if(cached)return cached
    const loader:Loader=async (_ctx,abort)=>{
      const lookup=this.lookup(assetId,revision)
      if(!lookup.available||lookup.deliveries.some(d=>d.areas.includes('core')||d.chunk[0]))throw Error('Unavailable short clip')
      const d=lookup.deliveries[0]
      const token={owner:d.owner,generation:++this.serial,scope:d.areas[0],revision,timing:d.timing}
      const pending=new AbortController()
      const cancel=()=>pending.abort()
      abort.throwIfAborted()
      abort.addEventListener('abort',cancel,{once:true})
      try{
        const lease=await this.prepare(assetId,token,pending.signal)
        lease.check();abort.throwIfAborted()
        // On last disposal AudioService is still fading the outgoing voice.
        abort.addEventListener('abort',()=>this.leases.fade(lease.dispose),{once:true})
        return lease.buffer!
      }finally{abort.removeEventListener('abort',cancel)}
    }
    const result=this.lookup(assetId,revision)
    if(result.available){
      const id=result.deliveries[0].assetId
      const version=id+'@'+revision
      if(!this.grants.has(version))this.grants.set(version,new AbortController())
      loader.grant=this.grants.get(version)!.signal
      loader.approved=()=>this.verifyRights(id,revision).approved
    }
    this.loaders.set(key,loader)
    return loader
  }

  // The stage owns this generation. The host signal also cancels it on rebind.
  core(generation:AbortSignal,expired:(error:Error)=>void){
    const signal=AbortSignal.any([generation,this.signal])
    const bank=manifest.deliveries.filter(d=>d.areas.includes('core'))
    if(bank.length!==5||bank.reduce((bytes,d)=>bytes+d.bytes,0)>1600000)throw Error('Invalid common bank')
    const check=(d:Delivery)=>{
      signal.throwIfAborted()
      if(this.withdrawn.has(d.assetId+'@'+d.revision))throw new AssetError('rights',d.assetId)
      if(manifest.status==='pending'&&manifest.revision===migration&&d.status==='pending')return
      const rights=this.verifyRights(d.assetId,d.revision)
      if(!rights.approved)throw Error(d.assetId+' '+rights.reason)
    }
    for(const d of bank)check(d)
    this.stage=signal
    this.coreFailure=expired
    signal.addEventListener('abort',()=>{
      if(this.stage===signal){this.coreFailure=undefined;this.residency.clear();this.leases.reset()}
    },{once:true})
    return async (name:string)=>{
      const d=bank.find(row=>row.assetId===name&&row.path==='assets/sound/'+name+'.mp3')
      if(!d)throw Error('Missing core '+name)
      const b=await this.leases.store.loads.load(d,signal,()=>check(d))
      check(d)
      if(name==='feet')this.feet=signal
      return b
    }
  }

  credits(revision=this.revision):readonly Credit[]{
    return this.signal.aborted||revision!==this.revision?[]:structuredClone(rows)
  }

  lookup(assetId:string,revision?:number):Lookup{
    if(this.signal.aborted)return {available:false,reason:'disposed'}
    const matching=manifest.deliveries.filter(d=>d.assetId===assetId||(d.aliases as string[]).includes(assetId))
    const active=revision??Math.max(...matching.map(d=>d.revision))
    const deliveries=matching.filter(d=>d.revision===active)
    if(!deliveries.length)return {available:false,reason:'unknown asset or revision'}
    const credits=rows.filter(r=>deliveries.some(d=>d.path===r.path))
    return structuredClone({available:true,deliveries,credits})
  }

  verifyRights(assetId:string,revision?:number):Rights{
    const result=this.lookup(assetId,revision)
    if(!result.available)return {approved:false,reason:result.reason}
    for(const d of result.deliveries){
      const removed=this.withdrawn.get(d.assetId+'@'+d.revision)
      if(removed!==undefined)return {approved:false,reason:removed}
      if(manifest.status!=='reviewed'||d.status!=='reviewed'||!d.expires)return {approved:false,reason:'pending review'}
      if(d.expires!=='perpetual'&&!(Date.now()<Date.parse(d.expires)))return {approved:false,reason:'expired grant'}
    }
    return {approved:true,reason:'reviewed'}
  }
}
