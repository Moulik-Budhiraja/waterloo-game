import type {Ground} from '../../height.ts'
import {key,type AreaKey,type WorldStreaming} from '../world-streaming/index.ts'
import {decodePage,held,inferred,origin,SIDE,type SurveyPage} from './page.ts'
import {ORIGIN,SPACING} from './register.ts'
import {sources,type Source} from './sources.ts'

// Every sheet of the current map, as the first and last east index of each
// row from south index -6.
const rows=[[-4,2],[-5,4],[-6,4],[-6,5],[-6,5],[-7,6],[-7,6],[-6,6],[-6,6],[-6,6],[-5,5],[-4,3],[-2,0]]
export const covered=(k:string)=>{
  const [i,j]=k.split('_').map(Number),row=rows[j+6]
  return !!row&&i>=row[0]&&i<=row[1]&&k===i+'_'+j
}
export const keys=rows.flatMap(([a,b],j)=>Array.from({length:b-a+1},(_,i)=>`${a+i}_${j-6}` as AreaKey))

type Residual={n:number,median:number,p95:number,max:number}
export type SheetRecord={survey:string,tiles:string[],ground:string,missing:number,inferred:number,residual:Residual}
export type Manifest={version:1,release:string,bytes:number,pages:Record<AreaKey,SheetRecord>,
  passes:[string,string][],overlap:Record<string,Residual>}
export type Kind='survey'|'base'
export type Status='valid'|'inferred'|'water'|'opening'|'outside'|'unavailable'|'stale'
type Vector=readonly [number,number,number]
export type Sample=Readonly<{
  status:Status,kind:Kind,revision:number,key:AreaKey,level:number,point:Vector|null,H:number|null,reason?:string
  normal:Vector|null,gradient:readonly [number,number]|null,slope:number|null,downhill:readonly [number,number]|null
  sources:readonly string[],dates:readonly (readonly [string,string])[],spacing:number|null
  confidence:'observed'|'inferred'|'interpreted'|null,uncertainty:Source['accuracy'],constraints:readonly string[]
}>
type Changed=Readonly<{previous:number,revision:number,ids:readonly string[],levels:readonly number[],bounds:readonly number[],keys:readonly AreaKey[]}>
type Failed=Readonly<{generation:number,key:string,stage:string,reason:string}>
const root='/assets/things/city-terrain-elevation/'
const survey=sources[0],legacy=sources.find(s=>s.id==='legacy-campus')!
const abort=(why:string)=>new DOMException(why,'AbortError')
const hex=(b:ArrayBuffer)=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('')
function remover<T>(set:Set<T>,item:T){set.add(item);return ()=>{set.delete(item)}}

// The plane through a cell's nearer triangle. The diagonal runs from the
// northeast corner to the southwest one, as the ground is drawn.
export function plane(s:number,t:number,size:number,a:number,b:number,c:number,d:number){
  const [p,q]=s+t<=1?[(b-a)/size,(c-a)/size]:[(d-c)/size,(d-b)/size],rise=Math.hypot(p,q),n=Math.hypot(rise,1)
  return {normal:[-p/n||0,1/n,-q/n||0] as const,gradient:[p,q] as const,slope:Math.atan(rise)*180/Math.PI,
    downhill:(rise?[-p/rise||0,-q/rise||0]:[0,0]) as readonly [number,number]}
}

// Heights before any paving, in two forms. Survey is the registered flight.
// Base is the ground the game has always used. Both read committed pages
// only, and neither is a contact: ground surfaces owns what a foot touches.
export class CityTerrain{
  readonly ground:Ground
  readonly revision=1
  private release:string
  private world?:WorldStreaming
  private removers:(()=>void)[]=[]
  private changed=new Set<(n:Changed)=>void>()
  private failed=new Set<(n:Failed)=>void>()
  private state?:Changed
  private failure?:Failed
  private waiting=new Set<{keys:readonly AreaKey[],resolve():void,reject(e:unknown):void}>()
  private sheets=new Map<AreaKey,{page:SurveyPage,tiles:readonly string[],leases:number}>()
  private index?:Promise<Manifest>
  constructor(ground:Ground,release='local'){this.ground=ground;this.release=release}

  terrainInfo(){
    return Object.freeze({
      revision:this.revision,release:this.release,datum:'CGVD2013',height:ORIGIN,spacing:SPACING,sources,keys,
      transform:Object.freeze({longitude:-80.542,latitude:43.47,east:80920,south:111110,units:'metre'}),
      bounds:Object.freeze([-1792,-1536,1792,1792])
    })
  }
  // One provider set at a time. A restarted game hands over a new one.
  connect(world:WorldStreaming){
    if(this.world)this.disconnect()
    this.world=world
    const notify=()=>{
      const live=world.current()
      if(!live)return
      const before=new Set(this.state?.keys),next=live.keys.filter(k=>!before.has(k))
      this.failure=undefined
      for(const w of [...this.waiting])if(w.keys.every(k=>live.keys.includes(k)))w.resolve()
      this.state=Object.freeze({previous:this.revision,revision:this.revision,ids:['legacy-campus'],levels:[0],bounds:live.bounds,keys:live.keys})
      if(next.length)for(const fn of [...this.changed])fn({...this.state,keys:next})
    }
    // A preview reports to its own lease and never changes the live ground.
    this.removers=[world.on('ready',notify),world.on('failed',n=>{
      if(n.reason==='preview')return
      this.failure=Object.freeze({generation:n.generation,key:n.key,stage:/stage \S+/.exec(n.error??'')?.[0]??'request',reason:n.error??'Unknown'})
      for(const fn of [...this.failed])fn(this.failure)
      for(const w of [...this.waiting])w.reject(Error(this.failure.reason))
    })]
    notify()
    return ()=>{if(this.world===world)this.disconnect()}
  }
  private disconnect(){
    for(const f of this.removers.splice(0))f()
    for(const w of [...this.waiting])w.reject(abort('Terrain stopped'))
    this.changed.clear();this.failed.clear()
    // A page still on its way lands in the retired map.
    this.sheets=new Map()
    this.world=this.state=this.failure=this.index=undefined
  }
  // Subscribers first hear where things stand.
  terrainChanged(fn:(n:Changed)=>void){if(this.state)fn(this.state);return remover(this.changed,fn)}
  terrainFailed(fn:(n:Failed)=>void){if(this.failure)fn(this.failure);return remover(this.failed,fn)}
  terrainReady(wanted:readonly AreaKey[],revision:number,signal?:AbortSignal){
    return new Promise<void>((resolve,reject)=>{
      if(revision!==this.revision)throw Error('Stale terrain revision')
      const unknown=wanted.find(k=>!covered(k))
      if(unknown)throw RangeError('No terrain for '+unknown)
      signal?.throwIfAborted()
      const live=this.world?.current()?.keys
      if(!this.world||wanted.every(k=>live?.includes(k)))return resolve()
      const settle=(done:()=>void)=>{this.waiting.delete(entry);signal?.removeEventListener('abort',cancel);done()}
      const entry={keys:[...wanted],resolve:()=>settle(resolve),reject:(e:unknown)=>settle(()=>reject(e))}
      const cancel=()=>entry.reject(signal!.reason)
      this.waiting.add(entry)
      signal?.addEventListener('abort',cancel,{once:true})
    })
  }

  private empty(kind:Kind,k:AreaKey,level:number,status:Status,reason:string):Sample{
    return Object.freeze({status,kind,revision:this.revision,key:k,level,point:null,H:null,reason,normal:null,gradient:null,
      slope:null,downhill:null,sources:[],dates:[],spacing:null,confidence:null,uncertainty:null,constraints:[]})
  }
  // Only valid and inferred ground can hold anyone up.
  terrainAt(x:number,z:number,level:number,revision:number,kind:Kind):Sample{
    if(![x,z,level,revision].every(Number.isFinite))throw RangeError('Nonfinite terrain query')
    if(kind!=='survey'&&kind!=='base')throw RangeError('Unknown terrain query '+kind)
    const k=key(x,z),{ground}=this
    if(revision!==this.revision)return this.empty(kind,k,level,'stale','Revision '+this.revision+' is current')
    if(!covered(k))return this.empty(kind,k,level,'outside','Beyond the current map')
    if(level)return this.empty(kind,k,level,'unavailable','Unknown level '+level)
    const pages=(ground as {pages?:Map<AreaKey,unknown>}).pages
    if(pages&&!pages.has(k))return this.empty(kind,k,level,'unavailable','Page not committed')
    const code=ground.baseSurface(x,z),status=code===6?'water':code===8?'opening':'valid'
    return kind==='base'?this.base(x,z,k,status):this.flight(x,z,k,status)
  }
  private base(x:number,z:number,k:AreaKey,status:Status):Sample{
    const {ground}=this,n=ground.facets(x,z),size=2/n
    const i=Math.floor(x/size),j=Math.floor(z/size),s=x/size-i,t=z/size-j
    const y=(a:number,b:number)=>ground.at((i+a)*size,(j+b)*size)
    return Object.freeze({status,kind:'base',revision:this.revision,key:k,level:0,point:[x,ground.at(x,z),z] as const,H:null,
      ...plane(s,t,size,y(0,0),y(1,0),y(0,1),y(1,1)),sources:[legacy.id],dates:[legacy.acquired],spacing:size,
      confidence:'interpreted',uncertainty:null,constraints:[legacy.id,...ground.passes(x,z)]})
  }
  private flight(x:number,z:number,k:AreaKey,status:Status):Sample{
    const sheet=this.sheets.get(k)
    if(!sheet)return this.empty('survey',k,0,'unavailable','Survey page not loaded')
    const {page,tiles}=sheet,[a,b]=k.split('_').map(Number),u=x/2-a*128+2,v=z/2-b*128+2,i=Math.floor(u),j=Math.floor(v)
    const s=u-i,t=v-j,c=j*SIDE+i,corners=[c,c+1,c+SIDE,c+SIDE+1]
    // The diagonal belongs to both triangles, so read only weighted corners.
    const weights=s+t<=1?[1-s-t,s,t,0]:[0,1-t,1-s,s+t-1],used=corners.filter((_,n)=>weights[n]>0)
    if(!used.every(n=>held(page,n)))return this.empty('survey',k,0,'unavailable','No valid ground return')
    const guessed=used.some(n=>inferred(page,n)),h=page.height,y=corners.reduce((sum,n,w)=>sum+weights[w]*h[n],0)*.01
    const flat=plane(s,t,2,...corners.map(n=>h[n]*.01) as [number,number,number,number])
    return Object.freeze({status:status==='valid'&&guessed?'inferred':status,kind:'survey',revision:this.revision,key:k,level:0,
      point:[x,y,z] as const,H:y+ORIGIN,...flat,sources:[...new Set(used.map(n=>survey.id+'/'+tiles[origin(page,n)]))],dates:[survey.acquired],
      spacing:SPACING,confidence:guessed?'inferred':'observed',uncertainty:survey.accuracy,constraints:[]})
  }

  // The flight is evidence, not play. Nothing asks for it until a tool does,
  // and each lease frees its own pages.
  manifest(signal?:AbortSignal){
    return new Promise<Manifest>((resolve,reject)=>{
      signal?.throwIfAborted()
      const pending=this.index??=this.read('survey.json').then(b=>JSON.parse(new TextDecoder().decode(b)))
      // Callers share one request, so leaving early must not stop it.
      const cancel=()=>reject(signal!.reason)
      signal?.addEventListener('abort',cancel,{once:true})
      pending.then(resolve,e=>{if(this.index===pending)this.index=undefined;reject(e)}).finally(()=>signal?.removeEventListener('abort',cancel))
    })
  }
  private async read(url:string,signal?:AbortSignal){
    const r=await fetch(root+url,{signal})
    if(!r.ok)throw Error(url+' HTTP '+r.status)
    return r.arrayBuffer()
  }
  async loadSurvey(wanted:readonly AreaKey[],signal?:AbortSignal){
    const {sheets}=this,{pages,bytes}=await this.manifest(signal),taken:AreaKey[]=[]
    const release=()=>{
      for(const k of taken.splice(0)){
        const sheet=sheets.get(k)
        if(sheet&&!--sheet.leases)sheets.delete(k)
      }
    }
    try{
      for(const k of new Set(wanted)){
        const record=Object.hasOwn(pages,k)?pages[k]:undefined
        if(!record)throw RangeError('No survey page '+k)
        if(!sheets.has(k)){
          const data=await this.read('survey/'+record.survey+'.bin',signal)
          if(data.byteLength!==bytes||hex(await crypto.subtle.digest('SHA-256',data))!==record.survey)throw Error('Integrity '+k)
          signal?.throwIfAborted()
          if(!sheets.has(k))sheets.set(k,{page:decodePage(new Uint8Array(data),record.tiles.length),tiles:record.tiles,leases:0})
        }
        sheets.get(k)!.leases++;taken.push(k)
      }
    }catch(e){release();throw e}
    return release
  }
  stats(){
    let bytes=0
    for(const {page} of this.sheets.values())bytes+=page.height.byteLength+page.mask.byteLength+page.source.byteLength
    return {surveys:this.sheets.size,bytes,waiting:this.waiting.size,subscribers:this.changed.size+this.failed.size}
  }
}
