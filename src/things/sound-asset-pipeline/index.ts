// Packed into the same bundle as the Thing. The build checks these bytes against
// the ledger and staged files, so reading credits needs no network or device.
import manifest from '../../../public/assets/things/sound-asset-pipeline/manifest.json' with {type:'json'}
import rows from '../../../public/assets/things/sound-asset-pipeline/credits.json' with {type:'json'}

type Immutable<T>={readonly [K in keyof T]:Immutable<T[K]>}
export type Credit=Immutable<typeof rows[number]>
export type Delivery=Immutable<typeof manifest.deliveries[number]>
export type Lookup=Readonly<{available:false,reason:string}|{available:true,deliveries:readonly Delivery[],credits:readonly Credit[]}>
export type Rights=Readonly<{approved:boolean,reason:string}>

export class SoundAssets {
  readonly revision=manifest.revision
  private readonly signal:AbortSignal
  constructor(signal:AbortSignal){this.signal=signal}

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
