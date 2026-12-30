import {key,type AreaKey} from '../world-streaming/index.ts'
import type {Delivery} from './index.ts'

export const chunkFrames=192000
export type Place=Readonly<{x:number,z:number,layout?:string,level?:number}>
export function edgeOffset(position:number){
  const local=position-Math.floor(position/256)*256
  return local<=32?-256:local>=224?256:0
}
export function resolveScopes(x:number,z:number){
  const current=key(x,z)
  const east=edgeOffset(x),south=edgeOffset(z)
  const neighbours:AreaKey[]=[]
  if(east)neighbours.push(key(x+east,z))
  if(south)neighbours.push(key(x,z+south))
  if(east&&south)neighbours.push(key(x+east,z+south))
  return {current,neighbours}
}

export function roomScope(cell:string,layout:string,level:number){
  if(!layout||!Number.isSafeInteger(level))throw RangeError('Invalid room')
  return cell+':'+encodeURIComponent(layout)+':'+level
}

export function emitterAreas(x:number,z:number,radius:number){
  if(!Number.isFinite(radius)||radius<0||radius>512)throw RangeError('Invalid emitter radius')
  key(x-radius,z-radius);key(x+radius,z+radius)
  const cells:AreaKey[]=[]
  for(let i=Math.floor((x-radius)/256);i<=Math.floor((x+radius)/256);i++)
    for(let j=Math.floor((z-radius)/256);j<=Math.floor((z+radius)/256);j++)cells.push(key(i*256,j*256))
  return cells
}

function square(value:string){
  const [x,z]=value.split('_').map(Number)
  return key(x*256,z*256)===value
}
export function validScope(scope:string){
  if(/^(portable|ui|programme):[a-zA-Z0-9._-]+$/.test(scope))return true
  const [cell,layout,level,...extra]=scope.split(':')
  try{return square(cell)&&(!layout&&cell===scope||!extra.length&&roomScope(cell,decodeURIComponent(layout),+level)===scope)}
  catch{return false}
}

// All pages refer back to the immutable release by asset ID. Only materialize
// pages for active cells, sharing the four-page window with their rooms.
export class ScopeIndex {
  private entries=new Map<string,string[]>()
  private cache=new Map<string,Map<string,ReturnType<ScopeIndex['read']>>>()
  readonly covered:number
  readonly tracks=new Map<string,Delivery[][]>()
  readonly active=new Map<string,Delivery>()
  constructor(tiles:readonly string[],deliveries:readonly Delivery[]){
    for(const cell of tiles){
      if(!square(cell))throw RangeError('Invalid covered cell '+cell)
      this.entries.set(cell,[])
    }
    this.covered=this.entries.size
    const active=new Map<string,number>()
    for(const d of deliveries)active.set(d.assetId,Math.max(d.revision,active.get(d.assetId)??0))
    for(const d of deliveries){
      if(d.areas.includes('core')){
        if(d.areas.length!==1||d.path!=='assets/sound/'+d.assetId+'.mp3')throw Error('Invalid core '+d.assetId)
        continue
      }
      if(!d.areas.length||!d.areas.every(validScope))throw Error('Unindexed delivery '+d.path)
      if(!/^[a-z0-9][a-z0-9._-]*$/.test(d.assetId)||d.assetId.length+67>65536)throw Error('Invalid index ID '+d.path)
      const index=d.chunk[0]/chunkFrames
      if(!Number.isSafeInteger(index)||index<0||d.trimmed>chunkFrames||d.trimmed<1||
        d.chunk[1]-d.chunk[0]!==d.trimmed||d.bytes>1000000)throw Error('Invalid chunk '+d.path)
      const id=d.assetId+'@'+d.revision
      if(!this.tracks.has(id))this.tracks.set(id,[])
      const track=this.tracks.get(id)!
      if(index>deliveries.length)throw Error('Missing chunks '+id)
      if(!track[index])track[index]=[]
      track[index].push(d)
    }
    for(const [id,track] of this.tracks){
      const first=track[0]?.[0]
      if(!first)throw Error('Missing first chunk '+id)
      for(let i=0;i<track.length;i++){
        const part=track[i]
        if(!part||part.length>2||new Set(part.map(d=>d.path.split('.').at(-1))).size!==part.length)
          throw Error('Invalid renditions '+id)
        for(const d of part){
          if(d.trimmed!==part[0].trimmed||i<track.length-1&&d.trimmed!==chunkFrames||
            d.channels!==first.channels||d.bus!==first.bus||d.owner!==first.owner||
            d.areas.join()!==first.areas.join()||d.conditions.join()!==first.conditions.join()||
            d.timing?.digest!==first.timing?.digest||d.timing?.frames!==first.timing?.frames||
            d.bus==='speech'&&(d.channels!==1||!d.timing||!(/^[a-f0-9]{64}$/.test(d.timing.digest))||
              d.timing.frames!==track.at(-1)![0].chunk[1]))throw Error('Inconsistent track '+id)
        }
      }
      if(first.revision===active.get(first.assetId))for(const scope of new Set(first.areas)){
        this.active.set(first.assetId,first)
        if(!this.entries.has(scope))this.entries.set(scope,[])
        this.entries.get(scope)!.push(first.assetId)
      }
    }
    for(const ids of this.entries.values())ids.sort()
  }
  has(scope:string){return this.entries.has(scope)}
  // IDs are ASCII. Measure encoded bytes including continuation and separators
  // rather than estimating from the number of assets.
  private read(scope:string,start:number){
    const ids=this.entries.get(scope)??[],assets:string[]=[]
    let bytes=64
    for(let i=start;i<ids.length;i++){
      const length=JSON.stringify(ids[i]).length+1
      if(length+64>65536)throw RangeError('Oversize audio index entry')
      if(bytes+length>65536)break
      bytes+=length;assets.push(ids[i])
    }
    const end=start+assets.length
    return {assets,next:end<ids.length?end:null}
  }
  page(scope:string,start=0){
    if(!Number.isSafeInteger(start)||start<0)throw RangeError('Invalid page offset')
    const cell=scope.split(':')[0],id=scope+'#'+start
    if(!this.cache.has(cell))this.cache.set(cell,new Map())
    const pages=this.cache.get(cell)!
    const page=pages.get(id)??this.read(scope,start)
    pages.delete(id);pages.set(id,page)
    if(pages.size>4)pages.delete(pages.keys().next().value!)
    return page
  }
  *assets(scope:string){
    let at:number|null=0
    while(at!==null){
      const page=this.page(scope,at)
      yield* page.assets
      at=page.next
    }
  }
  retain(cells:readonly string[]){
    for(const key of this.cache.keys())if(!cells.includes(key))this.cache.delete(key)
  }
  get pages(){return [...this.cache.values()].reduce((n,v)=>n+v.size,0)}
}
