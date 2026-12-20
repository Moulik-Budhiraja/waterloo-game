// Packed into the same bundle as the Thing. The build checks these bytes against
// the ledger and staged files, so reading credits needs no network or device.
import manifest from '../../../public/assets/things/sound-asset-pipeline/manifest.json' with {type:'json'}
import rows from '../../../public/assets/things/sound-asset-pipeline/credits.json' with {type:'json'}

import type {Loader} from '../audio-system/index.ts'
import {CoreLoads,rendition} from './core.ts'
import {Variations,sprite,type Takes} from './variations.ts'
export type {Takes,Take,Occurrence} from './variations.ts'

// Exact pending catalogue allowed by the isolated-view migration gate only.
// This exception cannot grant a lease or change verifyRights or production pack.
const migration='352b79ff00633cb6fae2f0b86e4904005a3e479110b1e156d42dbc2de12b0847'
type Immutable<T>={readonly [K in keyof T]:Immutable<T[K]>}
export type Credit=Immutable<typeof rows[number]>
export type Delivery=Immutable<typeof manifest.deliveries[number]>
export type Lookup=Readonly<{available:false,reason:string}|{available:true,deliveries:readonly Delivery[],credits:readonly Credit[]}>
export type Rights=Readonly<{approved:boolean,reason:string}>

export class SoundAssets extends Variations {
  readonly revision=manifest.revision
  private readonly signal:AbortSignal
  private loads=new CoreLoads()
  private loaders=new Map<string,Loader>()
  private feet?:AbortSignal
  constructor(signal:AbortSignal){
    super()
    this.signal=signal
    signal.addEventListener('abort',()=>{this.clear();this.loaders.clear()},{once:true})
  }
  stats(){return this.loads.stats()}
  set(id:string,revision=1):Takes{
    if(this.signal.aborted||revision!==1||id!=='hard'&&id!=='soft')return {id,revision,ready:[],missing:[]}
    return sprite(id==='soft',!!this.feet&&!this.feet.aborted)
  }

  // Repeated registration hands the mixer the same two-argument function.
  // Core remains exclusively Stage-owned. Area and streamed leases are separate.
  loader(assetId:string,revision:number):Loader{
    const key=JSON.stringify([assetId,revision])
    const cached=this.loaders.get(key)
    if(cached)return cached
    const loader:Loader=async (_ctx,abort)=>{
      const lookup=this.lookup(assetId,revision)
      if(!lookup.available||lookup.deliveries.some(d=>d.areas.includes('core')))throw Error('Unavailable short clip')
      const deadline=new AbortController()
      const signal=AbortSignal.any([this.signal,abort,deadline.signal])
      const validate=()=>{
        signal.throwIfAborted()
        const rights=this.verifyRights(assetId,revision)
        if(!rights.approved)throw Error(assetId+' '+rights.reason)
      }
      validate()
      const timer=window.setTimeout(()=>deadline.abort(),15000)
      try{return await rendition(lookup.deliveries,signal,d=>this.loads.load(d,signal,validate))}
      finally{clearTimeout(timer)}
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
      if(manifest.status==='pending'&&manifest.revision===migration&&d.status==='pending')return
      const rights=this.verifyRights(d.assetId,d.revision)
      if(!rights.approved)throw Error(d.assetId+' '+rights.reason)
    }
    for(const d of bank)check(d)
    const until=Math.min(...bank.map(d=>d.expires&&d.expires!=='perpetual'?Date.parse(d.expires):Infinity))
    if(Number.isFinite(until)){
      let timer:number
      const verify=()=>{
        clearTimeout(timer)
        if(signal.aborted)return
        if(Date.now()>=until)expired(Error('Core grant expired'))
        else timer=window.setTimeout(verify,Math.min(2147483647,until-Date.now()))
      }
      signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
      document.addEventListener('visibilitychange',verify,{signal})
      window.addEventListener('pageshow',verify,{signal})
      verify()
    }
    return async (name:string)=>{
      const d=bank.find(row=>row.assetId===name&&row.path==='assets/sound/'+name+'.mp3')
      if(!d)throw Error('Missing core '+name)
      const b=await this.loads.load(d,signal,()=>check(d))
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
      if(manifest.status!=='reviewed'||d.status!=='reviewed'||!d.expires)return {approved:false,reason:'pending review'}
      if(d.expires!=='perpetual'&&!(Date.now()<Date.parse(d.expires)))return {approved:false,reason:'expired grant'}
    }
    return {approved:true,reason:'reviewed'}
  }
}
